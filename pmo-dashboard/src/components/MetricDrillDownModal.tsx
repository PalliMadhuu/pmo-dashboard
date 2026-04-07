import { useEffect, useRef, useState } from 'react';
import { X } from 'lucide-react';

interface ProjectMetric {
  project_name: string;
  value: number;
  status: 'Healthy' | 'At Risk' | 'Critical';
  story_points?: number;
}

interface MetricDrillDownModalProps {
  isOpen: boolean;
  onClose: () => void;
  metricTitle: string;
  metricColor: string;
  projectMetrics: ProjectMetric[];
  unit?: string;
}

export function MetricDrillDownModal({
  isOpen,
  onClose,
  metricTitle,
  metricColor,
  projectMetrics,
  unit = '',
}: MetricDrillDownModalProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [sortedMetrics, setSortedMetrics] = useState<ProjectMetric[]>([]);

  useEffect(() => {
    const sorted = [...projectMetrics].sort((a, b) => b.value - a.value);
    setSortedMetrics(sorted);
  }, [projectMetrics]);

  useEffect(() => {
    if (!canvasRef.current || sortedMetrics.length === 0 || !isOpen) return;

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
    const padding = { top: 20, right: 20, bottom: 60, left: 100 };
    const chartWidth = width - padding.left - padding.right;
    const chartHeight = height - padding.top - padding.bottom;

    ctx.clearRect(0, 0, width, height);

    ctx.fillStyle = '#0f1419';
    ctx.fillRect(padding.left, padding.top, chartWidth, chartHeight);

    const maxValue = metricTitle.toLowerCase().includes('defect')
      ? Math.max(...sortedMetrics.map(m => m.value), 10)
      : 100;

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

    const barHeight = chartHeight / sortedMetrics.length;
    const barSpacing = barHeight * 0.2;
    const actualBarHeight = barHeight - barSpacing;

    sortedMetrics.forEach((metric, index) => {
      const barWidth = (metric.value / maxValue) * chartWidth;
      const x = padding.left;
      const y = padding.top + index * barHeight + barSpacing / 2;

      const gradient = ctx.createLinearGradient(x, y, x + barWidth, y);
      gradient.addColorStop(0, metricColor);
      gradient.addColorStop(1, metricColor + 'aa');

      ctx.fillStyle = gradient;
      ctx.fillRect(x, y, barWidth, actualBarHeight);

      ctx.fillStyle = '#ffffff';
      ctx.font = '12px sans-serif';
      ctx.textAlign = 'right';
      const projectName = metric.project_name.length > 12
        ? metric.project_name.substring(0, 12) + '...'
        : metric.project_name;
      ctx.fillText(projectName, padding.left - 15, y + actualBarHeight / 2 + 4);

      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 11px sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText(`${metric.value}${unit}`, x + barWidth + 8, y + actualBarHeight / 2 + 4);
    });

  }, [sortedMetrics, metricColor, metricTitle, unit, isOpen]);

  if (!isOpen) return null;

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Healthy':
        return '#10b981';
      case 'At Risk':
        return '#f59e0b';
      case 'Critical':
        return '#ef4444';
      default:
        return '#6b7280';
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ backgroundColor: 'rgba(0, 0, 0, 0.7)' }}
      onClick={onClose}
    >
      <div
        className="rounded-lg p-8 max-w-5xl w-full max-h-[90vh] overflow-y-auto"
        style={{ backgroundColor: '#1a1f2e' }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold text-white">{metricTitle} by Project</h2>
          <button
            onClick={onClose}
            className="p-2 rounded-lg hover:brightness-110 transition-all"
            style={{ backgroundColor: '#2a3342' }}
          >
            <X className="w-6 h-6 text-white" />
          </button>
        </div>

        <div className="mb-8">
          <h3 className="text-lg font-semibold text-white mb-4">Project Comparison</h3>
          <div className="relative" style={{ height: '400px' }}>
            <canvas
              ref={canvasRef}
              style={{ width: '100%', height: '100%' }}
              key={`drill-${metricTitle}-${sortedMetrics.length}`}
            />
          </div>
        </div>

        <div>
          <h3 className="text-lg font-semibold text-white mb-4">Project Rankings</h3>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr style={{ borderBottom: '2px solid #2a3342' }}>
                  <th className="text-left py-3 px-4 text-gray-400 font-semibold">Rank</th>
                  <th className="text-left py-3 px-4 text-gray-400 font-semibold">Project</th>
                  <th className="text-left py-3 px-4 text-gray-400 font-semibold">{metricTitle}</th>
                  {metricTitle.toLowerCase().includes('defect') && (
                    <th className="text-left py-3 px-4 text-gray-400 font-semibold">Story Points</th>
                  )}
                  <th className="text-left py-3 px-4 text-gray-400 font-semibold">Progress</th>
                  <th className="text-left py-3 px-4 text-gray-400 font-semibold">Status</th>
                </tr>
              </thead>
              <tbody>
                {sortedMetrics.map((metric, index) => (
                  <tr
                    key={metric.project_name}
                    style={{ borderBottom: '1px solid #2a3342' }}
                    className="hover:brightness-110 transition-all"
                  >
                    <td className="py-4 px-4 text-white font-semibold">#{index + 1}</td>
                    <td className="py-4 px-4 text-white">{metric.project_name}</td>
                    <td className="py-4 px-4 text-white font-semibold">
                      {metric.value}
                      {unit}
                    </td>
                    {metricTitle.toLowerCase().includes('defect') && (
                      <td className="py-4 px-4 text-white font-semibold">
                        {metric.story_points || 0}
                      </td>
                    )}
                    <td className="py-4 px-4">
                      <div className="w-full rounded-full h-2" style={{ backgroundColor: '#2a3342' }}>
                        <div
                          className="h-2 rounded-full transition-all"
                          style={{
                            width: `${(metric.value / (metricTitle.toLowerCase().includes('defect') ? Math.max(...sortedMetrics.map(m => m.value)) : 100)) * 100}%`,
                            backgroundColor: metricColor,
                          }}
                        />
                      </div>
                    </td>
                    <td className="py-4 px-4">
                      <span
                        className="px-3 py-1 rounded-full text-xs font-semibold"
                        style={{
                          backgroundColor: getStatusColor(metric.status) + '20',
                          color: getStatusColor(metric.status),
                        }}
                      >
                        {metric.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
