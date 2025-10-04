interface Activity {
  id: string;
  type: 'customer' | 'meeting' | 'task' | 'recording' | 'ai';
  title: string;
  timestamp: string;
  project: {
    id: string;
    name: string;
    color: string;
  };
}

interface ActivityFeedProps {
  activities: Activity[];
}

export default function ActivityFeed({ activities }: ActivityFeedProps) {
  const getActivityIcon = (type: string) => {
    switch (type) {
      case 'customer':
        return '👤';
      case 'meeting':
        return '📅';
      case 'task':
        return '✓';
      case 'recording':
        return '🎙️';
      case 'ai':
        return '🤖';
      default:
        return '📌';
    }
  };

  const getActivityBadgeColor = (type: string) => {
    switch (type) {
      case 'customer':
        return 'badge-info';
      case 'meeting':
        return 'badge-success';
      case 'task':
        return 'badge-warning';
      case 'recording':
        return 'badge-secondary';
      case 'ai':
        return 'badge-primary';
      default:
        return 'badge-ghost';
    }
  };

  const formatRelativeTime = (timestamp: string) => {
    const now = new Date();
    const date = new Date(timestamp);
    const diffInMs = now.getTime() - date.getTime();
    const diffInMinutes = Math.floor(diffInMs / (1000 * 60));
    const diffInHours = Math.floor(diffInMs / (1000 * 60 * 60));
    const diffInDays = Math.floor(diffInMs / (1000 * 60 * 60 * 24));

    if (diffInMinutes < 1) return 'Just nu';
    if (diffInMinutes < 60) return `${diffInMinutes}m sedan`;
    if (diffInHours < 24) return `${diffInHours}h sedan`;
    if (diffInDays < 7) return `${diffInDays}d sedan`;

    return date.toLocaleDateString('sv-SE', {
      month: 'short',
      day: 'numeric'
    });
  };

  if (activities.length === 0) {
    return (
      <div className="card bg-base-200 shadow-lg">
        <div className="card-body">
          <h2 className="card-title text-xl mb-4">📊 Aktivitetsfeed</h2>
          <p className="text-center opacity-60 py-8">Ingen aktivitet ännu</p>
        </div>
      </div>
    );
  }

  return (
    <div className="card bg-base-200 shadow-lg">
      <div className="card-body">
        <h2 className="card-title text-xl mb-4">📊 Aktivitetsfeed</h2>
        <div className="space-y-2 max-h-[600px] overflow-y-auto">
          {activities.map((activity) => (
            <div
              key={`${activity.type}-${activity.id}`}
              className="flex items-center gap-3 p-3 bg-base-300 rounded-lg hover:bg-base-100 transition-colors"
            >
              <div className="flex-shrink-0 w-10 h-10 rounded-full bg-base-200 flex items-center justify-center text-xl">
                {getActivityIcon(activity.type)}
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <span className={`badge badge-sm ${getActivityBadgeColor(activity.type)}`}>
                    {activity.type.toUpperCase()}
                  </span>
                  <span
                    className="badge badge-sm"
                    style={{
                      backgroundColor: activity.project.color,
                      color: 'white'
                    }}
                  >
                    {activity.project.name}
                  </span>
                </div>
                <p className="text-sm font-medium truncate">{activity.title}</p>
              </div>

              <div className="flex-shrink-0 text-xs opacity-60">
                {formatRelativeTime(activity.timestamp)}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
