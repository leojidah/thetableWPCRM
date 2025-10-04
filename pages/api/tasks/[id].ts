import { NextApiRequest, NextApiResponse } from 'next';
import { prisma } from '@/lib/prisma';

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  const { id, userId } = req.query;

  if (!id || typeof id !== 'string') {
    return res.status(400).json({ error: 'Invalid task ID' });
  }

  try {
    // First get the task to check project access
    const task = await prisma.task.findUnique({
      where: { id },
      select: { projectId: true }
    });

    if (!task) {
      return res.status(404).json({ error: 'Task not found' });
    }

    // Verify user has access to the project
    const projectMember = await prisma.projectMember.findFirst({
      where: {
        projectId: task.projectId,
        userId: userId as string
      }
    });

    if (!projectMember) {
      return res.status(403).json({ error: 'Access denied' });
    }

    if (req.method === 'PUT') {
      const { title, description, priority, status, dueDate, assigneeId } = req.body;

      // If assigneeId is provided, verify they're a member of the project
      if (assigneeId) {
        const assigneeMember = await prisma.projectMember.findFirst({
          where: {
            projectId: task.projectId,
            userId: assigneeId
          }
        });

        if (!assigneeMember) {
          return res.status(400).json({ error: 'Assignee is not a member of this project' });
        }
      }

      const updatedTask = await prisma.task.update({
        where: { id },
        data: {
          ...(title && { title }),
          ...(description !== undefined && { description }),
          ...(priority && { priority }),
          ...(status && { status }),
          ...(dueDate !== undefined && { dueDate: dueDate ? new Date(dueDate) : null }),
          ...(assigneeId !== undefined && { assigneeId })
        },
        include: {
          assignee: {
            select: {
              id: true,
              name: true,
              email: true
            }
          },
          project: {
            select: {
              id: true,
              name: true,
              color: true
            }
          }
        }
      });

      return res.status(200).json(updatedTask);
    }

    if (req.method === 'GET') {
      const taskData = await prisma.task.findUnique({
        where: { id },
        include: {
          assignee: {
            select: {
              id: true,
              name: true,
              email: true
            }
          },
          project: {
            select: {
              id: true,
              name: true,
              color: true
            }
          }
        }
      });

      return res.status(200).json(taskData);
    }

    if (req.method === 'DELETE') {
      await prisma.task.delete({
        where: { id }
      });

      return res.status(204).end();
    }

    return res.status(405).json({ error: 'Method not allowed' });
  } catch (error) {
    console.error(`Error in /api/tasks/${id}:`, error);
    return res.status(500).json({ error: 'Internal server error' });
  }
}
