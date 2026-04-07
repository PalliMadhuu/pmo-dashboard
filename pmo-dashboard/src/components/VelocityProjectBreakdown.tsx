import { useEffect, useRef, useState } from 'react';
import { X } from 'lucide-react';
import { supabase } from '../lib/supabase';

interface VelocityProjectBreakdownProps {
  startDate: string;
  endDate: string;
  onClose: () => void;
}

interface ProjectVelocity {
  projectId: string;
  projectName: string;
  averageVelocity: number;
  monthlyData: { month: string; velocity: number }[];
  color: string;
}

const projectColors = [
  '#a78bfa',
  '#34d399',
  '#f87171',
  '#60a5fa',
  '#fbbf24',
  '#fb923c',
  '#c084fc',
  '#38bdf8',
];

export function VelocityProjectBreakdown({ startDate, endDate, onClose }: VelocityProjectBreakdownProps) {
  const comparativeCanvasRef = useRef<HTMLCanvasElement>(null);
  const monthlyCanvasRef = useRef<HTMLCanvasElement>(null);
  const [projectData, setProjectData] = useState<ProjectVelocity[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchData() {
      if (!startDate || !endDate) {
        setLoading(false);
        return;
      }

      setLoading(true);
      try {
        const { data: projects, error: projectsError } = await supabase
          .from('projects')
          .select('id, name');

        if (projectsError) {
          console.error('Error fetching projects:', projectsError);
          throw projectsError;
        }

        if (!projects || projects.length === 0) {
          console.log('No projects found');
          setLoading(false);
          return;
        }

        console.log('Found projects for velocity breakdown:', projects.length);

        const projectVelocities = await Promise.all(
          projects.map(async (project, index) => {
            const { data: metrics, error: metricsError } = await supabase
              .from('project_metrics')
              .select('metric_date, velocity_percentage')
              .eq('project_id', project.id)
              .gte('metric_date', startDate)
              .lte('metric_date', endDate)
              .order('metric_date');

            if (metricsError) {
              console.error('Error fetching metrics for project:', project.name, metricsError);
            }

            const monthlyMap: { [key: string]: number[] } = {};

            metrics?.forEach((metric) => {
              const date = new Date(metric.metric_date);
              const monthKey = date.toLocaleDateString('en-US', { month: 'short' });

              if (!monthlyMap[monthKey]) {
                monthlyMap[monthKey] = [];
              }
              monthlyMap[monthKey].push(parseFloat(metric.velocity_percentage) || 0);
            });

            const monthlyData = Object.entries(monthlyMap).map(([month, values]) => ({
              month,
              velocity: values.reduce((sum, v) => sum + v, 0) / values.length,
            }));

            const averageVelocity = monthlyData.length > 0
              ? Math.round(monthlyData.reduce((sum, d) => sum + d.velocity, 0) / monthlyData.length)
              : 0;

            return {
              projectId: project.id,
              projectName: project.name,
              averageVelocity,
              monthlyData,
              color: projectColors[index % projectColors.length],
            };
          })
        );

        console.log('Project velocities for breakdown:', projectVelocities);
        setProjectData(projectVelocities.sort((a, b) => b.averageVelocity - a.averageVelocity));
      } catch (error) {
        console.error('Error fetching velocity data:', error);
      } finally {
        setLoading(false);
      }
    }

    fetchData();
  }, [startDate, endDate]);

  useEffect(() => {
    if (!comparativeCanvasRef.current || projectData.length === 0) return;

    const canvas = comparativeCanvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = window.devicePixelRatio || 1;
    const rect = canvas.getBoundingClientRect();

    canvas.width = rect.width * dpr;
    canvas.height = rect.height * dpr;
    ctx.scale(dpr, dpr);

    const width = rect.width;
    const height = rect.height;
    const padding = { top: 10, right: 20, bottom: 10, left: 120 };
    const chartWidth = width - padding.left - padding.right;
    const chartHeight = height - padding.top - padding.bottom;
    const barHeight = chartHeight / projectData.length;
    const maxValue = 100;

    ctx.clearRect(0, 0, width, height);

    projectData.forEach((project, index) => {
      const y = padding.top + index * barHeight;
      const barWidth = (project.averageVelocity / maxValue) * chartWidth;

      ctx.fillStyle = project.color;
      ctx.fillRect(padding.left, y + barHeight * 0.2, barWidth, barHeight * 0.6);

      ctx.fillStyle = '#e5e7eb';
      ctx.font = '13px sans-serif';
      ctx.textAlign = 'right';
      ctx.fillText(project.projectName, padding.left - 10, y + barHeight / 2 + 4);
    });

    for (let i = 0; i <= 4; i++) {
      const x = padding.left + (chartWidth * i) / 4;
      ctx.strokeStyle = '#374151';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(x, padding.top);
      ctx.lineTo(x, padding.top + chartHeight);
      ctx.stroke();

      ctx.fillStyle = '#9ca3af';
      ctx.font = '10px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText((i * 25).toString(), x, height - 2);
    }
  }, [projectData]);

  useEffect(() => {
    if (!monthlyCanvasRef.current || projectData.length === 0) return;

    const canvas = monthlyCanvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = window.devicePixelRatio || 1;
    const rect = canvas.getBoundingClientRect();

    canvas.width = rect.width * dpr;
    canvas.height = rect.height * dpr;
    ctx.scale(dpr, dpr);

    const width = rect.width;
    const height = rect.height;
    const padding = { top: 20, right: 20, bottom: 40, left: 40 };
    const chartWidth = width - padding.left - padding.right;
    const chartHeight = height - padding.top - padding.bottom;
    const maxValue = 100;

    ctx.clearRect(0, 0, width, height);

    for (let i = 0; i <= 4; i++) {
      const y = padding.top + (chartHeight * i) / 4;
      ctx.strokeStyle = '#374151';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(padding.left, y);
      ctx.lineTo(padding.left + chartWidth, y);
      ctx.stroke();

      ctx.fillStyle = '#9ca3af';
      ctx.font = '11px sans-serif';
      ctx.textAlign = 'right';
      ctx.fillText((maxValue - (maxValue * i) / 4).toString(), padding.left - 10, y + 4);
    }

    const allMonths = Array.from(
      new Set(projectData.flatMap((p) => p.monthlyData.map((d) => d.month)))
    );

    projectData.forEach((project) => {
      ctx.strokeStyle = project.color;
      ctx.lineWidth = 2;
      ctx.lineJoin = 'round';
      ctx.lineCap = 'round';
      ctx.beginPath();

      let firstPoint = true;
      allMonths.forEach((month, index) => {
        const dataPoint = project.monthlyData.find((d) => d.month === month);
        if (dataPoint) {
          const x = padding.left + (index / (allMonths.length - 1)) * chartWidth;
          const y = padding.top + chartHeight - (dataPoint.velocity / maxValue) * chartHeight;

          if (firstPoint) {
            ctx.moveTo(x, y);
            firstPoint = false;
          } else {
            ctx.lineTo(x, y);
          }
        }
      });

      ctx.stroke();

      allMonths.forEach((month, index) => {
        const dataPoint = project.monthlyData.find((d) => d.month === month);
        if (dataPoint) {
          const x = padding.left + (index / (allMonths.length - 1)) * chartWidth;
          const y = padding.top + chartHeight - (dataPoint.velocity / maxValue) * chartHeight;

          ctx.fillStyle = project.color;
          ctx.beginPath();
          ctx.arc(x, y, 3, 0, 2 * Math.PI);
          ctx.fill();
        }
      });
    });

    allMonths.forEach((month, index) => {
      const x = padding.left + (index / (allMonths.length - 1)) * chartWidth;
      ctx.fillStyle = '#9ca3af';
      ctx.font = '11px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(month, x, height - 20);
    });
  }, [projectData]);

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div
        className="rounded-xl shadow-2xl max-w-5xl w-full max-h-[90vh] overflow-auto"
        style={{ backgroundColor: '#1a1f2e' }}
      >
        <div className="sticky top-0 z-10 flex items-center justify-between p-6 border-b border-gray-700" style={{ backgroundColor: '#1a1f2e' }}>
          <div>
            <h2 className="text-2xl font-bold" style={{ color: '#a78bfa' }}>
              DRILL-DOWN
            </h2>
            <h3 className="text-xl font-semibold text-white mt-1">
              Velocity (Del%) — Project Breakdown
            </h3>
            <p className="text-sm text-gray-400 mt-1">
              {new Date(startDate).toLocaleDateString('en-US', { month: 'short', year: 'numeric' })} - {new Date(endDate).toLocaleDateString('en-US', { month: 'short', year: 'numeric' })} • all {projectData.length} projects
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-lg hover:bg-gray-700 transition-colors"
          >
            <X className="w-6 h-6 text-gray-400" />
          </button>
        </div>

        {loading ? (
          <div className="flex items-center justify-center h-96">
            <div className="text-gray-400">Loading...</div>
          </div>
        ) : (
          <div className="p-6 space-y-8">
            <div>
              <h4 className="text-sm font-semibold text-gray-400 mb-4">Comparative view</h4>
              <div className="relative" style={{ height: '300px' }}>
                <canvas
                  ref={comparativeCanvasRef}
                  style={{ width: '100%', height: '100%' }}
                />
              </div>
            </div>

            <div>
              <h4 className="text-sm font-semibold text-gray-400 mb-4">Monthly trend per project</h4>
              <div className="relative" style={{ height: '300px' }}>
                <canvas
                  ref={monthlyCanvasRef}
                  style={{ width: '100%', height: '100%' }}
                />
              </div>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
              {projectData.map((project) => (
                <div
                  key={project.projectId}
                  className="rounded-lg p-4"
                  style={{ backgroundColor: '#0f1419' }}
                >
                  <div className="flex items-center gap-2 mb-2">
                    <div
                      className="w-3 h-3 rounded-full"
                      style={{ backgroundColor: project.color }}
                    />
                    <span className="text-xs text-gray-400">{project.projectName}</span>
                  </div>
                  <div className="text-3xl font-bold text-white">
                    {project.averageVelocity}%
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
