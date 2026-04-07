import { useEffect, useRef, useState } from 'react';
import { Zap } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { VelocityProjectBreakdown } from './VelocityProjectBreakdown';

interface VelocityLineChartProps {
  startDate: string;
  endDate: string;
  showActiveOnly: boolean;
  onClick: () => void;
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
];

export function VelocityLineChart({ startDate, endDate, showActiveOnly, onClick }: VelocityLineChartProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [projectData, setProjectData] = useState<ProjectVelocity[]>([]);
  const [loading, setLoading] = useState(true);
  const [showBreakdown, setShowBreakdown] = useState(false);

  useEffect(() => {
    if (!startDate || !endDate) return;
    let isCancelled = false;

    async function fetchData() {
      setLoading(true);
      try {
        let projectsQuery = supabase
          .from('projects')
          .select('id, name')
          .limit(5);

        if (showActiveOnly) {
          projectsQuery = projectsQuery.ilike('status', 'active');
        }

        const { data: projects, error: projectsError } = await projectsQuery;

        if (isCancelled) return;

        if (projectsError) {
          console.error('Error fetching projects:', projectsError);
          throw projectsError;
        }

        if (!projects || projects.length === 0) {
          console.log('No projects found');
          if (!isCancelled) setLoading(false);
          return;
        }

        console.log('Found projects:', projects.length);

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

            console.log(`Project ${project.name} metrics:`, metrics?.length || 0);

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

        console.log('Project velocities:', projectVelocities);
        if (!isCancelled) {
          setProjectData(projectVelocities.sort((a, b) => b.averageVelocity - a.averageVelocity));
        }
      } catch (error) {
        if (!isCancelled) {
          console.error('Error fetching velocity data:', error);
        }
      } finally {
        if (!isCancelled) {
          setLoading(false);
        }
      }
    }

    fetchData();
    return () => { isCancelled = true; };
  }, [startDate, endDate, showActiveOnly]);

  const average = projectData.length > 0
    ? Math.round(projectData.reduce((sum, p) => sum + p.averageVelocity, 0) / projectData.length)
    : 0;

  useEffect(() => {
    if (!canvasRef.current || projectData.length === 0) return;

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
    const maxValue = 100;

    ctx.clearRect(0, 0, width, height);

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
      ctx.fillText((maxValue - (maxValue * i) / 4).toString(), padding.left - 10, y + 4);
    }

    const allMonths = Array.from(
      new Set(projectData.flatMap((p) => p.monthlyData.map((d) => d.month)))
    );

    if (allMonths.length === 0) return;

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
          const x = padding.left + (index / Math.max(1, allMonths.length - 1)) * chartWidth;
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
          const x = padding.left + (index / Math.max(1, allMonths.length - 1)) * chartWidth;
          const y = padding.top + chartHeight - (dataPoint.velocity / maxValue) * chartHeight;

          ctx.fillStyle = project.color;
          ctx.beginPath();
          ctx.arc(x, y, 3, 0, 2 * Math.PI);
          ctx.fill();
        }
      });
    });

    allMonths.forEach((month, index) => {
      const x = padding.left + (index / Math.max(1, allMonths.length - 1)) * chartWidth;
      ctx.fillStyle = '#9ca3af';
      ctx.font = '10px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(month, x, height - 10);
    });
  }, [projectData]);

  return (
    <>
      <div
        className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 cursor-pointer hover:shadow-md transition-all duration-300"
        onClick={() => setShowBreakdown(true)}
      >
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg" style={{ backgroundColor: '#f59e0b20' }}>
              <Zap className="w-5 h-5" style={{ color: '#f59e0b' }} />
            </div>
            <div>
              <h3 className="text-lg font-semibold text-[#394253]">
                Velocity (Delivery %)
              </h3>
              <p className="text-sm text-gray-500">Click to view by project</p>
            </div>
          </div>
          <div className="text-right">
            <div className="text-3xl font-bold" style={{ color: '#f59e0b' }}>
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
          <>
            <div className="relative" style={{ height: '250px' }}>
              <canvas
                ref={canvasRef}
                style={{ width: '100%', height: '100%' }}
                key={`velocity-${startDate}-${endDate}`}
              />
            </div>
            {projectData.length > 0 && (
              <div className="flex flex-wrap gap-3 mt-4 justify-center">
                {projectData.map((project) => (
                  <div key={project.projectId} className="flex items-center gap-1.5">
                    <div
                      className="w-2.5 h-2.5 rounded-full"
                      style={{ backgroundColor: project.color }}
                    />
                    <span className="text-xs text-gray-500">{project.projectName}</span>
                  </div>
                ))}
              </div>
            )}
          </>
        )}
      </div>

      {showBreakdown && (
        <VelocityProjectBreakdown
          startDate={startDate}
          endDate={endDate}
          onClose={() => setShowBreakdown(false)}
        />
      )}
    </>
  );
}
