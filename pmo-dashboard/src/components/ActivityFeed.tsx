import { Clock, Plus, ArrowRightLeft } from 'lucide-react';

interface Activity {
  id: string;
  type: 'project_added' | 'resource_moved';
  description: string;
  timestamp: string;
}

const mockActivities: Activity[] = [
  {
    id: '1',
    type: 'project_added',
    description: 'New project "Mobile App Redesign" added',
    timestamp: '2 hours ago',
  },
  {
    id: '2',
    type: 'resource_moved',
    description: 'Sarah Johnson moved from Project Alpha to Project Beta',
    timestamp: '4 hours ago',
  },
  {
    id: '3',
    type: 'project_added',
    description: 'New project "API Integration" added',
    timestamp: '6 hours ago',
  },
  {
    id: '4',
    type: 'resource_moved',
    description: 'Mike Chen moved from Website Redesign to Mobile App',
    timestamp: '1 day ago',
  },
  {
    id: '5',
    type: 'project_added',
    description: 'New project "Data Migration" added',
    timestamp: '1 day ago',
  },
];

export function ActivityFeed() {
  const getActivityIcon = (type: Activity['type']) => {
    switch (type) {
      case 'project_added':
        return Plus;
      case 'resource_moved':
        return ArrowRightLeft;
      default:
        return Clock;
    }
  };

  return (
    <div className="bg-white rounded-lg shadow-md p-6 h-[600px] flex flex-col">
      <div className="flex items-center justify-between mb-6 flex-shrink-0">
        <h2 className="text-xl font-bold" style={{ color: '#394253' }}>
          Recent Activity
        </h2>
        <button className="text-sm font-medium hover:underline" style={{ color: '#394253' }}>
          View all
        </button>
      </div>

      <div className="space-y-4 flex-1 overflow-y-auto min-h-0">
        {mockActivities.map((activity) => {
          const ActivityIcon = getActivityIcon(activity.type);
          return (
            <div key={activity.id} className="flex items-start space-x-3 pb-4 border-b border-gray-100 last:border-0">
              <div
                className="w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 mt-1"
                style={{ backgroundColor: '#394253' }}
              >
                <ActivityIcon className="w-4 h-4 text-white" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm text-gray-800">{activity.description}</p>
                <p className="text-xs text-gray-500 mt-1">{activity.timestamp}</p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
