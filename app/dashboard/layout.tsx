'use client';

import { ProjectProvider } from '@/contexts/ProjectContext';
import Sidebar from '@/components/layout/Sidebar';
import Header from '@/components/layout/Header';
import NewProjectModal from '@/components/modals/NewProjectModal';
import { useState } from 'react';

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isNewProjectModalOpen, setIsNewProjectModalOpen] = useState(false);
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  // TODO: Replace with actual user ID from authentication
  const userId = 'USER_ID';

  const handleProjectCreated = () => {
    // Trigger refresh of sidebar projects
    setRefreshTrigger((prev) => prev + 1);
  };

  return (
    <ProjectProvider>
      <div className="flex h-screen bg-base-300 overflow-hidden">
        {/* Sidebar */}
        <Sidebar
          userId={userId}
          onNewProject={() => setIsNewProjectModalOpen(true)}
          isMobileOpen={isMobileMenuOpen}
          onClose={() => setIsMobileMenuOpen(false)}
        />

        {/* Main Content Area */}
        <div className="flex-1 flex flex-col overflow-hidden">
          {/* Header */}
          <Header
            onMenuToggle={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            onNewCustomer={() => {
              // TODO: Open new customer modal
              console.log('New customer');
            }}
            onNewMeeting={() => {
              // TODO: Open new meeting modal
              console.log('New meeting');
            }}
            onNewTask={() => {
              // TODO: Open new task modal
              console.log('New task');
            }}
          />

          {/* Page Content */}
          <main className="flex-1 overflow-y-auto">
            {children}
          </main>
        </div>
      </div>

      {/* New Project Modal */}
      <NewProjectModal
        isOpen={isNewProjectModalOpen}
        onClose={() => setIsNewProjectModalOpen(false)}
        onSuccess={handleProjectCreated}
        userId={userId}
      />
    </ProjectProvider>
  );
}
