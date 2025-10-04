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
      const customers = await prisma.customer.findMany({
        where: {
          projectId: id
        },
        include: {
          _count: {
            select: {
              meetings: true
            }
          }
        },
        orderBy: {
          createdAt: 'desc'
        }
      });

      return res.status(200).json(customers);
    }

    if (req.method === 'POST') {
      const { name, email, phone, company, notes } = req.body;

      if (!name) {
        return res.status(400).json({ error: 'name is required' });
      }

      const customer = await prisma.customer.create({
        data: {
          name,
          email,
          phone,
          company,
          notes,
          projectId: id
        }
      });

      return res.status(201).json(customer);
    }

    return res.status(405).json({ error: 'Method not allowed' });
  } catch (error) {
    console.error(`Error in /api/projects/${id}/customers:`, error);
    return res.status(500).json({ error: 'Internal server error' });
  }
}
