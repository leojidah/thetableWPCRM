import { NextApiRequest, NextApiResponse } from 'next';
import { prisma } from '@/lib/prisma';

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { text, type, projectId, meetingId, recordingId, userId } = req.body;

  if (!text || !type || !projectId) {
    return res.status(400).json({ error: 'text, type, and projectId are required' });
  }

  try {
    // Verify user has access to the project
    const projectMember = await prisma.projectMember.findFirst({
      where: {
        projectId,
        userId
      }
    });

    if (!projectMember) {
      return res.status(403).json({ error: 'Access denied' });
    }

    // If meetingId is provided, verify it belongs to this project
    if (meetingId) {
      const meeting = await prisma.meeting.findFirst({
        where: {
          id: meetingId,
          projectId
        }
      });

      if (!meeting) {
        return res.status(400).json({ error: 'Invalid meeting ID for this project' });
      }
    }

    // If recordingId is provided, verify it belongs to this project
    if (recordingId) {
      const recording = await prisma.recording.findFirst({
        where: {
          id: recordingId,
          projectId
        }
      });

      if (!recording) {
        return res.status(400).json({ error: 'Invalid recording ID for this project' });
      }
    }

    // TODO: Replace with actual AI summarization service
    // This is a placeholder implementation
    const summary = generateMockSummary(text, type);

    // Save the AI summary to the database
    const aiSummary = await prisma.aISummary.create({
      data: {
        type,
        content: summary.content,
        metadata: summary.metadata,
        projectId,
        meetingId,
        recordingId
      },
      include: {
        project: {
          select: {
            id: true,
            name: true
          }
        },
        meeting: {
          select: {
            id: true,
            title: true
          }
        },
        recording: {
          select: {
            id: true,
            title: true
          }
        }
      }
    });

    return res.status(201).json(aiSummary);
  } catch (error) {
    console.error('Error in /api/ai/summarize:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
}

// Mock AI summarization function
// TODO: Replace with actual AI service (OpenAI, Anthropic, etc.)
function generateMockSummary(text: string, type: string): { content: string; metadata: any } {
  const wordCount = text.split(/\s+/).length;

  let content = '';
  let metadata: any = {
    originalLength: text.length,
    wordCount,
    generatedAt: new Date().toISOString()
  };

  switch (type) {
    case 'meeting_summary':
      content = `## Meeting Summary\n\n**Key Points:**\n- Discussion covered ${wordCount} words\n- Main topics identified from the transcript\n- Action items and decisions made\n\n**Next Steps:**\n- Follow-up required on discussed items\n\n*Note: This is a placeholder summary. Integrate with an AI service for actual summarization.*`;
      metadata.keyTopics = ['discussion', 'decisions', 'action items'];
      break;

    case 'action_items':
      content = `## Action Items\n\n1. Review meeting notes\n2. Follow up on discussed topics\n3. Schedule next meeting\n\n*Note: This is a placeholder. Integrate with an AI service for actual action item extraction.*`;
      metadata.itemCount = 3;
      break;

    case 'transcript_summary':
      content = `## Transcript Summary\n\nThe transcript contains ${wordCount} words covering various topics.\n\n**Main Themes:**\n- Topic 1\n- Topic 2\n- Topic 3\n\n*Note: This is a placeholder. Integrate with an AI service for actual summarization.*`;
      metadata.themes = ['topic1', 'topic2', 'topic3'];
      break;

    default:
      content = `## Summary\n\nText analyzed: ${wordCount} words\n\n*Note: This is a placeholder. Integrate with an AI service for actual summarization.*`;
  }

  return { content, metadata };
}
