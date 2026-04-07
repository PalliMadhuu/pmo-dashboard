import { useEffect, useRef, useState } from 'react';
import { Users } from 'lucide-react';
import { supabase } from '../lib/supabase';

interface UtilizationBarChartProps {
  startDate: string;
  endDate: string;
  showActiveOnly: boolean;
  onClick: () => void;
}

interface UtilizationData {
  date: string;
  value: number;
}

export function UtilizationBarChart({ startDate, endDate, showActiveOnly, onClick }: UtilizationBarChartProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [utilizationData, setUtilizationData] = useState<UtilizationData[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!startDate || !endDate) return;
    let isCancelled = false;

    async function fetchUtilizationData() {
      setLoading(true);
      try {
        const { data: metricsData, error } = await supabase
          .from('project_metrics')
          .select('metric_date, utilization_percentage, project_id')
          .gte('metric_date', startDate)
          .lte('metric_date', endDate)
          .order('metric_date');

        if (isCancelled) return;
        if (error) throw error;

        let data = metricsData || [];

        if (showActiveOnly && data.length > 0) {
          const { data: projects } = await supabase.from('projects').select('id').ilike('status', 'active');
          if (isCancelled) return;
          if (projects && projects.length > 0) {
            const activeProjectIds = new Set(projects.map(p => p.id));
            data = data.filter(m => activeProjectIds.has(m.project_id));
          }
        }

        if (isCancelled) return;

        const aggregated: { [date: string]: number[] } = {};

        data.forEach((row: any) => {
          const date = row.metric_date;
          const value = parseFloat(row.utilization_percentage) || 0;

          if (!aggregated[date]) {
            aggregated[date] = [];
          }
          aggregated[date].push(value);
        });

        const result = Object.entries(aggregated).map(([date, values]) => ({
          date,
          value: values.reduce((sum, v) => sum + v, 0) / values.length,
        }));

        if (!isCancelled) {
          setUtilizationData(result);
        }
      } catch (error) {
        if (!isCancelled) {
          console.error('Error fetching utilization data:', error);
        }
      } finally {
        if (!isCancelled) {
          setLoading(false);
        }
      }
    }

    fetchUtilizationData();
    return () => { isCancelled = true; };
  }, [startDate, endDate, showActiveOnly]);

  const average = utilizationData.length > 0
    ? Math.round(utilizationData.reduce((sum, d) => sum + d.value, 0) / utilizationData.length)
    : 0;

  useEffect(() => {
    if (!canvasRef.current || utilizationData.length === 0) return;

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

    const maxValue = 100;
    const barWidth = chartWidth / utilizationData.length;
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
        (maxValue - (maxValue * i) / 4).toString() + '%',
        padding.left - 10,
        y + 4
      );
    }

    utilizationData.forEach((point, index) => {
      const barHeight = (point.value / maxValue) * chartHeight;
      const x = padding.left + index * barWidth + barSpacing / 2;
      const y = padding.top + chartHeight - barHeight;

      const gradient = ctx.createLinearGradient(x, y, x, y + barHeight);
      gradient.addColorStop(0, '#3b82f6');
      gradient.addColorStop(1, '#3b82f6aa');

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

  }, [utilizationData]);

  return (
    <div
      className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 cursor-pointer hover:shadow-md transition-all duration-300"
      onClick={onClick}
    >
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-lg" style={{ backgroundColor: '#3b82f620' }}>
            <Users className="w-5 h-5" style={{ color: '#3b82f6' }} />
          </div>
          <div>
            <h3 className="text-lg font-semibold text-[#394253]">
              Resource Utilization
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

      {loading ? (
        <div className="flex items-center justify-center" style={{ height: '250px' }}>
          <div className="text-gray-500">Loading...</div>
        </div>
      ) : (
        <div className="relative" style={{ height: '250px' }}>
          <canvas ref={canvasRef} style={{ width: '100%', height: '100%' }} key={`util-${startDate}-${endDate}`} />
        </div>
      )}
    </div>
  );
}
