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
      const meetings = await prisma.meeting.findMany({
        where: {
          projectId: id
        },
        include: {
          customer: {
            select: {
              id: true,
              name: true,
              email: true,
              company: true
            }
          },
          participants: {
            select: {
              id: true,
              name: true,
              email: true
            }
          },
          _count: {
            select: {
              recordings: true,
              aiSummaries: true
            }
          }
        },
        orderBy: {
          startTime: 'desc'
        }
      });

      return res.status(200).json(meetings);
    }

    if (req.method === 'POST') {
      const { title, description, startTime, endTime, location, customerId, participantIds } = req.body;

      if (!title || !startTime || !endTime) {
        return res.status(400).json({ error: 'title, startTime, and endTime are required' });
      }

      // If customerId is provided, verify it belongs to this project
      if (customerId) {
        const customer = await prisma.customer.findFirst({
          where: {
            id: customerId,
            projectId: id
          }
        });

        if (!customer) {
          return res.status(400).json({ error: 'Invalid customer ID for this project' });
        }
      }

      const meeting = await prisma.meeting.create({
        data: {
          title,
          description,
          startTime: new Date(startTime),
          endTime: new Date(endTime),
          location,
          projectId: id,
          customerId,
          ...(participantIds && participantIds.length > 0 && {
            participants: {
              connect: participantIds.map((uid: string) => ({ id: uid }))
            }
          })
        },
        include: {
          customer: {
            select: {
              id: true,
              name: true,
              email: true,
              company: true
            }
          },
          participants: {
            select: {
              id: true,
              name: true,
              email: true
            }
          }
        }
      });

      return res.status(201).json(meeting);
    }

    return res.status(405).json({ error: 'Method not allowed' });
  } catch (error) {
    console.error(`Error in /api/projects/${id}/meetings:`, error);
    return res.status(500).json({ error: 'Internal server error' });
  }
}
