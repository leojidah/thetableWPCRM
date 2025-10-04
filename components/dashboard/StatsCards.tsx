interface StatsCardsProps {
  stats: {
    totalCustomers: number;
    meetingsToday: number;
    tasksToday: number;
    totalRecordings: number;
    deadlinesThisWeek: number;
  };
}

export default function StatsCards({ stats }: StatsCardsProps) {
  const cards = [
    {
      title: 'Totalt Kunder',
      value: stats.totalCustomers,
      icon: '👥',
      color: 'bg-blue-500'
    },
    {
      title: 'Möten Idag',
      value: stats.meetingsToday,
      icon: '📅',
      color: 'bg-green-500'
    },
    {
      title: 'Uppgifter Idag',
      value: stats.tasksToday,
      icon: '✓',
      color: 'bg-yellow-500'
    },
    {
      title: 'AI Inspelningar',
      value: stats.totalRecordings,
      icon: '🎙️',
      color: 'bg-purple-500'
    },
    {
      title: 'Deadlines Veckan',
      value: stats.deadlinesThisWeek,
      icon: '⏰',
      color: 'bg-red-500'
    }
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-4 mb-6">
      {cards.map((card, index) => (
        <div key={index} className="card bg-base-200 shadow-lg">
          <div className="card-body p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm opacity-70">{card.title}</p>
                <p className="text-3xl font-bold mt-1">{card.value}</p>
              </div>
              <div className={`w-12 h-12 rounded-lg ${card.color} flex items-center justify-center text-2xl`}>
                {card.icon}
              </div>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
