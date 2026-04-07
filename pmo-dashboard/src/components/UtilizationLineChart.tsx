import { useEffect, useRef } from 'react';
import { Users } from 'lucide-react';

interface DataPoint {
  date: string;
  value: number;
}

interface UtilizationLineChartProps {
  data: DataPoint[];
  onClick: () => void;
}

export function UtilizationLineChart({ data, onClick }: UtilizationLineChartProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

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

    ctx.fillStyle = '#0f1419';
    ctx.fillRect(padding.left, padding.top, chartWidth, chartHeight);

    const maxValue = 100;
    const minValue = 0;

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

    const points: Array<{ x: number; y: number }> = [];
    const stepX = chartWidth / (data.length - 1);

    data.forEach((point, index) => {
      const x = padding.left + index * stepX;
      const normalizedValue = (point.value - minValue) / (maxValue - minValue);
      const y = padding.top + chartHeight - normalizedValue * chartHeight;
      points.push({ x, y });
    });

    ctx.beginPath();
    ctx.moveTo(points[0].x, points[0].y);
    for (let i = 1; i < points.length; i++) {
      ctx.lineTo(points[i].x, points[i].y);
    }
    ctx.strokeStyle = '#3b82f6';
    ctx.lineWidth = 3;
    ctx.stroke();

    points.forEach((point, index) => {
      ctx.beginPath();
      ctx.arc(point.x, point.y, 4, 0, Math.PI * 2);
      ctx.fillStyle = '#3b82f6';
      ctx.fill();
      ctx.strokeStyle = '#1a1f2e';
      ctx.lineWidth = 2;
      ctx.stroke();

      if (index % Math.max(1, Math.floor(data.length / 8)) === 0 || index === data.length - 1) {
        ctx.fillStyle = '#9ca3af';
        ctx.font = '10px sans-serif';
        ctx.textAlign = 'center';
        const dateLabel = new Date(data[index].date).toLocaleDateString('en-US', {
          month: 'short',
          day: 'numeric'
        });
        ctx.fillText(dateLabel, point.x, height - 10);
      }
    });

  }, [data]);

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
            style={{ backgroundColor: '#3b82f620' }}
          >
            <Users className="w-5 h-5" style={{ color: '#3b82f6' }} />
          </div>
          <div>
            <h3 className="text-lg font-semibold text-white">
              Utilization
            </h3>
            <p className="text-sm text-gray-500">Click to view by project</p>
          </div>
        </div>
        <div className="text-right">
          <div className="text-3xl font-bold" style={{ color: '#3b82f6' }}>
            {average}%
          </div>
          <div className="text-sm text-gray-500">Average</div>
        </div>
      </div>

      <div className="relative" style={{ height: '250px' }}>
        <canvas
          ref={canvasRef}
          style={{ width: '100%', height: '100%' }}
          key={`utilization-line-${data.length}`}
        />
      </div>
    </div>
  );
}
