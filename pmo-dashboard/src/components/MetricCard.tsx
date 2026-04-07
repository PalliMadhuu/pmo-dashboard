import { Video as LucideIcon } from 'lucide-react';

interface MetricCardProps {
  title: string;
  count: number;
  icon: LucideIcon;
  onClick: () => void;
  date?: string;
  onboardedCount?: number;
  reservesCount?: number;
  resourcePoolCount?: number;
}

export function MetricCard({
  title,
  count,
  icon: Icon,
  onClick,
  date,
  onboardedCount,
  reservesCount,
  resourcePoolCount
}: MetricCardProps) {
  const showBifurcation = title === 'Resources' && onboardedCount !== undefined && reservesCount !== undefined;

  return (
    <button
      onClick={onClick}
      className="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition-shadow duration-200 text-left w-full"
    >
      <div className="flex items-center justify-between">
        <div className="flex-1">
          <p className="text-gray-600 text-sm font-medium mb-2">{title}</p>
          <p className="text-3xl font-bold" style={{ color: '#394253' }}>
            {count}
          </p>
          {showBifurcation && (
            <div className="mt-3 space-y-1">
              <div className="flex items-center gap-2">
                <span className="text-xs font-medium text-gray-600">Onboarded:</span>
                <span className="text-sm font-semibold" style={{ color: '#3b82f6' }}>
                  {onboardedCount}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-medium text-gray-600">Reserves:</span>
                <span className="text-sm font-semibold" style={{ color: '#1e40af' }}>
                  {reservesCount}
                </span>
              </div>
              {resourcePoolCount !== undefined && (
                <div className="flex items-center gap-2">
                  <span className="text-xs font-medium text-gray-600">Resource Pool:</span>
                  <span className="text-sm font-semibold" style={{ color: '#059669' }}>
                    {resourcePoolCount}
                  </span>
                </div>
              )}
            </div>
          )}
          {date && <p className="text-xs text-gray-500 mt-2">{date}</p>}
        </div>
        <div
          className="w-12 h-12 rounded-full flex items-center justify-center"
          style={{ backgroundColor: '#394253' }}
        >
          <Icon className="w-6 h-6 text-white" />
        </div>
      </div>
    </button>
  );
}
