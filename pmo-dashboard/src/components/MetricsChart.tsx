import { TrendingUp, Activity, Zap, Bug } from 'lucide-react';
import { useEffect, useRef } from 'react';

type MetricType = 'health' | 'utilization' | 'velocity' | 'defects';

interface MetricsChartProps {
  type: MetricType;
  data: Array<{ date: string; value: number }>;
  onClick: () => void;
}

const metricConfig = {
  health: {
    title: 'Health Score',
    icon: Activity,
    color: '#10b981',
    unit: '',
  },
  utilization: {
    title: 'Utilization',
    icon: TrendingUp,
    color: '#3b82f6',
    unit: '%',
  },
  velocity: {
    title: 'Velocity (Delivery %)',
    icon: Zap,
    color: '#f59e0b',
    unit: '%',
  },
  defects: {
    title: 'Defects',
    icon: Bug,
    color: '#ef4444',
    unit: '',
  },
};

export function MetricsChart({ type, data, onClick }: MetricsChartProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const config = metricConfig[type];
  const Icon = config.icon;

  const average = data.length > 0
    ? Math.round(data.reduce((sum, d) => sum + d.value, 0) / data.length)
    : 0;

  useEffect(() => {
    if (!canvasRef.current || data.length === 0) return;

    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = window.devicePixelRatio || 1;
    const rect = canvas.getBoundingClientRect();

    canvas.width = rect.width * dpr;
    canvas.height = rect.height * dpr;

    ctx.scale(dpr, dpr);

    const width = rect.width;
    const height = rect.height;
    const padding = { top: 20, right: 20, bottom: 40, left: 50 };
    const chartWidth = width - padding.left - padding.right;
    const chartHeight = height - padding.top - padding.bottom;

    ctx.clearRect(0, 0, width, height);

    const maxValue = type === 'defects'
      ? Math.max(...data.map(d => d.value), 10)
      : 100;

    const barWidth = chartWidth / data.length;
    const barSpacing = barWidth * 0.2;
    const actualBarWidth = barWidth - barSpacing;

    ctx.fillStyle = '#0f1419';
    ctx.fillRect(padding.left, padding.top, chartWidth, chartHeight);

    for (let i = 0; i <= 4; i++) {
      const y = padding.top + (chartHeight * i) / 4;
      ctx.strokeStyle = '#2a3342';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(padding.left, y);
      ctx.lineTo(padding.left + chartWidth, y);
      ctx.stroke();

      ctx.fillStyle = '#9ca3af';
      ctx.font = '11px sans-serif';
      ctx.textAlign = 'right';
      ctx.fillText(
        Math.round(maxValue - (maxValue * i) / 4).toString(),
        padding.left - 10,
        y + 4
      );
    }

    data.forEach((point, index) => {
      const barHeight = (point.value / maxValue) * chartHeight;
      const x = padding.left + index * barWidth + barSpacing / 2;
      const y = padding.top + chartHeight - barHeight;

      const gradient = ctx.createLinearGradient(x, y, x, y + barHeight);
      gradient.addColorStop(0, config.color);
      gradient.addColorStop(1, config.color + 'aa');

      ctx.fillStyle = gradient;
      ctx.fillRect(x, y, actualBarWidth, barHeight);

      ctx.fillStyle = '#9ca3af';
      ctx.font = '10px sans-serif';
      ctx.textAlign = 'center';
      const dateLabel = new Date(point.date).toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric'
      });
      ctx.fillText(dateLabel, x + actualBarWidth / 2, height - 10);
    });

  }, [data, config.color, type]);

  return (
    <div
      className="rounded-lg p-6 cursor-pointer hover:brightness-110 transition-all"
      style={{ backgroundColor: '#1a1f2e' }}
      onClick={onClick}
    >
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-3">
          <div
            className="p-2 rounded-lg"
            style={{ backgroundColor: config.color + '20' }}
          >
            <Icon className="w-5 h-5" style={{ color: config.color }} />
          </div>
          <div>
            <h3 className="text-lg font-semibold text-white">
              {config.title}
            </h3>
            <p className="text-sm text-gray-500">Click to view by project</p>
          </div>
        </div>
        <div className="text-right">
          <div className="text-3xl font-bold" style={{ color: config.color }}>
            {average}{config.unit}
          </div>
          <div className="text-sm text-gray-500">Average</div>
        </div>
      </div>

      <div className="relative" style={{ height: '250px' }}>
        <canvas
          ref={canvasRef}
          style={{ width: '100%', height: '100%' }}
          key={`${type}-${data.length}-${Date.now()}`}
        />
      </div>
    </div>
  );
}
