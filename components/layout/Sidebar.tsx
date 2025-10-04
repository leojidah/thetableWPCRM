'use client';

import { useProject } from '@/contexts/ProjectContext';
import { useEffect, useState } from 'react';
import { useRouter, usePathname } from 'next/navigation';

interface SidebarProps {
  userId: string;
  onNewProject: () => void;
  isMobileOpen: boolean;
  onClose: () => void;
}

export default function Sidebar({ userId, onNewProject, isMobileOpen, onClose }: SidebarProps) {
  const { activeProject, setActiveProject, projects, setProjects, setIsLoading } = useProject();
  const router = useRouter();
  const pathname = usePathname();
  const [todayStats, setTodayStats] = useState<Record<string, number>>({});

  useEffect(() => {
    fetchProjects();
  }, [userId]);

  const fetchProjects = async () => {
    try {
      setIsLoading(true);
      const response = await fetch(`/api/projects?userId=${userId}`);
      if (response.ok) {
        const data = await response.json();
        setProjects(data);

        // Fetch today's stats for each project
        fetchTodayStats(data);
      }
    } catch (error) {
      console.error('Failed to fetch projects:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const fetchTodayStats = async (projectList: any[]) => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    const stats: Record<string, number> = {};

    for (const project of projectList) {
      try {
        // Count meetings and tasks for today
        const [meetingsRes, tasksRes] = await Promise.all([
          fetch(`/api/projects/${project.id}/meetings?userId=${userId}`),
          fetch(`/api/projects/${project.id}/tasks?userId=${userId}`)
        ]);

        if (meetingsRes.ok && tasksRes.ok) {
          const meetings = await meetingsRes.json();
          const tasks = await tasksRes.json();

          const meetingsToday = meetings.filter((m: any) => {
            const start = new Date(m.startTime);
            return start >= today && start < tomorrow;
          }).length;

          const tasksToday = tasks.filter((t: any) => {
            if (!t.dueDate) return false;
            const due = new Date(t.dueDate);
            return due >= today && due < tomorrow;
          }).length;

          stats[project.id] = meetingsToday + tasksToday;
        }
      } catch (error) {
        console.error(`Failed to fetch stats for project ${project.id}:`, error);
      }
    }

    setTodayStats(stats);
  };

  const handleProjectClick = (project: any) => {
    setActiveProject(project);
    router.push(`/dashboard/projects/${project.id}`);
    onClose();
  };

  const handleOverviewClick = (path: string) => {
    setActiveProject(null);
    router.push(path);
    onClose();
  };

  const isActive = (path: string) => pathname === path;
  const isProjectActive = (projectId: string) => pathname?.includes(projectId);

  return (
    <>
      {/* Mobile Overlay */}
      {isMobileOpen && (
        <div
          className="fixed inset-0 bg-black bg-opacity-50 z-40 lg:hidden"
          onClick={onClose}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`
          fixed lg:sticky top-0 left-0 h-screen w-[280px] bg-base-200 border-r border-base-300 z-50
          transition-transform duration-300 ease-in-out
          ${isMobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
        `}
      >
        <div className="flex flex-col h-full">
          {/* Header */}
          <div className="p-4 border-b border-base-300">
            <div className="flex items-center justify-between mb-4">
              <h1 className="text-2xl font-bold">TheTable CRM</h1>
              <button
                className="btn btn-ghost btn-sm lg:hidden"
                onClick={onClose}
              >
                ✕
              </button>
            </div>
            <button
              className="btn btn-primary btn-block"
              onClick={onNewProject}
            >
              + Nytt Projekt
            </button>
          </div>

          {/* Scrollable Content */}
          <div className="flex-1 overflow-y-auto p-4 space-y-6">
            {/* Översikter Section */}
            <div>
              <h2 className="text-xs font-semibold uppercase opacity-60 mb-2 px-2">
                Översikter
              </h2>
              <div className="space-y-1">
                <button
                  className={`w-full text-left px-3 py-2 rounded-lg transition-colors ${
                    isActive('/dashboard/all')
                      ? 'bg-primary text-primary-content'
                      : 'hover:bg-base-300'
                  }`}
                  onClick={() => handleOverviewClick('/dashboard/all')}
                >
                  <div className="flex items-center gap-2">
                    <span>📊</span>
                    <span className="font-medium">Alla Projekt</span>
                  </div>
                </button>

                <button
                  className={`w-full text-left px-3 py-2 rounded-lg transition-colors ${
                    isActive('/dashboard/today')
                      ? 'bg-primary text-primary-content'
                      : 'hover:bg-base-300'
                  }`}
                  onClick={() => handleOverviewClick('/dashboard/today')}
                >
                  <div className="flex items-center gap-2">
                    <span>📅</span>
                    <span className="font-medium">Idag</span>
                  </div>
                </button>
              </div>
            </div>

            {/* Projekt Section */}
            <div>
              <h2 className="text-xs font-semibold uppercase opacity-60 mb-2 px-2">
                Mina Projekt
              </h2>
              {projects.length === 0 ? (
                <p className="text-sm opacity-60 px-3 py-4">Inga projekt ännu</p>
              ) : (
                <div className="space-y-2">
                  {projects.map((project) => (
                    <button
                      key={project.id}
                      className={`w-full text-left p-3 rounded-lg transition-all ${
                        isProjectActive(project.id)
                          ? 'bg-base-300 ring-2 ring-primary'
                          : 'hover:bg-base-300'
                      }`}
                      onClick={() => handleProjectClick(project)}
                    >
                      <div className="flex items-start gap-3">
                        {/* Color Indicator */}
                        <div
                          className="w-3 h-3 rounded-full flex-shrink-0 mt-1"
                          style={{ backgroundColor: project.color }}
                        />

                        <div className="flex-1 min-w-0">
                          {/* Project Name */}
                          <div className="font-semibold truncate mb-1">
                            {project.name}
                          </div>

                          {/* Stats */}
                          <div className="flex items-center gap-3 text-xs opacity-70">
                            <span title="Kunder">
                              👥 {project._count?.customers || 0}
                            </span>
                            {todayStats[project.id] > 0 && (
                              <span
                                className="badge badge-xs badge-primary"
                                title="Aktiviteter idag"
                              >
                                {todayStats[project.id]}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Footer */}
          <div className="p-4 border-t border-base-300">
            <div className="flex items-center gap-3 px-2">
              <div className="avatar placeholder">
                <div className="bg-neutral-focus text-neutral-content rounded-full w-10">
                  <span className="text-xl">U</span>
                </div>
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-medium truncate">User</p>
                <p className="text-xs opacity-60 truncate">user@example.com</p>
              </div>
              <button className="btn btn-ghost btn-xs">⚙️</button>
            </div>
          </div>
        </div>
      </aside>
    </>
  );
}
