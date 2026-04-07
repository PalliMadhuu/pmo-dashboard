import { Activity, Users, Zap, Bug, TrendingUp, TrendingDown } from 'lucide-react';

interface KPIData {
  health: { current: number; change: number };
  utilization: { current: number; change: number };
  velocity: { current: number; change: number };
  defects: { current: number; change: number };
}

interface KPITilesProps {
  data: KPIData;
}

export function KPITiles({ data }: KPITilesProps) {
  const kpis = [
    {
      title: 'Avg Health Score',
      value: data.health.current,
      change: data.health.change,
      icon: Activity,
      color: '#10b981',
      suffix: '',
    },
    {
      title: 'Avg Utilization',
      value: data.utilization.current,
      change: data.utilization.change,
      icon: Users,
      color: '#3b82f6',
      suffix: '%',
    },
    {
      title: 'Avg Velocity',
      value: data.velocity.current,
      change: data.velocity.change,
      icon: Zap,
      color: '#f59e0b',
      suffix: '%',
    },
    {
      title: 'Total Defects',
      value: data.defects.current,
      change: data.defects.change,
      icon: Bug,
      color: '#ef4444',
      suffix: '',
      invertTrend: true,
    },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
      {kpis.map((kpi) => {
        const Icon = kpi.icon;
        const isPositive = kpi.invertTrend ? kpi.change < 0 : kpi.change > 0;
        const TrendIcon = isPositive ? TrendingUp : TrendingDown;
        const trendColor = isPositive ? '#10b981' : '#ef4444';

        return (
          <div
            key={kpi.title}
            className="rounded-lg p-6"
            style={{ backgroundColor: '#1a1f2e' }}
          >
            <div className="flex items-center justify-between mb-4">
              <div
                className="p-3 rounded-lg"
                style={{ backgroundColor: kpi.color + '20' }}
              >
                <Icon className="w-6 h-6" style={{ color: kpi.color }} />
              </div>
              {kpi.change !== 0 && (
                <div className="flex items-center gap-1" style={{ color: trendColor }}>
                  <TrendIcon className="w-4 h-4" />
                  <span className="text-sm font-semibold">
                    {Math.abs(kpi.change).toFixed(1)}%
                  </span>
                </div>
              )}
            </div>
            <div className="text-3xl font-bold text-white mb-1">
              {kpi.value}
              {kpi.suffix}
            </div>
            <div className="text-sm text-gray-400">{kpi.title}</div>
          </div>
        );
      })}
    </div>
  );
}
