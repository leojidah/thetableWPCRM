'use client';

import { useEffect, useState } from 'react';
import StatsCards from '@/components/dashboard/StatsCards';
import MeetingsTodayList from '@/components/dashboard/MeetingsTodayList';
import TasksTodayList from '@/components/dashboard/TasksTodayList';
import ActivityFeed from '@/components/dashboard/ActivityFeed';

interface DashboardData {
  stats: {
    totalCustomers: number;
    meetingsToday: number;
    tasksToday: number;
    totalRecordings: number;
    deadlinesThisWeek: number;
  };
  meetingsToday: any[];
  tasksToday: any[];
  recentActivities: any[];
  projects: any[];
}

export default function TodayDashboard() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // TODO: Replace with actual user ID from authentication
  const userId = 'USER_ID';

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      const response = await fetch(`/api/dashboard/today?userId=${userId}`);

      if (!response.ok) {
        throw new Error('Failed to fetch dashboard data');
      }

      const dashboardData = await response.json();
      setData(dashboardData);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center p-8">
        <div className="text-center">
          <div className="loading loading-spinner loading-lg"></div>
          <p className="mt-4 text-lg">Laddar dashboard...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center p-8">
        <div className="alert alert-error max-w-md">
          <svg xmlns="http://www.w3.org/2000/svg" className="stroke-current shrink-0 h-6 w-6" fill="none" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <span>{error}</span>
        </div>
      </div>
    );
  }

  if (!data) {
    return null;
  }

  const today = new Date();
  const formattedDate = today.toLocaleDateString('sv-SE', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-4xl font-bold mb-2">Idag</h1>
        <p className="text-lg opacity-70 capitalize">{formattedDate}</p>
      </div>

      {/* Stats Cards */}
      <StatsCards stats={data.stats} />

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column - Meetings and Tasks */}
        <div className="lg:col-span-2 space-y-6">
          <MeetingsTodayList
            meetings={data.meetingsToday}
            onUpdate={fetchDashboardData}
          />

          <TasksTodayList
            tasks={data.tasksToday}
            onUpdate={fetchDashboardData}
          />
        </div>

        {/* Right Column - Activity Feed */}
        <div className="lg:col-span-1">
          <ActivityFeed activities={data.recentActivities} />
        </div>
      </div>
    </div>
  );
}
