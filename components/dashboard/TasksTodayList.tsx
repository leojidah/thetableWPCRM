'use client';

import { useState } from 'react';

interface Task {
  id: string;
  title: string;
  description?: string;
  priority: string;
  status: string;
  dueDate: string;
  project: {
    id: string;
    name: string;
    color: string;
  };
  assignee?: {
    id: string;
    name: string;
  };
}

interface TasksTodayListProps {
  tasks: Task[];
  onUpdate: () => void;
}

export default function TasksTodayList({ tasks, onUpdate }: TasksTodayListProps) {
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  const handleStatusChange = async (taskId: string, currentStatus: string) => {
    setUpdatingId(taskId);

    const newStatus = currentStatus === 'completed' ? 'open' : 'completed';

    try {
      const response = await fetch(`/api/tasks/${taskId}?userId=USER_ID`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus })
      });

      if (response.ok) {
        onUpdate();
      }
    } catch (error) {
      console.error('Failed to update task:', error);
    } finally {
      setUpdatingId(null);
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high':
        return 'badge-error';
      case 'medium':
        return 'badge-warning';
      case 'low':
        return 'badge-info';
      default:
        return 'badge-ghost';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed':
        return 'badge-success';
      case 'in_progress':
        return 'badge-primary';
      case 'open':
        return 'badge-ghost';
      default:
        return 'badge-ghost';
    }
  };

  if (tasks.length === 0) {
    return (
      <div className="card bg-base-200 shadow-lg">
        <div className="card-body">
          <h2 className="card-title text-xl mb-4">✓ Uppgifter Idag</h2>
          <p className="text-center opacity-60 py-8">Inga uppgifter att göra idag</p>
        </div>
      </div>
    );
  }

  return (
    <div className="card bg-base-200 shadow-lg">
      <div className="card-body">
        <h2 className="card-title text-xl mb-4">✓ Uppgifter Idag</h2>
        <div className="space-y-3">
          {tasks.map((task) => (
            <div
              key={task.id}
              className="flex items-start gap-3 p-3 rounded-lg hover:bg-base-100 transition-colors cursor-pointer"
              style={{
                backgroundColor: task.status === 'completed' ? 'rgba(0,0,0,0.2)' : 'var(--fallback-b3,oklch(var(--b3)/1))'
              }}
              onClick={() => window.location.href = `/tasks/${task.id}`}
            >
              <div className="flex-shrink-0 mt-1">
                <input
                  type="checkbox"
                  className="checkbox checkbox-primary"
                  checked={task.status === 'completed'}
                  onChange={(e) => {
                    e.stopPropagation();
                    handleStatusChange(task.id, task.status);
                  }}
                  disabled={updatingId === task.id}
                />
              </div>

              <div
                className="w-1 h-full rounded-full flex-shrink-0"
                style={{ backgroundColor: task.project.color }}
              />

              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1 flex-wrap">
                  <span
                    className={`font-semibold truncate ${task.status === 'completed' ? 'line-through opacity-60' : ''}`}
                  >
                    {task.title}
                  </span>
                  <span
                    className="badge badge-sm"
                    style={{
                      backgroundColor: task.project.color,
                      color: 'white'
                    }}
                  >
                    {task.project.name}
                  </span>
                </div>

                <div className="flex items-center gap-2 mb-1">
                  <span className={`badge badge-sm ${getPriorityColor(task.priority)}`}>
                    {task.priority}
                  </span>
                  <span className={`badge badge-sm ${getStatusColor(task.status)}`}>
                    {task.status}
                  </span>
                  {task.assignee && (
                    <span className="text-xs opacity-70">
                      👤 {task.assignee.name}
                    </span>
                  )}
                </div>

                {task.description && (
                  <p className="text-sm opacity-70 line-clamp-2">{task.description}</p>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
