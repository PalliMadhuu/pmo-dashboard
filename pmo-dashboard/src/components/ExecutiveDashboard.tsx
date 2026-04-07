import { useState, useEffect } from 'react';
import { DateRangeFilter } from './DateRangeFilter';
import { KPITiles } from './KPITiles';
import { HealthLineChart } from './HealthLineChart';
import { UtilizationLineChart } from './UtilizationLineChart';
import { VelocityBarChart } from './VelocityBarChart';
import { DefectsBarChart } from './DefectsBarChart';
import { MetricDrillDownModal } from './MetricDrillDownModal';
import { supabase } from '../lib/supabase';

interface MetricData {
  date: string;
  value: number;
}

interface ProjectMetric {
  project_name: string;
  value: number;
  status: 'Healthy' | 'At Risk' | 'Critical';
}

type MetricType = 'health' | 'utilization' | 'velocity' | 'defects';

export function ExecutiveDashboard() {
  const [startDate, setStartDate] = useState('2024-01-01');
  const [endDate, setEndDate] = useState('2025-06-30');
  const [loading, setLoading] = useState(true);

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

  useEffect(() => {
    fetchData();
  }, [startDate, endDate]);

  async function fetchData() {
    setLoading(true);
    try {
      const { data: metrics, error } = await supabase
        .from('project_metrics')
        .select('*')
        .gte('metric_date', startDate)
        .lte('metric_date', endDate)
        .order('metric_date');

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
        utilizationByDate[date].push(parseFloat(m.utilization) || 0);
        velocityByDate[date].push(parseFloat(m.velocity) || 0);
        defectsByDate[date] += parseInt(m.defects) || 0;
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
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  }

  async function handleChartClick(metric: MetricType) {
    try {
      const { data: projects } = await supabase.from('projects').select('id, name');

      if (!projects) return;

      const { data: metrics } = await supabase
        .from('project_metrics')
        .select('*')
        .gte('metric_date', startDate)
        .lte('metric_date', endDate);

      if (!metrics) return;

      const projectMetrics: ProjectMetric[] = projects.map((project) => {
        const projectData = metrics.filter((m: any) => m.project_id === project.id);

        let value = 0;
        if (metric === 'health') {
          const values = projectData.map((m: any) => parseFloat(m.health_score) || 0);
          value = Math.round(values.reduce((a, b) => a + b, 0) / values.length);
        } else if (metric === 'utilization') {
          const values = projectData.map((m: any) => parseFloat(m.utilization) || 0);
          value = Math.round(values.reduce((a, b) => a + b, 0) / values.length);
        } else if (metric === 'velocity') {
          const values = projectData.map((m: any) => parseFloat(m.velocity) || 0);
          value = Math.round(values.reduce((a, b) => a + b, 0) / values.length);
        } else if (metric === 'defects') {
          value = projectData.reduce((a, m: any) => a + (parseInt(m.defects) || 0), 0);
        }

        let status: 'Healthy' | 'At Risk' | 'Critical' = 'Healthy';
        if (metric === 'defects') {
          status = value > 20 ? 'Critical' : value > 10 ? 'At Risk' : 'Healthy';
        } else {
          status = value >= 80 ? 'Healthy' : value >= 60 ? 'At Risk' : 'Critical';
        }

        return {
          project_name: project.name,
          value,
          status,
        };
      });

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

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-white text-xl">Loading dashboard...</div>
      </div>
    );
  }

  return (
    <div className="p-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-white mb-2">Executive Dashboard</h1>
        <p className="text-gray-400">Comprehensive metrics across all projects</p>
      </div>

      <DateRangeFilter
        startDate={startDate}
        endDate={endDate}
        onStartDateChange={setStartDate}
        onEndDateChange={setEndDate}
      />

      <KPITiles data={kpiData} />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <HealthLineChart data={healthData} onClick={() => handleChartClick('health')} />
        <UtilizationLineChart data={utilizationData} onClick={() => handleChartClick('utilization')} />
        <VelocityBarChart data={velocityData} onClick={() => handleChartClick('velocity')} />
        <DefectsBarChart data={defectsData} onClick={() => handleChartClick('defects')} />
      </div>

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
