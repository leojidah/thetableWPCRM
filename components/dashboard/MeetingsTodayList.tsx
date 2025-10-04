'use client';

import { useState } from 'react';

interface Meeting {
  id: string;
  title: string;
  startTime: string;
  endTime: string;
  status: string;
  project: {
    id: string;
    name: string;
    color: string;
  };
  customer?: {
    id: string;
    name: string;
    company?: string;
  };
  participants: {
    id: string;
    name: string;
  }[];
}

interface MeetingsTodayListProps {
  meetings: Meeting[];
  onUpdate: () => void;
}

export default function MeetingsTodayList({ meetings, onUpdate }: MeetingsTodayListProps) {
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  const handleStatusChange = async (meetingId: string, currentStatus: string) => {
    setUpdatingId(meetingId);

    const newStatus = currentStatus === 'completed' ? 'scheduled' : 'completed';

    try {
      const response = await fetch(`/api/meetings/${meetingId}?userId=USER_ID`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus })
      });

      if (response.ok) {
        onUpdate();
      }
    } catch (error) {
      console.error('Failed to update meeting:', error);
    } finally {
      setUpdatingId(null);
    }
  };

  const formatTime = (dateString: string) => {
    return new Date(dateString).toLocaleTimeString('sv-SE', {
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  if (meetings.length === 0) {
    return (
      <div className="card bg-base-200 shadow-lg">
        <div className="card-body">
          <h2 className="card-title text-xl mb-4">📅 Möten Idag</h2>
          <p className="text-center opacity-60 py-8">Inga möten inbokade idag</p>
        </div>
      </div>
    );
  }

  return (
    <div className="card bg-base-200 shadow-lg">
      <div className="card-body">
        <h2 className="card-title text-xl mb-4">📅 Möten Idag</h2>
        <div className="space-y-3">
          {meetings.map((meeting) => (
            <div
              key={meeting.id}
              className="flex items-start gap-3 p-3 bg-base-300 rounded-lg hover:bg-base-100 transition-colors cursor-pointer"
              onClick={() => window.location.href = `/meetings/${meeting.id}`}
            >
              <div className="flex-shrink-0 mt-1">
                <input
                  type="checkbox"
                  className="checkbox checkbox-primary"
                  checked={meeting.status === 'completed'}
                  onChange={(e) => {
                    e.stopPropagation();
                    handleStatusChange(meeting.id, meeting.status);
                  }}
                  disabled={updatingId === meeting.id}
                />
              </div>

              <div
                className="w-1 h-full rounded-full flex-shrink-0"
                style={{ backgroundColor: meeting.project.color }}
              />

              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <span className="font-semibold truncate">{meeting.title}</span>
                  <span
                    className="badge badge-sm"
                    style={{
                      backgroundColor: meeting.project.color,
                      color: 'white'
                    }}
                  >
                    {meeting.project.name}
                  </span>
                </div>

                <div className="text-sm opacity-70 flex items-center gap-4">
                  <span>⏰ {formatTime(meeting.startTime)} - {formatTime(meeting.endTime)}</span>
                  {meeting.customer && (
                    <span>
                      👤 {meeting.customer.name}
                      {meeting.customer.company && ` (${meeting.customer.company})`}
                    </span>
                  )}
                </div>

                {meeting.participants.length > 0 && (
                  <div className="text-xs opacity-60 mt-1">
                    Deltagare: {meeting.participants.map(p => p.name).join(', ')}
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
