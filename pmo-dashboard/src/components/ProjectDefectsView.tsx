import { useState, useEffect, useMemo } from 'react';
import { supabase } from '../lib/supabase';
import { ArrowLeft, Bug, CheckCircle, Clock, AlertTriangle, XCircle, TrendingUp, BarChart3, Activity, Gauge } from 'lucide-react';

interface Project {
  id: string;
  name: string;
  clients: { name: string } | null;
}

interface Defect {
  id: string;
  defect_id: string;
  defect_title: string;
  sprint: string;
  found_by: string;
  assigned_to: string;
  severity: string;
  found_on: string;
  status: string;
  action_required: string;
  fixed_on: string | null;
  story_points: number;
}

interface ProjectDefectsViewProps {
  project: Project;
  onBack: () => void;
}

type TimeFilter = '3months' | '6months' | '9months' | 'all';

export default function ProjectDefectsView({ project, onBack }: ProjectDefectsViewProps) {
  const [defects, setDefects] = useState<Defect[]>([]);
  const [loading, setLoading] = useState(true);
  const [timeFilter, setTimeFilter] = useState<TimeFilter>('6months');

  useEffect(() => {
    fetchDefects();
  }, [project.id]);

  const fetchDefects = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('defects')
        .select('*')
        .eq('project_id', project.id)
        .order('found_on', { ascending: false });

      if (error) throw error;
      setDefects(data || []);
    } catch (error) {
      console.error('Error fetching defects:', error);
    } finally {
      setLoading(false);
    }
  };

  const getFilteredDefects = useMemo(() => {
    if (timeFilter === 'all') {
      return defects;
    }

    const now = new Date();
    const monthsBack = timeFilter === '3months' ? 3 : timeFilter === '6months' ? 6 : 9;
    const filterDate = new Date(now.setMonth(now.getMonth() - monthsBack));

    return defects.filter(defect => {
      const defectDate = new Date(defect.found_on);
      return defectDate >= filterDate;
    });
  }, [defects, timeFilter]);

  const stats = useMemo(() => {
    const filtered = getFilteredDefects;
    return {
      total: filtered.length,
      totalStoryPoints: filtered.reduce((sum, d) => sum + (d.story_points || 0), 0),
      fixed: filtered.filter(d => d.status === 'Fixed' || d.status === 'Closed').length,
      open: filtered.filter(d => d.status === 'Open').length,
      inProgress: filtered.filter(d => d.status === 'In Progress').length,
      critical: filtered.filter(d => d.severity === 'Critical').length,
      major: filtered.filter(d => d.severity === 'Major').length,
      minor: filtered.filter(d => d.severity === 'Minor').length,
      low: filtered.filter(d => d.severity === 'Low').length,
    };
  }, [getFilteredDefects]);

  const severityDistribution = useMemo(() => {
    return [
      { name: 'Critical', count: stats.critical, color: 'bg-red-500' },
      { name: 'Major', count: stats.major, color: 'bg-orange-500' },
      { name: 'Minor', count: stats.minor, color: 'bg-yellow-500' },
      { name: 'Low', count: stats.low, color: 'bg-blue-500' },
    ];
  }, [stats]);

  const statusDistribution = useMemo(() => {
    return [
      { name: 'Fixed/Closed', count: stats.fixed, color: 'bg-green-500', icon: CheckCircle },
      { name: 'In Progress', count: stats.inProgress, color: 'bg-blue-500', icon: Clock },
      { name: 'Open', count: stats.open, color: 'bg-red-500', icon: XCircle },
    ];
  }, [stats]);

  const defectTrend = useMemo(() => {
    const monthlyData: Record<string, { found: number; fixed: number }> = {};

    getFilteredDefects.forEach(defect => {
      const month = new Date(defect.found_on).toLocaleDateString('en-US', { year: 'numeric', month: 'short' });
      if (!monthlyData[month]) {
        monthlyData[month] = { found: 0, fixed: 0 };
      }
      monthlyData[month].found++;
      if (defect.fixed_on) {
        const fixedMonth = new Date(defect.fixed_on).toLocaleDateString('en-US', { year: 'numeric', month: 'short' });
        if (!monthlyData[fixedMonth]) {
          monthlyData[fixedMonth] = { found: 0, fixed: 0 };
        }
        monthlyData[fixedMonth].fixed++;
      }
    });

    return Object.entries(monthlyData)
      .map(([month, data]) => ({ month, ...data }))
      .sort((a, b) => new Date(a.month).getTime() - new Date(b.month).getTime());
  }, [getFilteredDefects]);

  const maxTrendValue = Math.max(...defectTrend.map(d => Math.max(d.found, d.fixed)), 1);

  const densityMetrics = useMemo(() => {
    const filtered = getFilteredDefects;
    const sprints = [...new Set(filtered.map(d => d.sprint))];

    return sprints.map(sprint => {
      const sprintDefects = filtered.filter(d => d.sprint === sprint);
      const critical = sprintDefects.filter(d => d.severity === 'Critical').length;
      const major = sprintDefects.filter(d => d.severity === 'Major').length;
      const minor = sprintDefects.filter(d => d.severity === 'Minor').length;
      const low = sprintDefects.filter(d => d.severity === 'Low').length;

      return {
        sprint,
        total: sprintDefects.length,
        critical,
        major,
        minor,
        low
      };
    }).sort((a, b) => {
      const sprintA = parseInt(a.sprint.replace(/\D/g, '')) || 0;
      const sprintB = parseInt(b.sprint.replace(/\D/g, '')) || 0;
      return sprintA - sprintB;
    });
  }, [getFilteredDefects]);

  const throughputMetrics = useMemo(() => {
    const monthlyThroughput: Record<string, { found: number; fixed: number; open: number }> = {};

    getFilteredDefects.forEach(defect => {
      const foundMonth = new Date(defect.found_on).toLocaleDateString('en-US', { year: 'numeric', month: 'short' });
      if (!monthlyThroughput[foundMonth]) {
        monthlyThroughput[foundMonth] = { found: 0, fixed: 0, open: 0 };
      }
      monthlyThroughput[foundMonth].found++;

      if (defect.fixed_on) {
        const fixedMonth = new Date(defect.fixed_on).toLocaleDateString('en-US', { year: 'numeric', month: 'short' });
        if (!monthlyThroughput[fixedMonth]) {
          monthlyThroughput[fixedMonth] = { found: 0, fixed: 0, open: 0 };
        }
        monthlyThroughput[fixedMonth].fixed++;
      }
    });

    const sortedMonths = Object.keys(monthlyThroughput).sort(
      (a, b) => new Date(a).getTime() - new Date(b).getTime()
    );

    let cumulativeOpen = 0;
    return sortedMonths.map(month => {
      cumulativeOpen += monthlyThroughput[month].found - monthlyThroughput[month].fixed;
      return {
        month,
        found: monthlyThroughput[month].found,
        fixed: monthlyThroughput[month].fixed,
        open: cumulativeOpen
      };
    });
  }, [getFilteredDefects]);

  const maxDensityValue = Math.max(...densityMetrics.map(d => d.total), 1);
  const maxThroughputValue = Math.max(
    ...throughputMetrics.map(d => Math.max(d.found, d.fixed, d.open)),
    1
  );

  return (
    <div className="p-8">
      <div className="mb-6">
        <button
          onClick={onBack}
          className="flex items-center gap-2 text-gray-600 hover:text-gray-900 mb-4"
        >
          <ArrowLeft className="w-5 h-5" />
          Back to Projects
        </button>
        <div className="flex items-center gap-3 mb-2">
          <Bug className="w-8 h-8 text-orange-600" />
          <div>
            <h1 className="text-3xl font-bold text-gray-900">{project.name}</h1>
            <p className="text-gray-600">{project.clients?.name || 'N/A'}</p>
          </div>
        </div>
      </div>

      <div className="mb-6 flex items-center gap-4">
        <label className="text-sm font-medium text-gray-700">Time Period:</label>
        <select
          value={timeFilter}
          onChange={(e) => setTimeFilter(e.target.value as TimeFilter)}
          className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500"
        >
          <option value="3months">3 months</option>
          <option value="6months">6 months</option>
          <option value="9months">9 months</option>
          <option value="all">More than a year</option>
        </select>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-6">
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Total Defects</p>
              <p className="text-3xl font-bold text-gray-900 mt-2">{stats.total}</p>
              <p className="text-xs text-gray-500 mt-1">{stats.totalStoryPoints} story points</p>
            </div>
            <Bug className="w-12 h-12 text-orange-500" />
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Fixed/Closed</p>
              <p className="text-3xl font-bold text-green-600 mt-2">{stats.fixed}</p>
            </div>
            <CheckCircle className="w-12 h-12 text-green-500" />
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">In Progress</p>
              <p className="text-3xl font-bold text-blue-600 mt-2">{stats.inProgress}</p>
            </div>
            <Clock className="w-12 h-12 text-blue-500" />
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Open</p>
              <p className="text-3xl font-bold text-red-600 mt-2">{stats.open}</p>
            </div>
            <XCircle className="w-12 h-12 text-red-500" />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center gap-2 mb-4">
            <AlertTriangle className="w-5 h-5 text-orange-600" />
            <h3 className="text-lg font-semibold text-gray-900">Severity Distribution</h3>
          </div>
          <div className="space-y-4">
            {severityDistribution.map((item) => (
              <div key={item.name}>
                <div className="flex items-center justify-between mb-1">
                  <span className="text-sm font-medium text-gray-700">{item.name}</span>
                  <span className="text-sm font-semibold text-gray-900">{item.count}</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-3">
                  <div
                    className={`${item.color} h-3 rounded-full transition-all duration-500`}
                    style={{ width: `${stats.total > 0 ? (item.count / stats.total) * 100 : 0}%` }}
                  ></div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center gap-2 mb-4">
            <BarChart3 className="w-5 h-5 text-orange-600" />
            <h3 className="text-lg font-semibold text-gray-900">Status Distribution</h3>
          </div>
          <div className="space-y-4">
            {statusDistribution.map((item) => (
              <div key={item.name}>
                <div className="flex items-center justify-between mb-1">
                  <div className="flex items-center gap-2">
                    <item.icon className="w-4 h-4" />
                    <span className="text-sm font-medium text-gray-700">{item.name}</span>
                  </div>
                  <span className="text-sm font-semibold text-gray-900">{item.count}</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-3">
                  <div
                    className={`${item.color} h-3 rounded-full transition-all duration-500`}
                    style={{ width: `${stats.total > 0 ? (item.count / stats.total) * 100 : 0}%` }}
                  ></div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center gap-2 mb-6">
            <TrendingUp className="w-5 h-5 text-orange-600" />
            <h3 className="text-lg font-semibold text-gray-900">Defect Trend Analysis</h3>
          </div>
          {loading ? (
            <div className="p-12 text-center">
              <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-orange-600"></div>
            </div>
          ) : defectTrend.length === 0 ? (
            <div className="p-8 text-center">
              <Bug className="w-8 h-8 text-gray-400 mx-auto mb-2" />
              <p className="text-sm text-gray-600">No trend data available</p>
            </div>
          ) : (
            <div className="space-y-3">
              {defectTrend.map((item) => (
                <div key={item.month}>
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-sm font-medium text-gray-700">{item.month}</span>
                    <div className="flex items-center gap-4 text-xs">
                      <span className="text-red-600 font-medium">Found: {item.found}</span>
                      <span className="text-green-600 font-medium">Fixed: {item.fixed}</span>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <div className="flex-1">
                      <div className="w-full bg-red-100 rounded-full h-3 overflow-hidden">
                        <div
                          className="bg-red-500 h-3 rounded-full transition-all duration-500"
                          style={{ width: `${(item.found / maxTrendValue) * 100}%` }}
                        ></div>
                      </div>
                    </div>
                    <div className="flex-1">
                      <div className="w-full bg-green-100 rounded-full h-3 overflow-hidden">
                        <div
                          className="bg-green-500 h-3 rounded-full transition-all duration-500"
                          style={{ width: `${(item.fixed / maxTrendValue) * 100}%` }}
                        ></div>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center gap-2 mb-6">
            <Gauge className="w-5 h-5 text-orange-600" />
            <h3 className="text-lg font-semibold text-gray-900">Defect Density by Sprint</h3>
          </div>
          {loading ? (
            <div className="p-12 text-center">
              <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-orange-600"></div>
            </div>
          ) : densityMetrics.length === 0 ? (
            <div className="p-8 text-center">
              <Bug className="w-8 h-8 text-gray-400 mx-auto mb-2" />
              <p className="text-sm text-gray-600">No density data available</p>
            </div>
          ) : (
            <div className="space-y-3">
              {densityMetrics.map((item) => (
                <div key={item.sprint}>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-medium text-gray-700">{item.sprint}</span>
                    <span className="text-sm font-bold text-gray-900">{item.total} defects</span>
                  </div>
                  <div className="flex gap-1 h-4 rounded-full overflow-hidden bg-gray-200">
                    {item.critical > 0 && (
                      <div
                        className="bg-red-500 flex items-center justify-center"
                        style={{ width: `${(item.critical / item.total) * 100}%` }}
                        title={`${item.critical} Critical`}
                      >
                        {item.critical > 1 && <span className="text-white text-xs font-semibold">{item.critical}</span>}
                      </div>
                    )}
                    {item.major > 0 && (
                      <div
                        className="bg-orange-500 flex items-center justify-center"
                        style={{ width: `${(item.major / item.total) * 100}%` }}
                        title={`${item.major} Major`}
                      >
                        {item.major > 1 && <span className="text-white text-xs font-semibold">{item.major}</span>}
                      </div>
                    )}
                    {item.minor > 0 && (
                      <div
                        className="bg-yellow-500 flex items-center justify-center"
                        style={{ width: `${(item.minor / item.total) * 100}%` }}
                        title={`${item.minor} Minor`}
                      >
                        {item.minor > 1 && <span className="text-white text-xs font-semibold">{item.minor}</span>}
                      </div>
                    )}
                    {item.low > 0 && (
                      <div
                        className="bg-blue-500 flex items-center justify-center"
                        style={{ width: `${(item.low / item.total) * 100}%` }}
                        title={`${item.low} Low`}
                      >
                        {item.low > 1 && <span className="text-white text-xs font-semibold">{item.low}</span>}
                      </div>
                    )}
                  </div>
                  <div className="flex items-center gap-4 mt-1 text-xs text-gray-600">
                    <span className="flex items-center gap-1">
                      <div className="w-2 h-2 rounded-full bg-red-500"></div>
                      {item.critical} Critical
                    </span>
                    <span className="flex items-center gap-1">
                      <div className="w-2 h-2 rounded-full bg-orange-500"></div>
                      {item.major} Major
                    </span>
                    <span className="flex items-center gap-1">
                      <div className="w-2 h-2 rounded-full bg-yellow-500"></div>
                      {item.minor} Minor
                    </span>
                    <span className="flex items-center gap-1">
                      <div className="w-2 h-2 rounded-full bg-blue-500"></div>
                      {item.low} Low
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-6">
        <div className="flex items-center gap-2 mb-6">
          <Activity className="w-5 h-5 text-orange-600" />
          <h3 className="text-lg font-semibold text-gray-900">Defect Throughput</h3>
        </div>
        {loading ? (
          <div className="p-12 text-center">
            <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-orange-600"></div>
          </div>
        ) : throughputMetrics.length === 0 ? (
          <div className="p-8 text-center">
            <Bug className="w-8 h-8 text-gray-400 mx-auto mb-2" />
            <p className="text-sm text-gray-600">No throughput data available</p>
          </div>
        ) : (
          <div className="space-y-4">
            {throughputMetrics.map((item) => (
              <div key={item.month}>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium text-gray-700">{item.month}</span>
                  <div className="flex items-center gap-4 text-xs">
                    <span className="text-red-600 font-medium">Found: {item.found}</span>
                    <span className="text-green-600 font-medium">Fixed: {item.fixed}</span>
                    <span className="text-orange-600 font-medium">Open: {item.open}</span>
                  </div>
                </div>
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-gray-600 w-12">Found</span>
                    <div className="flex-1 bg-red-100 rounded-full h-2 overflow-hidden">
                      <div
                        className="bg-red-500 h-2 rounded-full transition-all duration-500"
                        style={{ width: `${(item.found / maxThroughputValue) * 100}%` }}
                      ></div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-gray-600 w-12">Fixed</span>
                    <div className="flex-1 bg-green-100 rounded-full h-2 overflow-hidden">
                      <div
                        className="bg-green-500 h-2 rounded-full transition-all duration-500"
                        style={{ width: `${(item.fixed / maxThroughputValue) * 100}%` }}
                      ></div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-gray-600 w-12">Open</span>
                    <div className="flex-1 bg-orange-100 rounded-full h-2 overflow-hidden">
                      <div
                        className="bg-orange-500 h-2 rounded-full transition-all duration-500"
                        style={{ width: `${(item.open / maxThroughputValue) * 100}%` }}
                      ></div>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        <div className="p-6 border-b border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900">All Defects</h3>
        </div>
        {loading ? (
          <div className="p-12 text-center">
            <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-orange-600"></div>
          </div>
        ) : getFilteredDefects.length === 0 ? (
          <div className="p-12 text-center">
            <Bug className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-600">No defects found</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Defect ID
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Title
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Sprint
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Severity
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Story Points
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Found By
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Assigned To
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Found On
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Fixed On
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {getFilteredDefects.map((defect) => (
                  <tr key={defect.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                      {defect.defect_id}
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-900">
                      {defect.defect_title}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                      {defect.sprint}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                        defect.severity === 'Critical'
                          ? 'bg-red-100 text-red-800'
                          : defect.severity === 'Major'
                          ? 'bg-orange-100 text-orange-800'
                          : defect.severity === 'Minor'
                          ? 'bg-yellow-100 text-yellow-800'
                          : 'bg-blue-100 text-blue-800'
                      }`}>
                        {defect.severity}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                        defect.status === 'Fixed' || defect.status === 'Closed'
                          ? 'bg-green-100 text-green-800'
                          : defect.status === 'In Progress'
                          ? 'bg-blue-100 text-blue-800'
                          : 'bg-red-100 text-red-800'
                      }`}>
                        {defect.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 font-semibold">
                      {defect.story_points}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                      {defect.found_by}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                      {defect.assigned_to}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                      {new Date(defect.found_on).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                      {defect.fixed_on ? new Date(defect.fixed_on).toLocaleDateString() : '-'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
