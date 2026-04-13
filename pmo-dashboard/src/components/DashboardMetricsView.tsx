import { useState, useEffect } from 'react';
import { Users, Briefcase, FolderKanban } from 'lucide-react';
import { MetricCard } from './MetricCard';
import { KPITiles } from './KPITiles';
import { HealthLineChart } from './HealthLineChart';
import { UtilizationLineChart } from './UtilizationLineChart';
import { VelocityLineChart } from './VelocityLineChart';
import { DefectsBarChart } from './DefectsBarChart';
import { MetricDrillDownModal } from './MetricDrillDownModal';
import { ResourcesAnalyticsView } from './ResourcesAnalyticsView';
import { supabase } from '../lib/supabase';

interface MetricData {
  date: string;
  value: number;
}

interface ProjectMetric {
  project_name: string;
  value: number;
  status: 'Healthy' | 'At Risk' | 'Critical';
  story_points?: number;
}

type MetricType = 'health' | 'utilization' | 'velocity' | 'defects';

interface DashboardMetricsViewProps {
  onClientClick: (clientId: string) => void;
  onResourceClick: (resourceId: string) => void;
  onProjectClick: (projectId: string) => void;
}

type TimeFilter = '3months' | '6months' | '9months' | 'all';

export function DashboardMetricsView({ onClientClick, onResourceClick, onProjectClick }: DashboardMetricsViewProps) {
  const today = new Date();

  const [timeFilter, setTimeFilter] = useState<TimeFilter>('3months');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState(today.toISOString().split('T')[0]);
  const [useCurrentDate, setUseCurrentDate] = useState(true);
  const [showActiveOnly, setShowActiveOnly] = useState(true);
  const [activeTab, setActiveTab] = useState<'delivery' | 'resources'>('delivery');
  const [loading, setLoading] = useState(false);

  const [healthData, setHealthData] = useState<MetricData[]>([]);
  const [utilizationData, setUtilizationData] = useState<MetricData[]>([]);
  const [velocityData, setVelocityData] = useState<MetricData[]>([]);
  const [defectsData, setDefectsData] = useState<MetricData[]>([]);

  const [kpiData, setKpiData] = useState({
    health: { current: 0, change: 0 },
    utilization: { current: 0, change: 0 },
    velocity: { current: 0, change: 0 },
    defects: { current: 0, change: 0 },
  });

  const [modalOpen, setModalOpen] = useState(false);
  const [modalMetric, setModalMetric] = useState<MetricType>('health');
  const [modalData, setModalData] = useState<ProjectMetric[]>([]);

  const [resourceCounts, setResourceCounts] = useState({
    total: 0,
    onboarded: 0,
    reserves: 0,
    resourcePool: 0,
  });

  const [clientCount, setClientCount] = useState(0);
  const [projectCount, setProjectCount] = useState(0);

  useEffect(() => {
    updateDateRange();
  }, [timeFilter, useCurrentDate]);

  useEffect(() => {
    if (startDate && endDate) {
      fetchData();
    }
  }, [startDate, endDate, showActiveOnly]);

  const updateDateRange = () => {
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
  };

  async function fetchData() {
    setLoading(true);
    try {
      const { data: metricsData, error } = await supabase
        .from('project_metrics')
        .select('*')
        .gte('metric_date', startDate)
        .lte('metric_date', endDate)
        .order('metric_date');

      if (error) throw error;

      let metrics = metricsData;

      // If showActiveOnly is true, filter by active projects
      if (showActiveOnly && metricsData && metricsData.length > 0) {
        const { data: projects } = await supabase
          .from('projects')
          .select('id')
          .ilike('status', 'active');

        if (projects) {
          const activeProjectIds = new Set(projects.map(p => p.id));
          metrics = metricsData.filter(m => activeProjectIds.has(m.project_id));
        }
      }

      if (error) throw error;

      if (!metrics || metrics.length === 0) {
        setLoading(false);
        return;
      }

      const healthByDate: { [date: string]: number[] } = {};
      const utilizationByDate: { [date: string]: number[] } = {};
      const velocityByDate: { [date: string]: number[] } = {};
      const defectsByDate: { [date: string]: number } = {};

      metrics.forEach((m: any) => {
        const date = m.metric_date;

        if (!healthByDate[date]) healthByDate[date] = [];
        if (!utilizationByDate[date]) utilizationByDate[date] = [];
        if (!velocityByDate[date]) velocityByDate[date] = [];
        if (!defectsByDate[date]) defectsByDate[date] = 0;

        healthByDate[date].push(parseFloat(m.health_score) || 0);
        utilizationByDate[date].push(parseFloat(m.utilization_percentage) || 0);
        velocityByDate[date].push(parseFloat(m.velocity_percentage) || 0);
        defectsByDate[date] += parseInt(m.defect_count) || 0;
      });

      const healthTimeSeries = Object.entries(healthByDate).map(([date, values]) => ({
        date,
        value: Math.round(values.reduce((a, b) => a + b, 0) / values.length),
      }));

      const utilizationTimeSeries = Object.entries(utilizationByDate).map(([date, values]) => ({
        date,
        value: Math.round(values.reduce((a, b) => a + b, 0) / values.length),
      }));

      const velocityTimeSeries = Object.entries(velocityByDate).map(([date, values]) => ({
        date,
        value: Math.round(values.reduce((a, b) => a + b, 0) / values.length),
      }));

      const defectsTimeSeries = Object.entries(defectsByDate).map(([date, value]) => ({
        date,
        value,
      }));

      setHealthData(healthTimeSeries);
      setUtilizationData(utilizationTimeSeries);
      setVelocityData(velocityTimeSeries);
      setDefectsData(defectsTimeSeries);

      const healthCurrent = Math.round(
        healthTimeSeries.reduce((a, b) => a + b.value, 0) / healthTimeSeries.length
      );
      const utilizationCurrent = Math.round(
        utilizationTimeSeries.reduce((a, b) => a + b.value, 0) / utilizationTimeSeries.length
      );
      const velocityCurrent = Math.round(
        velocityTimeSeries.reduce((a, b) => a + b.value, 0) / velocityTimeSeries.length
      );
      const defectsCurrent = defectsTimeSeries.reduce((a, b) => a + b.value, 0);

      const healthStart = healthTimeSeries.length > 0 ? healthTimeSeries[0].value : 0;
      const utilizationStart = utilizationTimeSeries.length > 0 ? utilizationTimeSeries[0].value : 0;
      const velocityStart = velocityTimeSeries.length > 0 ? velocityTimeSeries[0].value : 0;
      const defectsStart = defectsTimeSeries.length > 0 ? defectsTimeSeries[0].value : 0;

      const healthChange = healthStart !== 0 ? ((healthCurrent - healthStart) / healthStart) * 100 : 0;
      const utilizationChange =
        utilizationStart !== 0 ? ((utilizationCurrent - utilizationStart) / utilizationStart) * 100 : 0;
      const velocityChange = velocityStart !== 0 ? ((velocityCurrent - velocityStart) / velocityStart) * 100 : 0;
      const defectsChange = defectsStart !== 0 ? ((defectsCurrent - defectsStart) / defectsStart) * 100 : 0;

      setKpiData({
        health: { current: healthCurrent, change: healthChange },
        utilization: { current: utilizationCurrent, change: utilizationChange },
        velocity: { current: velocityCurrent, change: velocityChange },
        defects: { current: defectsCurrent, change: defectsChange },
      });

      // Fetch summary from backend API
      try {
        const response = await fetch('http://localhost:8001/api/v1/dashboard/summary');
        if (response.ok) {
          const summaryData = await response.json();
          setClientCount(summaryData.total_clients || 24);
          setProjectCount(summaryData.total_projects || 42);
          setResourceCounts({
            total: summaryData.total_resources || 0,
            onboarded: summaryData.resource_breakdown?.onboarded || 0,
            reserves: summaryData.resource_breakdown?.reserves || 0,
            resourcePool: summaryData.resource_breakdown?.resource_pool || 0,
          });
        }
      } catch (apiError) {
        console.error('Error fetching dashboard summary:', apiError);
      }
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  }

  async function handleChartClick(metric: MetricType) {
    try {
      const { data: projects } = await supabase.from('projects').select('id, name');

      if (!projects) {
        console.error('No projects found');
        return;
      }

      const { data: metrics } = await supabase
        .from('project_metrics')
        .select('*')
        .gte('metric_date', startDate)
        .lte('metric_date', endDate);

      if (!metrics) {
        console.error('No metrics found');
        return;
      }

      let defectsWithStoryPoints: any[] = [];
      if (metric === 'defects') {
        const { data: defectsData } = await supabase
          .from('defects')
          .select('project_id, story_points');
        defectsWithStoryPoints = defectsData || [];
      }

      console.log('Projects:', projects.length);
      console.log('Metrics:', metrics.length);
      console.log('Metric type:', metric);

      const projectMetrics: ProjectMetric[] = projects.map((project) => {
        const projectData = metrics.filter((m: any) => m.project_id === project.id);

        let value = 0;
        let storyPoints = 0;

        if (metric === 'health') {
          const values = projectData.map((m: any) => parseFloat(m.health_score) || 0);
          value = values.length > 0 ? Math.round(values.reduce((a, b) => a + b, 0) / values.length) : 0;
        } else if (metric === 'utilization') {
          const values = projectData.map((m: any) => parseFloat(m.utilization_percentage) || 0);
          value = values.length > 0 ? Math.round(values.reduce((a, b) => a + b, 0) / values.length) : 0;
        } else if (metric === 'velocity') {
          const values = projectData.map((m: any) => parseFloat(m.velocity_percentage) || 0);
          value = values.length > 0 ? Math.round(values.reduce((a, b) => a + b, 0) / values.length) : 0;
        } else if (metric === 'defects') {
          value = projectData.reduce((a, m: any) => a + (parseInt(m.defect_count) || 0), 0);
          storyPoints = defectsWithStoryPoints
            .filter((d: any) => d.project_id === project.id)
            .reduce((a, d: any) => a + (d.story_points || 0), 0);
        }

        let status: 'Healthy' | 'At Risk' | 'Critical' = 'Healthy';
        if (metric === 'defects') {
          status = value > 20 ? 'Critical' : value > 10 ? 'At Risk' : 'Healthy';
        } else {
          status = value >= 80 ? 'Healthy' : value >= 60 ? 'At Risk' : 'Critical';
        }

        return {
          project_name: project.name,
          value: isNaN(value) ? 0 : value,
          status,
          ...(metric === 'defects' && { story_points: storyPoints }),
        };
      }).filter(pm => pm.value !== undefined && !isNaN(pm.value));

      console.log('Project metrics calculated:', projectMetrics.length);
      console.log('Sample project metric:', projectMetrics[0]);

      setModalData(projectMetrics);
      setModalMetric(metric);
      setModalOpen(true);
    } catch (error) {
      console.error('Error loading drill-down data:', error);
    }
  }

  const metricConfig = {
    health: { title: 'Health Score', color: '#10b981', unit: '' },
    utilization: { title: 'Utilization', color: '#3b82f6', unit: '%' },
    velocity: { title: 'Velocity', color: '#f59e0b', unit: '%' },
    defects: { title: 'Defects', color: '#ef4444', unit: '' },
  };

  const hasDateRange = startDate && endDate;

  return (
    <div>
      <div className="sticky top-0 z-20 bg-white mb-6 -mx-3 sm:-mx-6 lg:-mx-8 -mt-4 sm:-mt-6 px-3 sm:px-6 lg:px-8 pt-4 sm:pt-6 pb-4 border-b border-gray-100 shadow-sm flex items-center justify-between">
        <div className="flex items-center gap-4">
          <select
            value={timeFilter}
            onChange={(e) => setTimeFilter(e.target.value as TimeFilter)}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
          >
            <option value="3months">3 months</option>
            <option value="6months">6 months</option>
            <option value="9months">9 months</option>
            <option value="all">More than a year</option>
          </select>

          <button
            onClick={() => setUseCurrentDate(!useCurrentDate)}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all whitespace-nowrap ${
              useCurrentDate
                ? 'bg-blue-600 text-white'
                : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
            }`}
          >
            <span>As of Today</span>
            <div className={`relative w-10 h-5 rounded-full transition-colors flex-shrink-0 ${
              useCurrentDate ? 'bg-white/30' : 'bg-black/20'
            }`}>
              <div className={`absolute top-0.5 w-4 h-4 rounded-full bg-white shadow-md transition-all duration-200 ease-in-out ${
                useCurrentDate ? 'left-5' : 'left-0.5'
              }`}></div>
            </div>
          </button>

          <button
            onClick={() => setShowActiveOnly(!showActiveOnly)}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all whitespace-nowrap ${
              showActiveOnly
                ? 'bg-blue-600 text-white'
                : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
            }`}
          >
            <span>Active Projects Only</span>
            <div className={`relative w-10 h-5 rounded-full transition-colors flex-shrink-0 ${
              showActiveOnly ? 'bg-white/30' : 'bg-black/20'
            }`}>
              <div className={`absolute top-0.5 w-4 h-4 rounded-full bg-white shadow-md transition-all duration-200 ease-in-out ${
                showActiveOnly ? 'left-5' : 'left-0.5'
              }`}></div>
            </div>
          </button>
        </div>
      </div>

      {hasDateRange && (
        <>
          <section className="mb-8 mt-8">
            <h2 className="text-2xl font-bold mb-6" style={{ color: '#394253' }}>
              Summary Metrics
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              <MetricCard
                title="Clients"
                count={clientCount}
                icon={Users}
                onClick={() => {}}
              />
              <MetricCard
                title="Resources"
                count={resourceCounts.total}
                icon={Briefcase}
                onClick={() => {}}
                onboardedCount={resourceCounts.onboarded}
                reservesCount={resourceCounts.reserves}
                resourcePoolCount={resourceCounts.resourcePool}
              />
              <MetricCard
                title="Projects"
                count={projectCount}
                icon={FolderKanban}
                onClick={() => {}}
              />
            </div>
          </section>

          <div className="mb-6 flex gap-4 border-b" style={{ borderColor: '#2a3342' }}>
            <button
              onClick={() => setActiveTab('delivery')}
              className="px-6 py-3 font-semibold transition-all relative"
              style={{
                color: activeTab === 'delivery' ? '#3b82f6' : '#9ca3af',
              }}
            >
              Delivery
              {activeTab === 'delivery' && (
                <div
                  className="absolute bottom-0 left-0 right-0 h-0.5"
                  style={{ backgroundColor: '#3b82f6' }}
                />
              )}
            </button>
            <button
              onClick={() => setActiveTab('resources')}
              className="px-6 py-3 font-semibold transition-all relative"
              style={{
                color: activeTab === 'resources' ? '#3b82f6' : '#9ca3af',
              }}
            >
              Resources
              {activeTab === 'resources' && (
                <div
                  className="absolute bottom-0 left-0 right-0 h-0.5"
                  style={{ backgroundColor: '#3b82f6' }}
                />
              )}
            </button>
          </div>

          {loading ? (
            <div className="flex items-center justify-center h-64">
              <div className="text-gray-500 text-lg">Loading dashboard...</div>
            </div>
          ) : (
            <>
              {activeTab === 'delivery' && (
                <>
                  <KPITiles data={kpiData} />
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    <HealthLineChart data={healthData} onClick={() => handleChartClick('health')} />
                    <UtilizationLineChart data={utilizationData} onClick={() => handleChartClick('utilization')} />
                    <VelocityLineChart startDate={startDate} endDate={endDate} showActiveOnly={showActiveOnly} onClick={() => handleChartClick('velocity')} />
                    <DefectsBarChart data={defectsData} onClick={() => handleChartClick('defects')} />
                  </div>
                </>
              )}

              {activeTab === 'resources' && (
                <ResourcesAnalyticsView startDate={startDate} endDate={endDate} />
              )}
            </>
          )}
        </>
      )}

      <MetricDrillDownModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        metricTitle={metricConfig[modalMetric].title}
        metricColor={metricConfig[modalMetric].color}
        projectMetrics={modalData}
        unit={metricConfig[modalMetric].unit}
      />
    </div>
  );
}
