import { NextApiRequest, NextApiResponse } from 'next';
import { prisma } from '@/lib/prisma';

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { userId } = req.query;

  if (!userId) {
    return res.status(400).json({ error: 'userId is required' });
  }

  try {
    // Get all projects user is a member of
    const userProjects = await prisma.project.findMany({
      where: {
        members: {
          some: {
            userId: userId as string
          }
        }
      },
      select: {
        id: true,
        name: true,
        color: true
      }
    });

    const projectIds = userProjects.map(p => p.id);

    // Get today's date range (start and end of day)
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    // Get end of week
    const endOfWeek = new Date(today);
    endOfWeek.setDate(endOfWeek.getDate() + (7 - today.getDay()));
    endOfWeek.setHours(23, 59, 59, 999);

    // Parallel queries for better performance
    const [
      totalCustomers,
      meetingsToday,
      tasksToday,
      totalRecordings,
      deadlinesThisWeek,
      recentActivities
    ] = await Promise.all([
      // Total customers across all projects
      prisma.customer.count({
        where: {
          projectId: { in: projectIds }
        }
      }),

      // Meetings today
      prisma.meeting.findMany({
        where: {
          projectId: { in: projectIds },
          startTime: {
            gte: today,
            lt: tomorrow
          }
        },
        include: {
          project: {
            select: {
              id: true,
              name: true,
              color: true
            }
          },
          customer: {
            select: {
              id: true,
              name: true,
              company: true
            }
          },
          participants: {
            select: {
              id: true,
              name: true
            }
          }
        },
        orderBy: {
          startTime: 'asc'
        }
      }),

      // Tasks due today
      prisma.task.findMany({
        where: {
          projectId: { in: projectIds },
          dueDate: {
            gte: today,
            lt: tomorrow
          }
        },
        include: {
          project: {
            select: {
              id: true,
              name: true,
              color: true
            }
          },
          assignee: {
            select: {
              id: true,
              name: true
            }
          }
        },
        orderBy: [
          { priority: 'desc' },
          { dueDate: 'asc' }
        ]
      }),

      // Total recordings
      prisma.recording.count({
        where: {
          projectId: { in: projectIds }
        }
      }),

      // Deadlines this week
      prisma.task.count({
        where: {
          projectId: { in: projectIds },
          dueDate: {
            gte: today,
            lte: endOfWeek
          },
          status: {
            not: 'completed'
          }
        }
      }),

      // Recent activities (last 10 items across all types)
      getRecentActivities(projectIds)
    ]);

    const stats = {
      totalCustomers,
      meetingsToday: meetingsToday.length,
      tasksToday: tasksToday.length,
      totalRecordings,
      deadlinesThisWeek
    };

    return res.status(200).json({
      stats,
      meetingsToday,
      tasksToday,
      recentActivities,
      projects: userProjects
    });
  } catch (error) {
    console.error('Error in /api/dashboard/today:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
}

async function getRecentActivities(projectIds: string[]) {
  // Get recent items from different tables
  const [customers, meetings, tasks, recordings, aiSummaries] = await Promise.all([
    prisma.customer.findMany({
      where: { projectId: { in: projectIds } },
      select: {
        id: true,
        name: true,
        createdAt: true,
        project: { select: { id: true, name: true, color: true } }
      },
      orderBy: { createdAt: 'desc' },
      take: 5
    }),
    prisma.meeting.findMany({
      where: { projectId: { in: projectIds } },
      select: {
        id: true,
        title: true,
        createdAt: true,
        startTime: true,
        project: { select: { id: true, name: true, color: true } }
      },
      orderBy: { createdAt: 'desc' },
      take: 5
    }),
    prisma.task.findMany({
      where: { projectId: { in: projectIds } },
      select: {
        id: true,
        title: true,
        createdAt: true,
        status: true,
        updatedAt: true,
        project: { select: { id: true, name: true, color: true } }
      },
      orderBy: { updatedAt: 'desc' },
      take: 5
    }),
    prisma.recording.findMany({
      where: { projectId: { in: projectIds } },
      select: {
        id: true,
        title: true,
        createdAt: true,
        project: { select: { id: true, name: true, color: true } }
      },
      orderBy: { createdAt: 'desc' },
      take: 3
    }),
    prisma.aISummary.findMany({
      where: { projectId: { in: projectIds } },
      select: {
        id: true,
        type: true,
        createdAt: true,
        project: { select: { id: true, name: true, color: true } }
      },
      orderBy: { createdAt: 'desc' },
      take: 3
    })
  ]);

  // Combine and format activities
  const activities: any[] = [
    ...customers.map(c => ({
      id: c.id,
      type: 'customer',
      title: `New customer: ${c.name}`,
      timestamp: c.createdAt,
      project: c.project
    })),
    ...meetings.map(m => ({
      id: m.id,
      type: 'meeting',
      title: `Meeting: ${m.title}`,
      timestamp: m.createdAt,
      project: m.project
    })),
    ...tasks.map(t => ({
      id: t.id,
      type: 'task',
      title: `Task ${t.status}: ${t.title}`,
      timestamp: t.updatedAt,
      project: t.project
    })),
    ...recordings.map(r => ({
      id: r.id,
      type: 'recording',
      title: `Recording: ${r.title}`,
      timestamp: r.createdAt,
      project: r.project
    })),
    ...aiSummaries.map(a => ({
      id: a.id,
      type: 'ai',
      title: `AI Summary: ${a.type}`,
      timestamp: a.createdAt,
      project: a.project
    }))
  ];

  // Sort by timestamp and return top 15
  return activities
    .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
    .slice(0, 15);
}
