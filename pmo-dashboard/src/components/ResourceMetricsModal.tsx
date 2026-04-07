import { useEffect, useState } from 'react';
import { X, TrendingUp, Activity, CheckCircle, AlertCircle } from 'lucide-react';
import { supabase } from '../lib/supabase';

interface ProjectMetrics {
  project_id: string;
  project_name: string;
  role: string;
  health_status: string;
  avg_utilization: number;
  sprint_count: number;
  avg_delivery_percentage: number;
  avg_velocity: number;
  total_spillover: number;
}

interface ResourceMetricsModalProps {
  resourceId: string;
  resourceName: string;
  onClose: () => void;
}

export function ResourceMetricsModal({
  resourceId,
  resourceName,
  onClose
}: ResourceMetricsModalProps) {
  const [metrics, setMetrics] = useState<ProjectMetrics[]>([]);
  const [loading, setLoading] = useState(true);
  const [overallMetrics, setOverallMetrics] = useState({
    totalProjects: 0,
    avgUtilization: 0,
    avgDelivery: 0,
    avgVelocity: 0,
  });

  useEffect(() => {
    fetchMetrics();
  }, [resourceId]);

  const fetchMetrics = async () => {
    setLoading(true);
    try {
      const { data: projectHistory, error: historyError } = await supabase
        .from('resource_project_history')
        .select('project_id, role')
        .eq('resource_id', resourceId);

      if (historyError) throw historyError;

      if (!projectHistory || projectHistory.length === 0) {
        setLoading(false);
        return;
      }

      const projectIds = projectHistory.map((p) => p.project_id);

      const { data: projects, error: projectsError } = await supabase
        .from('projects_extended')
        .select('id, name, health_status, avg_utilization')
        .in('id', projectIds);

      if (projectsError) throw projectsError;

      const metricsData = await Promise.all(
        (projects || []).map(async (project) => {
          const { data: sprints } = await supabase
            .from('project_sprints')
            .select('delivery_percentage, velocity, spillover_count')
            .eq('project_id', project.id)
            .eq('status', 'completed');

          const sprintCount = sprints?.length || 0;
          const avgDelivery =
            sprintCount > 0
              ? sprints!.reduce((sum, s) => sum + (Number(s.delivery_percentage) || 0), 0) /
                sprintCount
              : 0;
          const avgVelocity =
            sprintCount > 0
              ? sprints!.reduce((sum, s) => sum + (Number(s.velocity) || 0), 0) / sprintCount
              : 0;
          const totalSpillover = sprints?.reduce(
            (sum, s) => sum + (s.spillover_count || 0),
            0
          ) || 0;

          const resourceRole = projectHistory.find((h) => h.project_id === project.id)?.role || '';

          return {
            project_id: project.id,
            project_name: project.name,
            role: resourceRole,
            health_status: project.health_status,
            avg_utilization: Number(project.avg_utilization) || 0,
            sprint_count: sprintCount,
            avg_delivery_percentage: avgDelivery,
            avg_velocity: avgVelocity,
            total_spillover: totalSpillover,
          };
        })
      );

      setMetrics(metricsData);

      const totalProjects = metricsData.length;
      const avgUtilization =
        totalProjects > 0
          ? metricsData.reduce((sum, m) => sum + m.avg_utilization, 0) / totalProjects
          : 0;
      const avgDelivery =
        totalProjects > 0
          ? metricsData.reduce((sum, m) => sum + m.avg_delivery_percentage, 0) / totalProjects
          : 0;
      const avgVelocity =
        totalProjects > 0
          ? metricsData.reduce((sum, m) => sum + m.avg_velocity, 0) / totalProjects
          : 0;

      setOverallMetrics({
        totalProjects,
        avgUtilization,
        avgDelivery,
        avgVelocity,
      });
    } catch (error) {
      console.error('Error fetching metrics:', error);
    } finally {
      setLoading(false);
    }
  };

  const getHealthBadgeColor = (status: string) => {
    const colors = {
      green: 'bg-green-100 text-green-800',
      amber: 'bg-yellow-100 text-yellow-800',
      red: 'bg-red-100 text-red-800',
    };
    return colors[status as keyof typeof colors] || 'bg-gray-100 text-gray-800';
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-xl max-w-6xl w-full max-h-[90vh] overflow-hidden">
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <div>
            <h2 className="text-xl font-bold text-gray-800">
              Project Metrics - {resourceName}
            </h2>
            <p className="text-sm text-gray-600 mt-1">
              Performance metrics across all projects
            </p>
          </div>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition-colors"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        <div className="p-6 overflow-y-auto max-h-[calc(90vh-80px)]">
          {loading ? (
            <div className="text-center py-8 text-gray-500">
              Loading metrics...
            </div>
          ) : metrics.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              No project metrics available for this resource.
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
                <div className="bg-blue-50 rounded-lg p-4">
                  <div className="flex items-center space-x-2">
                    <Activity className="w-5 h-5 text-blue-600" />
                    <span className="text-sm font-medium text-gray-600">Total Projects</span>
                  </div>
                  <p className="text-2xl font-bold text-gray-900 mt-2">
                    {overallMetrics.totalProjects}
                  </p>
                </div>

                <div className="bg-green-50 rounded-lg p-4">
                  <div className="flex items-center space-x-2">
                    <TrendingUp className="w-5 h-5 text-green-600" />
                    <span className="text-sm font-medium text-gray-600">Avg Utilization</span>
                  </div>
                  <p className="text-2xl font-bold text-gray-900 mt-2">
                    {overallMetrics.avgUtilization.toFixed(1)}%
                  </p>
                </div>

                <div className="bg-purple-50 rounded-lg p-4">
                  <div className="flex items-center space-x-2">
                    <CheckCircle className="w-5 h-5 text-purple-600" />
                    <span className="text-sm font-medium text-gray-600">Avg Delivery</span>
                  </div>
                  <p className="text-2xl font-bold text-gray-900 mt-2">
                    {overallMetrics.avgDelivery.toFixed(1)}%
                  </p>
                </div>

                <div className="bg-orange-50 rounded-lg p-4">
                  <div className="flex items-center space-x-2">
                    <AlertCircle className="w-5 h-5 text-orange-600" />
                    <span className="text-sm font-medium text-gray-600">Avg Velocity</span>
                  </div>
                  <p className="text-2xl font-bold text-gray-900 mt-2">
                    {overallMetrics.avgVelocity.toFixed(1)}
                  </p>
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Project Name
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Role
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Health
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Sprints
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Avg Utilization
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Avg Delivery
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Avg Velocity
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Total Spillover
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {metrics.map((metric) => (
                      <tr key={metric.project_id} className="hover:bg-gray-50">
                        <td className="px-6 py-4 text-sm font-medium text-gray-900">
                          {metric.project_name}
                        </td>
                        <td className="px-6 py-4 text-sm text-gray-900 capitalize">
                          {metric.role}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span
                            className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium capitalize ${getHealthBadgeColor(
                              metric.health_status
                            )}`}
                          >
                            {metric.health_status}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          {metric.sprint_count}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          {metric.avg_utilization.toFixed(1)}%
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          {metric.avg_delivery_percentage.toFixed(1)}%
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          {metric.avg_velocity.toFixed(1)}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          {metric.total_spillover}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </div>

        <div className="flex justify-end p-6 border-t border-gray-200">
          <button
            onClick={onClose}
            className="px-6 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
