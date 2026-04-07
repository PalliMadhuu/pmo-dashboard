import { useEffect, useRef, useState } from 'react';
import { Bug } from 'lucide-react';
import { supabase } from '../lib/supabase';

interface DefectsTrendChartProps {
  startDate: string;
  endDate: string;
  showActiveOnly: boolean;
  onClick: () => void;
}

interface DefectsData {
  date: string;
  value: number;
}

export function DefectsTrendChart({ startDate, endDate, showActiveOnly, onClick }: DefectsTrendChartProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [defectsData, setDefectsData] = useState<DefectsData[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!startDate || !endDate) return;
    let isCancelled = false;

    async function fetchDefectsData() {
      setLoading(true);
      try {
        const { data: metricsData, error } = await supabase
          .from('project_metrics')
          .select('metric_date, defect_count, project_id')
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

        const aggregated: { [date: string]: number } = {};

        data.forEach((row: any) => {
          const date = row.metric_date;
          const value = parseInt(row.defect_count) || 0;

          if (!aggregated[date]) {
            aggregated[date] = 0;
          }
          aggregated[date] += value;
        });

        const result = Object.entries(aggregated).map(([date, value]) => ({
          date,
          value,
        }));

        if (!isCancelled) {
          setDefectsData(result);
        }
      } catch (error) {
        if (!isCancelled) {
          console.error('Error fetching defects data:', error);
        }
      } finally {
        if (!isCancelled) {
          setLoading(false);
        }
      }
    }

    fetchDefectsData();
    return () => { isCancelled = true; };
  }, [startDate, endDate, showActiveOnly]);

  const total = defectsData.reduce((sum, d) => sum + d.value, 0);

  useEffect(() => {
    if (!canvasRef.current || defectsData.length === 0) return;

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

    const maxValue = Math.max(...defectsData.map(d => d.value), 10);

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

    ctx.strokeStyle = '#ef4444';
    ctx.lineWidth = 3;
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    ctx.beginPath();

    defectsData.forEach((point, index) => {
      const x = padding.left + (index / (defectsData.length - 1)) * chartWidth;
      const y = padding.top + chartHeight - (point.value / maxValue) * chartHeight;

      if (index === 0) {
        ctx.moveTo(x, y);
      } else {
        ctx.lineTo(x, y);
      }
    });

    ctx.stroke();

    const gradient = ctx.createLinearGradient(0, padding.top, 0, padding.top + chartHeight);
    gradient.addColorStop(0, '#ef444440');
    gradient.addColorStop(1, '#ef444410');

    ctx.fillStyle = gradient;
    ctx.beginPath();
    ctx.moveTo(padding.left, padding.top + chartHeight);

    defectsData.forEach((point, index) => {
      const x = padding.left + (index / (defectsData.length - 1)) * chartWidth;
      const y = padding.top + chartHeight - (point.value / maxValue) * chartHeight;
      ctx.lineTo(x, y);
    });

    ctx.lineTo(padding.left + chartWidth, padding.top + chartHeight);
    ctx.closePath();
    ctx.fill();

    defectsData.forEach((point, index) => {
      const x = padding.left + (index / (defectsData.length - 1)) * chartWidth;
      const y = padding.top + chartHeight - (point.value / maxValue) * chartHeight;

      ctx.fillStyle = '#ef4444';
      ctx.beginPath();
      ctx.arc(x, y, 4, 0, 2 * Math.PI);
      ctx.fill();

      ctx.strokeStyle = '#1a1f2e';
      ctx.lineWidth = 2;
      ctx.stroke();
    });

    const step = Math.max(1, Math.floor(defectsData.length / 8));
    defectsData.forEach((point, index) => {
      if (index % step === 0 || index === defectsData.length - 1) {
        const x = padding.left + (index / (defectsData.length - 1)) * chartWidth;
        ctx.fillStyle = '#9ca3af';
        ctx.font = '10px sans-serif';
        ctx.textAlign = 'center';
        const dateLabel = new Date(point.date).toLocaleDateString('en-US', {
          month: 'short',
          day: 'numeric'
        });
        ctx.fillText(dateLabel, x, height - 10);
      }
    });

  }, [defectsData]);

  return (
    <div
      className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 cursor-pointer hover:shadow-md transition-all duration-300"
      onClick={() => {
        console.log('🔥 DefectsTrendChart clicked!');
        onClick();
      }}
    >
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-lg" style={{ backgroundColor: '#ef444420' }}>
            <Bug className="w-5 h-5" style={{ color: '#ef4444' }} />
          </div>
          <div>
            <h3 className="text-lg font-semibold text-[#394253]">
              Defects Trend
            </h3>
            <p className="text-sm text-gray-500">Click to view by project</p>
          </div>
        </div>
        <div className="text-right">
          <div className="text-3xl font-bold" style={{ color: '#ef4444' }}>
            {total}
          </div>
          <div className="text-sm text-gray-500">Total</div>
        </div>
      </div>

      {loading ? (
        <div className="flex items-center justify-center" style={{ height: '250px' }}>
          <div className="text-gray-500">Loading...</div>
        </div>
      ) : (
        <div className="relative" style={{ height: '250px' }}>
          <canvas ref={canvasRef} style={{ width: '100%', height: '100%' }} key={`defects-${startDate}-${endDate}`} />
        </div>
      )}
    </div>
  );
}
