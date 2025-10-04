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
      const project = await prisma.project.findUnique({
        where: { id },
        include: {
          members: {
            include: {
              user: {
                select: {
                  id: true,
                  name: true,
                  email: true
                }
              }
            }
          },
          createdBy: {
            select: {
              id: true,
              name: true,
              email: true
            }
          },
          _count: {
            select: {
              customers: true,
              meetings: true,
              tasks: true,
              recordings: true,
              aiSummaries: true
            }
          }
        }
      });

      if (!project) {
        return res.status(404).json({ error: 'Project not found' });
      }

      return res.status(200).json(project);
    }

    if (req.method === 'PUT') {
      const { name, description, color } = req.body;

      // Only owner or admin can update project
      if (projectMember.role !== 'owner' && projectMember.role !== 'admin') {
        return res.status(403).json({ error: 'Only owners and admins can update projects' });
      }

      const project = await prisma.project.update({
        where: { id },
        data: {
          ...(name && { name }),
          ...(description !== undefined && { description }),
          ...(color && { color })
        },
        include: {
          members: {
            include: {
              user: {
                select: {
                  id: true,
                  name: true,
                  email: true
                }
              }
            }
          }
        }
      });

      return res.status(200).json(project);
    }

    if (req.method === 'DELETE') {
      // Only owner can delete project
      if (projectMember.role !== 'owner') {
        return res.status(403).json({ error: 'Only owners can delete projects' });
      }

      await prisma.project.delete({
        where: { id }
      });

      return res.status(204).end();
    }

    return res.status(405).json({ error: 'Method not allowed' });
  } catch (error) {
    console.error(`Error in /api/projects/${id}:`, error);
    return res.status(500).json({ error: 'Internal server error' });
  }
}
