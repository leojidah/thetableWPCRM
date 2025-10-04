import { NextApiRequest, NextApiResponse } from 'next';
import { prisma } from '@/lib/prisma';

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  const { id, userId } = req.query;

  if (!id || typeof id !== 'string') {
    return res.status(400).json({ error: 'Invalid meeting ID' });
  }

  try {
    // First get the meeting to check project access
    const meeting = await prisma.meeting.findUnique({
      where: { id },
      select: { projectId: true }
    });

    if (!meeting) {
      return res.status(404).json({ error: 'Meeting not found' });
    }

    // Verify user has access to the project
    const projectMember = await prisma.projectMember.findFirst({
      where: {
        projectId: meeting.projectId,
        userId: userId as string
      }
    });

    if (!projectMember) {
      return res.status(403).json({ error: 'Access denied' });
    }

    if (req.method === 'GET') {
      const meetingData = await prisma.meeting.findUnique({
        where: { id },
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
              email: true,
              phone: true,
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
          recordings: {
            select: {
              id: true,
              title: true,
              duration: true,
              fileUrl: true,
              createdAt: true
            }
          },
          aiSummaries: {
            select: {
              id: true,
              type: true,
              content: true,
              createdAt: true
            },
            orderBy: {
              createdAt: 'desc'
            }
          }
        }
      });

      return res.status(200).json(meetingData);
    }

    if (req.method === 'PUT') {
      const { title, description, startTime, endTime, location, status, customerId, participantIds } = req.body;

      // If customerId is provided, verify it belongs to the same project
      if (customerId) {
        const customer = await prisma.customer.findFirst({
          where: {
            id: customerId,
            projectId: meeting.projectId
          }
        });

        if (!customer) {
          return res.status(400).json({ error: 'Invalid customer ID for this project' });
        }
      }

      const updatedMeeting = await prisma.meeting.update({
        where: { id },
        data: {
          ...(title && { title }),
          ...(description !== undefined && { description }),
          ...(startTime && { startTime: new Date(startTime) }),
          ...(endTime && { endTime: new Date(endTime) }),
          ...(location !== undefined && { location }),
          ...(status && { status }),
          ...(customerId !== undefined && { customerId }),
          ...(participantIds && {
            participants: {
              set: participantIds.map((uid: string) => ({ id: uid }))
            }
          })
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
              email: true,
              phone: true,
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
          recordings: true
        }
      });

      return res.status(200).json(updatedMeeting);
    }

    if (req.method === 'DELETE') {
      await prisma.meeting.delete({
        where: { id }
      });

      return res.status(204).end();
    }

    return res.status(405).json({ error: 'Method not allowed' });
  } catch (error) {
    console.error(`Error in /api/meetings/${id}:`, error);
    return res.status(500).json({ error: 'Internal server error' });
  }
}
