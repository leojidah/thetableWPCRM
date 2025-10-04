import { NextApiRequest, NextApiResponse } from 'next';
import { prisma } from '@/lib/prisma';

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  const { id, userId } = req.query;

  if (!id || typeof id !== 'string') {
    return res.status(400).json({ error: 'Invalid project ID' });
  }

  try {
    // Verify user has access to this project
    const projectMember = await prisma.projectMember.findFirst({
      where: {
        projectId: id,
        userId: userId as string
      }
    });

    if (!projectMember) {
      return res.status(403).json({ error: 'Access denied' });
    }

    if (req.method === 'GET') {
      const { status, priority, assigneeId } = req.query;

      const tasks = await prisma.task.findMany({
        where: {
          projectId: id,
          ...(status && { status: status as string }),
          ...(priority && { priority: priority as string }),
          ...(assigneeId && { assigneeId: assigneeId as string })
        },
        include: {
          assignee: {
            select: {
              id: true,
              name: true,
              email: true
            }
          }
        },
        orderBy: [
          { status: 'asc' },
          { priority: 'desc' },
          { dueDate: 'asc' }
        ]
      });

      return res.status(200).json(tasks);
    }

    if (req.method === 'POST') {
      const { title, description, priority, status, dueDate, assigneeId } = req.body;

      if (!title) {
        return res.status(400).json({ error: 'title is required' });
      }

      // If assigneeId is provided, verify they're a member of this project
      if (assigneeId) {
        const assigneeMember = await prisma.projectMember.findFirst({
          where: {
            projectId: id,
            userId: assigneeId
          }
        });

        if (!assigneeMember) {
          return res.status(400).json({ error: 'Assignee is not a member of this project' });
        }
      }

      const task = await prisma.task.create({
        data: {
          title,
          description,
          priority: priority || 'medium',
          status: status || 'open',
          dueDate: dueDate ? new Date(dueDate) : null,
          projectId: id,
          assigneeId
        },
        include: {
          assignee: {
            select: {
              id: true,
              name: true,
              email: true
            }
          }
        }
      });

      return res.status(201).json(task);
    }

    return res.status(405).json({ error: 'Method not allowed' });
  } catch (error) {
    console.error(`Error in /api/projects/${id}/tasks:`, error);
    return res.status(500).json({ error: 'Internal server error' });
  }
}
