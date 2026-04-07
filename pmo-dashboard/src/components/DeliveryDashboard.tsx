import { useState, useEffect } from 'react';
import { Activity, Users, TrendingUp, AlertCircle } from 'lucide-react';
import { HealthRAGChart } from './HealthRAGChart';
import { UtilizationBarChart } from './UtilizationBarChart';
import { VelocityLineChart } from './VelocityLineChart';
import { DefectsTrendChart } from './DefectsTrendChart';
import { ProjectMetricsModal } from './ProjectMetricsModal';
import { ProjectHealthDrillDownModal } from './ProjectHealthDrillDownModal';
import { supabase } from '../lib/supabase';

type MetricType = 'health' | 'utilization' | 'velocity' | 'defects';
type DrillDownType = 'health-detail' | null;
type TimeFilter = '3months' | '6months' | '9months' | 'all';

interface KPIData {
  averageHealth: number;
  averageUtilization: number;
  averageVelocity: number;
  totalDefects: number;
}

export function DeliveryDashboard() {
  const [timeFilter, setTimeFilter] = useState<TimeFilter>('3months');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [useCurrentDate, setUseCurrentDate] = useState(true);
  const [showActiveOnly, setShowActiveOnly] = useState(true);
  const [kpiData, setKpiData] = useState<KPIData>({
    averageHealth: 0,
    averageUtilization: 0,
    averageVelocity: 0,
    totalDefects: 0,
  });
  const [selectedMetric, setSelectedMetric] = useState<MetricType | null>(null);
  const [drillDown, setDrillDown] = useState<DrillDownType>(null);
  const [loading, setLoading] = useState(true);

  // Initialize dates on mount
  useEffect(() => {
    const today = new Date();
    const end = today.toISOString().split('T')[0];
    const start = new Date(today);
    start.setMonth(start.getMonth() - 3);
    const startStr = start.toISOString().split('T')[0];
    console.log('Initializing dates:', { start: startStr, end });
    setStartDate(startStr);
    setEndDate(end);
  }, []);

  // Update date range when filter changes
  useEffect(() => {
    if (!endDate) return; // Wait for initial dates to be set

    const today = new Date();
    const end = useCurrentDate ? today.toISOString().split('T')[0] : endDate;

    if (timeFilter === 'all') {
      setStartDate('2024-01-01');
      setEndDate(end);
    } else {
      const monthsBack = timeFilter === '3months' ? 3 : timeFilter === '6months' ? 6 : 9;
      const start = new Date(today);
      start.setMonth(start.getMonth() - monthsBack);
      setStartDate(start.toISOString().split('T')[0]);
      setEndDate(end);
    }
  }, [timeFilter, useCurrentDate]);

  useEffect(() => {
    if (!startDate || !endDate) {
      return;
    }

    let isCancelled = false;

    async function fetchKPIs() {
      setLoading(true);
      try {
        console.log('Fetching KPIs with:', { startDate, endDate, showActiveOnly });

        const { data: metricsData, error } = await supabase
          .from('project_metrics')
          .select('health_score, utilization_percentage, velocity_percentage, defect_count, project_id')
          .gte('metric_date', startDate)
          .lte('metric_date', endDate);

        if (isCancelled) return;

        if (error) {
          console.error('Query error:', error);
          throw error;
        }

        console.log('Metrics data received:', metricsData?.length || 0, 'records');

        let filteredData = metricsData || [];

        // If showActiveOnly is true, filter by active projects
        if (showActiveOnly && filteredData.length > 0) {
          const { data: projects } = await supabase
            .from('projects')
            .select('id')
            .ilike('status', 'active');

          if (isCancelled) return;

          console.log('Active projects:', projects?.length || 0);

          if (projects && projects.length > 0) {
            const activeProjectIds = new Set(projects.map(p => p.id));
            filteredData = filteredData.filter(m => activeProjectIds.has(m.project_id));
            console.log('Filtered data:', filteredData?.length || 0, 'records');
          }
        }

        if (isCancelled) return;

        if (filteredData.length > 0) {
          const totalRecords = filteredData.length;
          const totals = filteredData.reduce(
            (acc, row) => ({
              health: acc.health + (parseFloat(row.health_score) || 0),
              utilization: acc.utilization + (parseFloat(row.utilization_percentage) || 0),
              velocity: acc.velocity + (parseFloat(row.velocity_percentage) || 0),
              defects: acc.defects + (parseInt(row.defect_count) || 0),
            }),
            { health: 0, utilization: 0, velocity: 0, defects: 0 }
          );

          const kpis = {
            averageHealth: Math.round(totals.health / totalRecords),
            averageUtilization: Math.round(totals.utilization / totalRecords),
            averageVelocity: Math.round(totals.velocity / totalRecords),
            totalDefects: totals.defects,
          };

          console.log('Calculated KPIs:', kpis);
          setKpiData(kpis);
        } else {
          console.log('No data to display');
          setKpiData({
            averageHealth: 0,
            averageUtilization: 0,
            averageVelocity: 0,
            totalDefects: 0,
          });
        }
      } catch (error) {
        if (!isCancelled) {
          console.error('Error fetching KPIs:', error);
        }
      } finally {
        if (!isCancelled) {
          setLoading(false);
        }
      }
    }

    fetchKPIs();

    return () => {
      isCancelled = true;
    };
  }, [startDate, endDate, showActiveOnly]);

  const getHealthColor = (score: number) => {
    if (score >= 80) return '#10b981';
    if (score >= 60) return '#f59e0b';
    return '#ef4444';
  };

  return (
    <div className="h-full bg-white relative flex flex-col">
      <div className="sticky top-0 z-20 bg-white border-b border-gray-200 px-3 sm:px-6 lg:px-8 pt-4 sm:pt-6 pb-4 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-2xl font-bold text-[#394253]">
              Delivery Dashboard
            </h2>
            <p className="text-gray-500 mt-1">
              Track key delivery metrics, project health, and performance trends
            </p>
          </div>
          <div className="flex items-center gap-4 flex-wrap">
            <select
              value={timeFilter}
              onChange={(e) => setTimeFilter(e.target.value as TimeFilter)}
              className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white text-gray-900"
            >
              <option value="3months">3 months</option>
              <option value="6months">6 months</option>
              <option value="9months">9 months</option>
              <option value="all">More than a year</option>
            </select>

            <button
              onClick={() => setShowActiveOnly(!showActiveOnly)}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium transition-all whitespace-nowrap ${
                showActiveOnly
                  ? 'bg-blue-600 text-white shadow-sm'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              <span>Active Projects Only</span>
              <div className={`relative w-10 h-5 rounded-full transition-colors flex-shrink-0 ${
                showActiveOnly ? 'bg-white/30' : 'bg-gray-300'
              }`}>
                <div className={`absolute top-0.5 w-4 h-4 rounded-full bg-white shadow-md transition-all duration-200 ease-in-out ${
                  showActiveOnly ? 'left-5' : 'left-0.5'
                }`}></div>
              </div>
            </button>
          </div>
        </div>
      </div>

      <div className="flex-1 px-3 sm:px-6 lg:px-8 pb-20 md:pb-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <div
          className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 cursor-pointer hover:shadow-md transition-all duration-300"
          onClick={() => setDrillDown('health-detail')}
        >
          <div className="flex items-center justify-between mb-4">
            <div
              className="p-3 rounded-lg"
              style={{ backgroundColor: getHealthColor(kpiData.averageHealth) + '20' }}
            >
              <Activity className="w-6 h-6" style={{ color: getHealthColor(kpiData.averageHealth) }} />
            </div>
            <div className="text-right">
              <div
                className="text-3xl font-bold"
                style={{ color: getHealthColor(kpiData.averageHealth) }}
              >
                {loading ? '...' : `${kpiData.averageHealth}%`}
              </div>
            </div>
          </div>
          <h3 className="text-sm font-medium text-gray-700">Average Health</h3>
          <p className="text-xs text-gray-500 mt-1">Click to view by project</p>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="p-3 rounded-lg" style={{ backgroundColor: '#3b82f620' }}>
              <Users className="w-6 h-6" style={{ color: '#3b82f6' }} />
            </div>
            <div className="text-right">
              <div className="text-3xl font-bold" style={{ color: '#3b82f6' }}>
                {loading ? '...' : `${kpiData.averageUtilization}%`}
              </div>
            </div>
          </div>
          <h3 className="text-sm font-medium text-gray-700">Avg Utilization</h3>
          <p className="text-xs text-gray-500 mt-1">Resource utilization rate</p>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="p-3 rounded-lg" style={{ backgroundColor: '#f59e0b20' }}>
              <TrendingUp className="w-6 h-6" style={{ color: '#f59e0b' }} />
            </div>
            <div className="text-right">
              <div className="text-3xl font-bold" style={{ color: '#f59e0b' }}>
                {loading ? '...' : `${kpiData.averageVelocity}%`}
              </div>
            </div>
          </div>
          <h3 className="text-sm font-medium text-gray-700">Avg Velocity</h3>
          <p className="text-xs text-gray-500 mt-1">Sprint delivery percentage</p>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="p-3 rounded-lg" style={{ backgroundColor: '#ef444420' }}>
              <AlertCircle className="w-6 h-6" style={{ color: '#ef4444' }} />
            </div>
            <div className="text-right">
              <div className="text-3xl font-bold" style={{ color: '#ef4444' }}>
                {loading ? '...' : kpiData.totalDefects}
              </div>
            </div>
          </div>
          <h3 className="text-sm font-medium text-gray-700">Total Defects</h3>
          <p className="text-xs text-gray-500 mt-1">Cumulative defect count</p>
        </div>
      </div>

      {loading ? (
        <div className="flex items-center justify-center h-96">
          <div className="text-gray-500 text-lg">Loading metrics data...</div>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <HealthRAGChart
            startDate={startDate}
            endDate={endDate}
            showActiveOnly={showActiveOnly}
            onClick={() => setSelectedMetric('health')}
          />
          <UtilizationBarChart
            startDate={startDate}
            endDate={endDate}
            showActiveOnly={showActiveOnly}
            onClick={() => setSelectedMetric('utilization')}
          />
          <VelocityLineChart
            startDate={startDate}
            endDate={endDate}
            showActiveOnly={showActiveOnly}
            onClick={() => setSelectedMetric('velocity')}
          />
          <DefectsTrendChart
            startDate={startDate}
            endDate={endDate}
            showActiveOnly={showActiveOnly}
            onClick={() => {
              console.log('📊 DeliveryDashboard setting selectedMetric to defects');
              setSelectedMetric('defects');
            }}
          />
        </div>
      )}

      {selectedMetric && (
        <ProjectMetricsModal
          metricType={selectedMetric}
          startDate={startDate}
          endDate={endDate}
          onClose={() => setSelectedMetric(null)}
        />
      )}

      {drillDown === 'health-detail' && (
        <ProjectHealthDrillDownModal onClose={() => setDrillDown(null)} />
      )}
      </div>
    </div>
  );
}
