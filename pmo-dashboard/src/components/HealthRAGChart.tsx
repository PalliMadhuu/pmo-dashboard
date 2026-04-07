import { useEffect, useRef, useState } from 'react';
import { Activity } from 'lucide-react';
import { supabase } from '../lib/supabase';

interface HealthRAGChartProps {
  startDate: string;
  endDate: string;
  showActiveOnly: boolean;
  onClick: () => void;
}

interface RAGData {
  date: string;
  red: number;
  amber: number;
  green: number;
}

export function HealthRAGChart({ startDate, endDate, showActiveOnly, onClick }: HealthRAGChartProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [ragData, setRagData] = useState<RAGData[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!startDate || !endDate) return;

    let isCancelled = false;

    async function fetchHealthData() {
      setLoading(true);
      try {
        const { data: metricsData, error } = await supabase
          .from('project_metrics')
          .select('metric_date, health_score, project_id')
          .gte('metric_date', startDate)
          .lte('metric_date', endDate)
          .order('metric_date');

        if (isCancelled) return;
        if (error) throw error;

        let data = metricsData || [];

        // Filter by active projects if needed
        if (showActiveOnly && data.length > 0) {
          const { data: projects } = await supabase
            .from('projects')
            .select('id')
            .ilike('status', 'active');

          if (isCancelled) return;

          if (projects && projects.length > 0) {
            const activeProjectIds = new Set(projects.map(p => p.id));
            data = data.filter(m => activeProjectIds.has(m.project_id));
          }
        }

        if (isCancelled) return;

        const aggregated: { [date: string]: { red: number; amber: number; green: number } } = {};

        data.forEach((row: any) => {
          const date = row.metric_date;
          const score = parseFloat(row.health_score) || 0;

          if (!aggregated[date]) {
            aggregated[date] = { red: 0, amber: 0, green: 0 };
          }

          if (score >= 80) {
            aggregated[date].green++;
          } else if (score >= 60) {
            aggregated[date].amber++;
          } else {
            aggregated[date].red++;
          }
        });

        const result = Object.entries(aggregated).map(([date, counts]) => ({
          date,
          ...counts,
        }));

        if (!isCancelled) {
          setRagData(result);
        }
      } catch (error) {
        if (!isCancelled) {
          console.error('Error fetching health data:', error);
        }
      } finally {
        if (!isCancelled) {
          setLoading(false);
        }
      }
    }

    fetchHealthData();

    return () => {
      isCancelled = true;
    };
  }, [startDate, endDate, showActiveOnly]);

  useEffect(() => {
    if (!canvasRef.current || ragData.length === 0) return;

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

    const maxCount = Math.max(...ragData.map(d => d.red + d.amber + d.green));
    const barWidth = chartWidth / ragData.length;
    const barSpacing = barWidth * 0.15;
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
        Math.round(maxCount - (maxCount * i) / 4).toString(),
        padding.left - 10,
        y + 4
      );
    }

    ragData.forEach((point, index) => {
      const x = padding.left + index * barWidth + barSpacing / 2;
      const total = point.red + point.amber + point.green;

      let currentY = padding.top + chartHeight;

      if (point.red > 0) {
        const redHeight = (point.red / maxCount) * chartHeight;
        ctx.fillStyle = '#ef4444';
        ctx.fillRect(x, currentY - redHeight, actualBarWidth, redHeight);
        currentY -= redHeight;
      }

      if (point.amber > 0) {
        const amberHeight = (point.amber / maxCount) * chartHeight;
        ctx.fillStyle = '#f59e0b';
        ctx.fillRect(x, currentY - amberHeight, actualBarWidth, amberHeight);
        currentY -= amberHeight;
      }

      if (point.green > 0) {
        const greenHeight = (point.green / maxCount) * chartHeight;
        ctx.fillStyle = '#10b981';
        ctx.fillRect(x, currentY - greenHeight, actualBarWidth, greenHeight);
      }

      ctx.fillStyle = '#9ca3af';
      ctx.font = '10px sans-serif';
      ctx.textAlign = 'center';
      const dateLabel = new Date(point.date).toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric'
      });
      ctx.fillText(dateLabel, x + actualBarWidth / 2, height - 10);
    });

  }, [ragData]);

  return (
    <div
      className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 cursor-pointer hover:shadow-md transition-all duration-300"
      onClick={onClick}
    >
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-lg" style={{ backgroundColor: '#10b98120' }}>
            <Activity className="w-5 h-5" style={{ color: '#10b981' }} />
          </div>
          <div>
            <h3 className="text-lg font-semibold text-[#394253]">
              Health Status (RAG)
            </h3>
            <p className="text-sm text-gray-500">Click to view by project</p>
          </div>
        </div>
      </div>

      <div className="flex items-center gap-4 mb-4">
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 rounded" style={{ backgroundColor: '#10b981' }}></div>
          <span className="text-sm text-gray-500">Green (80+)</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 rounded" style={{ backgroundColor: '#f59e0b' }}></div>
          <span className="text-sm text-gray-500">Amber (60-79)</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 rounded" style={{ backgroundColor: '#ef4444' }}></div>
          <span className="text-sm text-gray-500">Red (&lt;60)</span>
        </div>
      </div>

      {loading ? (
        <div className="flex items-center justify-center" style={{ height: '250px' }}>
          <div className="text-gray-500">Loading...</div>
        </div>
      ) : (
        <div className="relative" style={{ height: '250px' }}>
          <canvas ref={canvasRef} style={{ width: '100%', height: '100%' }} key={`health-${startDate}-${endDate}`} />
        </div>
      )}
    </div>
  );
}
