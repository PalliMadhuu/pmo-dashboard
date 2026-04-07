import { X, TrendingUp, Activity, Zap, Bug } from 'lucide-react';
import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';

type MetricType = 'health' | 'utilization' | 'velocity' | 'defects';

interface ProjectMetricsModalProps {
  metricType: MetricType;
  startDate: string;
  endDate: string;
  onClose: () => void;
}

interface ProjectMetric {
  project_id: string;
  project_name: string;
  average_value: number;
  total_defects?: number;
  total_story_points?: number;
}

const metricConfig = {
  health: {
    title: 'Health Score',
    icon: Activity,
    color: '#10b981',
    unit: '',
    field: 'health_score',
  },
  utilization: {
    title: 'Utilization',
    icon: TrendingUp,
    color: '#3b82f6',
    unit: '%',
    field: 'utilization_percentage',
  },
  velocity: {
    title: 'Velocity (Delivery %)',
    icon: Zap,
    color: '#f59e0b',
    unit: '%',
    field: 'velocity_percentage',
  },
  defects: {
    title: 'Defects',
    icon: Bug,
    color: '#ef4444',
    unit: '',
    field: 'defect_count',
  },
};

export function ProjectMetricsModal({
  metricType,
  startDate,
  endDate,
  onClose,
}: ProjectMetricsModalProps) {
  const [projectMetrics, setProjectMetrics] = useState<ProjectMetric[]>([]);
  const [loading, setLoading] = useState(true);

  const config = metricConfig[metricType];
  const Icon = config.icon;

  useEffect(() => {
    async function fetchProjectMetrics() {
      setLoading(true);
      try {
        if (metricType === 'defects') {
          const { data: defectsData, error } = await supabase
            .from('defects')
            .select(`
              project_id,
              projects!inner(name),
              story_points
            `)
            .gte('found_on', startDate)
            .lte('found_on', endDate);

          if (error) throw error;

          const aggregated: { [key: string]: { name: string; defectCount: number; totalStoryPoints: number } } = {};

          console.log('Raw defects data sample:', defectsData?.slice(0, 3));

          defectsData?.forEach((row: any) => {
            const projectId = row.project_id;
            const projectName = row.projects.name;
            const storyPoints = Number(row.story_points) || 0;

            if (!aggregated[projectId]) {
              aggregated[projectId] = { name: projectName, defectCount: 0, totalStoryPoints: 0 };
            }
            aggregated[projectId].defectCount++;
            aggregated[projectId].totalStoryPoints += storyPoints;
          });

          console.log('Aggregated defects with story points:', Object.values(aggregated).slice(0, 3));

          const result = Object.entries(aggregated).map(([id, data]) => ({
            project_id: id,
            project_name: data.name,
            average_value: data.defectCount,
            total_defects: data.defectCount,
            total_story_points: data.totalStoryPoints,
          }));

          result.sort((a, b) => b.average_value - a.average_value);
          setProjectMetrics(result);
        } else {
          const { data, error } = await supabase
            .from('project_metrics')
            .select(`
              project_id,
              projects!inner(name),
              ${config.field}
            `)
            .gte('metric_date', startDate)
            .lte('metric_date', endDate);

          if (error) throw error;

          const aggregated: { [key: string]: { name: string; values: number[] } } = {};

          data?.forEach((row: any) => {
            const projectId = row.project_id;
            const projectName = row.projects.name;
            const value = parseFloat(row[config.field]) || 0;

            if (!aggregated[projectId]) {
              aggregated[projectId] = { name: projectName, values: [] };
            }
            aggregated[projectId].values.push(value);
          });

          const result = Object.entries(aggregated).map(([id, data]) => ({
            project_id: id,
            project_name: data.name,
            average_value: data.values.reduce((sum, v) => sum + v, 0) / data.values.length,
          }));

          result.sort((a, b) => b.average_value - a.average_value);
          setProjectMetrics(result);
        }
      } catch (error) {
        console.error('Error fetching project metrics:', error);
      } finally {
        setLoading(false);
      }
    }

    fetchProjectMetrics();
  }, [metricType, startDate, endDate, config.field]);

  const maxValue = projectMetrics.length > 0
    ? Math.max(...projectMetrics.map(p => p.average_value))
    : 100;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-xl max-w-4xl w-full max-h-[90vh] overflow-hidden flex flex-col">
        <div className="flex items-center justify-between p-6 border-b">
          <div className="flex items-center gap-3">
            <div
              className="p-2 rounded-lg"
              style={{ backgroundColor: config.color + '20' }}
            >
              <Icon className="w-6 h-6" style={{ color: config.color }} />
            </div>
            <div>
              <h2 className="text-2xl font-bold" style={{ color: '#394253' }}>
                {config.title} by Project
              </h2>
              <p className="text-sm text-gray-500">
                {new Date(startDate).toLocaleDateString()} - {new Date(endDate).toLocaleDateString()}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <X className="w-6 h-6 text-gray-600" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6">
          {loading ? (
            <div className="flex items-center justify-center h-64">
              <div className="text-gray-500">Loading project metrics...</div>
            </div>
          ) : projectMetrics.length === 0 ? (
            <div className="flex items-center justify-center h-64">
              <div className="text-gray-500">No metrics data available for this date range</div>
            </div>
          ) : metricType === 'defects' ? (
            <div className="space-y-6">
              <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
                <table className="w-full">
                  <thead className="bg-gray-50 border-b border-gray-200">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Rank
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Project
                      </th>
                      <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Defects
                      </th>
                      <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Story Points
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Progress
                      </th>
                      <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Status
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {projectMetrics.map((project, index) => {
                      const progressPercent = (project.average_value / maxValue) * 100;
                      const status = project.average_value > maxValue * 0.7 ? 'Critical' :
                                    project.average_value > maxValue * 0.4 ? 'Warning' : 'Good';
                      const statusColor = status === 'Critical' ? 'bg-red-100 text-red-800' :
                                         status === 'Warning' ? 'bg-orange-100 text-orange-800' :
                                         'bg-green-100 text-green-800';

                      return (
                        <tr key={project.project_id} className="hover:bg-gray-50 transition-colors">
                          <td className="px-6 py-4 whitespace-nowrap text-sm font-semibold text-gray-900">
                            #{index + 1}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                            {project.project_name}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-center">
                            <span className="text-xl font-bold" style={{ color: config.color }}>
                              {project.total_defects || 0}
                            </span>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-center">
                            <span className="text-xl font-bold text-amber-600">
                              {project.total_story_points || 0}
                            </span>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="w-full bg-gray-200 rounded-full h-2 overflow-hidden">
                              <div
                                className="h-full rounded-full transition-all duration-500"
                                style={{
                                  width: `${progressPercent}%`,
                                  backgroundColor: config.color,
                                }}
                              />
                            </div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-center">
                            <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${statusColor}`}>
                              {status}
                            </span>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              {projectMetrics.map((project) => (
                <div
                  key={project.project_id}
                  className="bg-gray-50 rounded-lg p-4 hover:bg-gray-100 transition-colors"
                >
                  <div className="flex items-center justify-between mb-2">
                    <h3 className="font-semibold text-gray-800">{project.project_name}</h3>
                    <div className="text-xl font-bold" style={{ color: config.color }}>
                      {Math.round(project.average_value)}{config.unit}
                    </div>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-3 overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-500"
                      style={{
                        width: `${(project.average_value / maxValue) * 100}%`,
                        backgroundColor: config.color,
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
