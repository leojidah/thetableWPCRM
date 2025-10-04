'use client';

import { useProject } from '@/contexts/ProjectContext';
import { usePathname } from 'next/navigation';
import { useState } from 'react';

interface HeaderProps {
  onMenuToggle: () => void;
  onNewCustomer?: () => void;
  onNewMeeting?: () => void;
  onNewTask?: () => void;
}

export default function Header({
  onMenuToggle,
  onNewCustomer,
  onNewMeeting,
  onNewTask,
}: HeaderProps) {
  const { activeProject } = useProject();
  const pathname = usePathname();
  const [showQuickActions, setShowQuickActions] = useState(false);

  // Generate breadcrumbs based on pathname
  const getBreadcrumbs = () => {
    if (!pathname) return [];

    const segments = pathname.split('/').filter(Boolean);
    const breadcrumbs: { label: string; href: string }[] = [];

    // Home
    breadcrumbs.push({ label: 'Dashboard', href: '/dashboard' });

    // Parse segments
    if (segments.includes('today')) {
      breadcrumbs.push({ label: 'Idag', href: '/dashboard/today' });
    } else if (segments.includes('all')) {
      breadcrumbs.push({ label: 'Alla Projekt', href: '/dashboard/all' });
    } else if (segments.includes('projects') && activeProject) {
      breadcrumbs.push({
        label: activeProject.name,
        href: `/dashboard/projects/${activeProject.id}`,
      });

      // Sub-pages
      if (segments.includes('customers')) {
        breadcrumbs.push({
          label: 'Kunder',
          href: `/dashboard/projects/${activeProject.id}/customers`,
        });
      } else if (segments.includes('meetings')) {
        breadcrumbs.push({
          label: 'Möten',
          href: `/dashboard/projects/${activeProject.id}/meetings`,
        });
      } else if (segments.includes('tasks')) {
        breadcrumbs.push({
          label: 'Uppgifter',
          href: `/dashboard/projects/${activeProject.id}/tasks`,
        });
      }
    }

    return breadcrumbs;
  };

  const breadcrumbs = getBreadcrumbs();

  return (
    <header className="sticky top-0 z-30 bg-base-100 border-b border-base-300">
      <div className="flex items-center justify-between px-4 py-3">
        {/* Left Section */}
        <div className="flex items-center gap-4">
          {/* Mobile Menu Button */}
          <button
            className="btn btn-ghost btn-sm lg:hidden"
            onClick={onMenuToggle}
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="h-6 w-6"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M4 6h16M4 12h16M4 18h16"
              />
            </svg>
          </button>

          {/* Project Indicator & Breadcrumbs */}
          <div className="flex items-center gap-2">
            {activeProject && (
              <div
                className="w-4 h-4 rounded-full flex-shrink-0"
                style={{ backgroundColor: activeProject.color }}
              />
            )}

            {/* Breadcrumbs */}
            <div className="breadcrumbs text-sm">
              <ul>
                {breadcrumbs.map((crumb, index) => (
                  <li key={index}>
                    {index === breadcrumbs.length - 1 ? (
                      <span className="font-semibold">{crumb.label}</span>
                    ) : (
                      <a
                        href={crumb.href}
                        className="opacity-70 hover:opacity-100"
                      >
                        {crumb.label}
                      </a>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        {/* Right Section */}
        <div className="flex items-center gap-2">
          {/* Quick Actions - Only show if active project */}
          {activeProject && (
            <div className="dropdown dropdown-end">
              <button
                className="btn btn-primary btn-sm"
                onClick={() => setShowQuickActions(!showQuickActions)}
              >
                + Snabbåtgärd
              </button>
              {showQuickActions && (
                <ul className="dropdown-content menu p-2 shadow-lg bg-base-200 rounded-box w-52 mt-2">
                  <li>
                    <button
                      onClick={() => {
                        setShowQuickActions(false);
                        onNewCustomer?.();
                      }}
                    >
                      👥 Ny Kund
                    </button>
                  </li>
                  <li>
                    <button
                      onClick={() => {
                        setShowQuickActions(false);
                        onNewMeeting?.();
                      }}
                    >
                      📅 Nytt Möte
                    </button>
                  </li>
                  <li>
                    <button
                      onClick={() => {
                        setShowQuickActions(false);
                        onNewTask?.();
                      }}
                    >
                      ✓ Ny Uppgift
                    </button>
                  </li>
                </ul>
              )}
            </div>
          )}

          {/* Search Button */}
          <button className="btn btn-ghost btn-sm btn-circle">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="h-5 w-5"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
              />
            </svg>
          </button>

          {/* Notifications */}
          <button className="btn btn-ghost btn-sm btn-circle">
            <div className="indicator">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="h-5 w-5"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9"
                />
              </svg>
              <span className="badge badge-xs badge-primary indicator-item"></span>
            </div>
          </button>
        </div>
      </div>
    </header>
  );
}
