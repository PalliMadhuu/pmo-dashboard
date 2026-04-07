import { useEffect, useState } from 'react';
import { ArrowLeft, Calendar, Users, Activity, AlertTriangle, TrendingUp, BarChart3, FileText, Shield } from 'lucide-react';
import { supabase } from '../lib/supabase';

type TabType = 'overview' | 'tech-stack' | 'sprints' | 'metrics' | 'team' | 'pocs' | 'risks';

interface ProjectDetails {
  id: string;
  name: string;
  status: string;
  technologies: string[];
  start_date: string;
  end_date: string | null;
  current_sprint: number;
  health_status: string;
  avg_utilization: number;
  client_name?: string;
}

interface Application {
  id: string;
  name: string;
  description: string;
}

interface Sprint {
  sprint_number: number;
  start_date: string;
  end_date: string;
  status: string;
  planned_items: number;
  completed_items: number;
  spillover_count: number;
  velocity: number;
  delivery_percentage: number;
  usage_percentage: number;
  onboarded_resources: number;
  reserves_resources: number;
  resource_pool_count: number;
}

interface TeamMember {
  id: string;
  resource_id: string;
  role: string;
  allocation_percentage: number;
  resource_name?: string;
}

interface ClientPOC {
  id: string;
  name: string;
  role: string;
  email: string;
}

interface RiskIssue {
  id: string;
  type: string;
  description: string;
  severity: string;
  owner: string;
  status: string;
}

export function ProjectSnapshot({
  projectId,
  onBack,
  onResourceClick,
}: {
  projectId: string;
  onBack: () => void;
  onResourceClick: (resourceId: string) => void;
}) {
  const [project, setProject] = useState<ProjectDetails | null>(null);
  const [applications, setApplications] = useState<Application[]>([]);
  const [sprints, setSprints] = useState<Sprint[]>([]);
  const [teamMembers, setTeamMembers] = useState<TeamMember[]>([]);
  const [clientPOCs, setClientPOCs] = useState<ClientPOC[]>([]);
  const [risks, setRisks] = useState<RiskIssue[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<TabType>('metrics');
  const [metricsTimeframe, setMetricsTimeframe] = useState<3 | 6 | 12>(3);

  useEffect(() => {
    fetchProjectData();
  }, [projectId]);

  const fetchProjectData = async () => {
    try {
      const { data: projectData, error: projectError } = await supabase
        .from('projects_extended')
        .select('*')
        .eq('id', projectId)
        .single();

      if (projectError) throw projectError;

      if (projectData) {
        const { data: clientData } = await supabase
          .from('clients')
          .select('name')
          .eq('id', projectData.client_id)
          .maybeSingle();

        setProject({ ...projectData, client_name: clientData?.name });
      }

      const { data: appsData } = await supabase
        .from('project_applications')
        .select('*')
        .eq('project_id', projectId);
      setApplications(appsData || []);

      const { data: sprintsData } = await supabase
        .from('project_sprints')
        .select('*')
        .eq('project_id', projectId)
        .order('sprint_number', { ascending: true });
      setSprints(sprintsData || []);

      const { data: teamData } = await supabase
        .from('project_team_members')
        .select('*')
        .eq('project_id', projectId);

      if (teamData) {
        const teamWithNames = await Promise.all(
          teamData.map(async (member) => {
            const { data: resourceData } = await supabase
              .from('resources')
              .select('name')
              .eq('id', member.resource_id)
              .maybeSingle();
            return { ...member, resource_name: resourceData?.name };
          })
        );
        setTeamMembers(teamWithNames);
      }

      const { data: pocsData } = await supabase
        .from('client_pocs')
        .select('*')
        .eq('project_id', projectId);
      setClientPOCs(pocsData || []);

      const { data: risksData } = await supabase
        .from('project_risks_issues')
        .select('*')
        .eq('project_id', projectId)
        .order('severity', { ascending: false });
      setRisks(risksData || []);
    } catch (err) {
      console.error('Error fetching project data:', err);
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (date: string | null) => {
    if (!date) return '—';
    const d = new Date(date);
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    return `${d.getDate()}-${months[d.getMonth()]}-${d.getFullYear()}`;
  };

  const getHealthColor = (status: string) => {
    switch (status) {
      case 'green':
        return 'bg-green-500';
      case 'amber':
        return 'bg-yellow-500';
      case 'red':
        return 'bg-red-500';
      default:
        return 'bg-gray-500';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active':
        return 'bg-green-100 text-green-800';
      case 'on_hold':
        return 'bg-yellow-100 text-yellow-800';
      case 'completed':
        return 'bg-blue-100 text-blue-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'critical':
        return 'bg-red-100 text-red-800';
      case 'high':
        return 'bg-orange-100 text-orange-800';
      case 'medium':
        return 'bg-yellow-100 text-yellow-800';
      case 'low':
        return 'bg-blue-100 text-blue-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getRoleLabel = (role: string) => {
    const labels: Record<string, string> = {
      pm: 'Project Manager',
      lead: 'Tech Lead',
      developer: 'Developer',
      qa: 'QA Engineer',
      support: 'Support',
      tech: 'Tech POC',
      business: 'Business POC',
      client_poc: 'Client POC',
    };
    return labels[role] || role;
  };

  const groupTeamByRole = () => {
    const grouped: Record<string, TeamMember[]> = {};
    teamMembers.forEach((member) => {
      if (!grouped[member.role]) {
        grouped[member.role] = [];
      }
      grouped[member.role].push(member);
    });
    return grouped;
  };

  const currentSprint = sprints.find((s) => s.status === 'in_progress');
  const completedSprints = sprints.filter((s) => s.status === 'completed');
  const teamSize = teamMembers.filter((m) => !m.is_reserve).length;

  const getMetricsSprintData = () => {
    const months = metricsTimeframe;
    const sprintCount = Math.floor((months * 30) / 14);
    return completedSprints.slice(-sprintCount);
  };

  const primaryTechnologies = project?.technologies.slice(0, 4) || [];
  const secondaryTechnologies = project?.technologies.slice(4) || [];

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <p className="text-gray-500">Loading project details...</p>
      </div>
    );
  }

  if (!project) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-500 text-lg">Project not found</p>
        <button onClick={onBack} className="mt-4 text-blue-600 hover:text-blue-800">
          Back to Projects
        </button>
      </div>
    );
  }

  const tabs = [
    { id: 'metrics' as TabType, label: 'Metrics', icon: BarChart3 },
    { id: 'sprints' as TabType, label: 'Sprint Summary', icon: Calendar },
    { id: 'risks' as TabType, label: 'Risk & Issues', icon: Shield },
    { id: 'team' as TabType, label: 'Team & POCs', icon: Users },
    { id: 'overview' as TabType, label: 'Project Overview', icon: FileText },
    { id: 'tech-stack' as TabType, label: 'Tech Stack', icon: Activity },
  ];

  return (
    <div className="space-y-6">
      <button
        onClick={onBack}
        className="flex items-center text-blue-600 hover:text-blue-800 font-medium"
      >
        <ArrowLeft className="w-4 h-4 mr-2" />
        Back to Projects Dashboard
      </button>

      <div className="bg-white rounded-lg shadow-md p-6">
        <div className="flex items-start justify-between mb-6">
          <div>
            <h1 className="text-3xl font-bold" style={{ color: '#394253' }}>
              {project.name}
            </h1>
            {project.client_name && (
              <p className="text-gray-600 mt-1">Client: {project.client_name}</p>
            )}
          </div>
          <div className="flex items-center space-x-3">
            <span className={`px-3 py-1 rounded-full text-sm font-semibold ${getStatusColor(project.status)}`}>
              {project.status.replace('_', ' ').charAt(0).toUpperCase() + project.status.replace('_', ' ').slice(1)}
            </span>
            <div className="flex items-center">
              <span className="text-sm font-medium text-gray-700 mr-2">Health:</span>
              <div className={`w-4 h-4 rounded-full ${getHealthColor(project.health_status)}`} title={project.health_status}></div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-4 gap-6">
          <div className="flex items-center">
            <Calendar className="w-5 h-5 text-gray-400 mr-3" />
            <div>
              <p className="text-xs text-gray-500">Start Date</p>
              <p className="font-medium">{formatDate(project.start_date)}</p>
            </div>
          </div>
          <div className="flex items-center">
            <Users className="w-5 h-5 text-gray-400 mr-3" />
            <div>
              <p className="text-xs text-gray-500">Team Size</p>
              <p className="font-medium">{teamSize} members</p>
            </div>
          </div>
          <div className="flex items-center">
            <Activity className="w-5 h-5 text-gray-400 mr-3" />
            <div>
              <p className="text-xs text-gray-500">Current Sprint</p>
              <p className="font-medium">Sprint {project.current_sprint}</p>
            </div>
          </div>
          <div className="flex items-center">
            <Calendar className="w-5 h-5 text-gray-400 mr-3" />
            <div>
              <p className="text-xs text-gray-500">End Date</p>
              <p className="font-medium">{formatDate(project.end_date)}</p>
            </div>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-lg shadow-md">
        <div className="border-b border-gray-200">
          <nav className="flex space-x-1 px-6" aria-label="Tabs">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center px-4 py-3 text-sm font-medium border-b-2 transition-colors ${
                    activeTab === tab.id
                      ? 'border-blue-600 text-blue-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                  }`}
                >
                  <Icon className="w-4 h-4 mr-2" />
                  {tab.label}
                </button>
              );
            })}
          </nav>
        </div>

        <div className="p-6">{renderTabContent()}</div>
      </div>
    </div>
  );

  function renderTabContent() {
    switch (activeTab) {
      case 'overview':
        return renderOverviewTab();
      case 'tech-stack':
        return renderTechStackTab();
      case 'sprints':
        return renderSprintsTab();
      case 'metrics':
        return renderMetricsTab();
      case 'team':
        return renderTeamAndPOCsTab();
      case 'risks':
        return renderRisksTab();
      default:
        return null;
    }
  }

  function renderOverviewTab() {
    return (
      <div className="space-y-6">
        <div>
          <h3 className="text-lg font-bold mb-4" style={{ color: '#394253' }}>
            Project Description
          </h3>
          <p className="text-gray-700 leading-relaxed">
            This project is focused on delivering high-quality solutions to meet client requirements.
            The team follows agile methodologies with regular sprint cycles and maintains strong
            communication with stakeholders throughout the development lifecycle.
          </p>
        </div>

        <div>
          <h3 className="text-lg font-bold mb-4" style={{ color: '#394253' }}>
            Key Objectives
          </h3>
          <ul className="list-disc list-inside space-y-2 text-gray-700">
            <li>Deliver features according to sprint commitments</li>
            <li>Maintain code quality and technical excellence</li>
            <li>Ensure timely communication with stakeholders</li>
            <li>Optimize team utilization and productivity</li>
          </ul>
        </div>

        {applications.length > 0 && (
          <div>
            <h3 className="text-lg font-bold mb-4" style={{ color: '#394253' }}>
              Applications / Modules
            </h3>
            <div className="space-y-3">
              {applications.map((app) => (
                <div key={app.id} className="border-l-4 border-blue-500 pl-4 py-2 bg-gray-50 rounded-r">
                  <h4 className="font-semibold text-gray-900">{app.name}</h4>
                  <p className="text-sm text-gray-600 mt-1">{app.description}</p>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    );
  }

  function renderTechStackTab() {
    return (
      <div className="space-y-6">
        <div>
          <h3 className="text-lg font-bold mb-4" style={{ color: '#394253' }}>
            Primary Technologies
          </h3>
          <div className="flex flex-wrap gap-3">
            {primaryTechnologies.map((tech, i) => (
              <span
                key={i}
                className="px-4 py-2 text-base font-medium rounded-lg"
                style={{ backgroundColor: '#394253', color: 'white' }}
              >
                {tech}
              </span>
            ))}
          </div>
        </div>

        {secondaryTechnologies.length > 0 && (
          <div>
            <h3 className="text-lg font-bold mb-4" style={{ color: '#394253' }}>
              Secondary Technologies
            </h3>
            <div className="flex flex-wrap gap-2">
              {secondaryTechnologies.map((tech, i) => (
                <span
                  key={i}
                  className="px-3 py-1.5 text-sm font-medium rounded-lg border-2"
                  style={{ borderColor: '#394253', color: '#394253' }}
                >
                  {tech}
                </span>
              ))}
            </div>
          </div>
        )}
      </div>
    );
  }

  function renderSprintsTab() {
    return (
      <div className="space-y-4">
        {currentSprint && (
          <div className="border-2 border-blue-500 rounded-lg p-5 bg-blue-50">
            <div className="flex justify-between items-center mb-3">
              <h4 className="font-bold text-gray-900 text-lg">
                Sprint {currentSprint.sprint_number} (As of Today)
              </h4>
              <span className="px-3 py-1 bg-blue-600 text-white text-xs rounded-full font-semibold">
                IN PROGRESS
              </span>
            </div>
            <p className="text-sm text-gray-600 mb-4">
              {formatDate(currentSprint.start_date)} - {formatDate(currentSprint.end_date)}
            </p>
            <div className="grid grid-cols-4 gap-6 mb-4">
              <div className="bg-white rounded-lg p-4">
                <p className="text-xs text-gray-500 mb-1">Planned Items</p>
                <p className="text-2xl font-bold text-gray-900">{currentSprint.planned_items}</p>
              </div>
              <div className="bg-white rounded-lg p-4">
                <p className="text-xs text-gray-500 mb-1">Completed Items</p>
                <p className="text-2xl font-bold text-green-600">{currentSprint.completed_items}</p>
              </div>
              <div className="bg-white rounded-lg p-4">
                <p className="text-xs text-gray-500 mb-1">Velocity</p>
                <p className="text-2xl font-bold text-blue-600">{Math.round(Number(currentSprint.velocity))}</p>
              </div>
              <div className="bg-white rounded-lg p-4">
                <p className="text-xs text-gray-500 mb-1">Delivery %</p>
                <p className="text-2xl font-bold text-blue-600">{Math.round(Number(currentSprint.delivery_percentage))}%</p>
              </div>
            </div>
            <div className="bg-white rounded-lg p-4">
              <p className="text-xs text-gray-500 mb-2">Team Composition</p>
              <div className="flex gap-4 text-sm">
                <span className="text-gray-700"><span className="font-semibold">{currentSprint.onboarded_resources}</span> Onboarded</span>
                <span className="text-gray-700"><span className="font-semibold">{currentSprint.reserves_resources}</span> Reserves</span>
                {currentSprint.resource_pool_count > 0 && (
                  <span className="text-gray-700"><span className="font-semibold">{currentSprint.resource_pool_count}</span> Resource Pool</span>
                )}
              </div>
            </div>
          </div>
        )}

        {completedSprints.length > 0 && (
          <div>
            <h4 className="font-semibold text-gray-700 mb-3 text-lg">Completed Sprints</h4>
            <div className="space-y-3">
              {completedSprints.slice(-5).reverse().map((sprint) => (
                <div key={sprint.sprint_number} className="bg-gray-50 rounded-lg p-4 border border-gray-200">
                  <div className="flex justify-between items-center mb-3">
                    <span className="font-semibold text-gray-900">Sprint {sprint.sprint_number} ({formatDate(sprint.start_date)} - {formatDate(sprint.end_date)})</span>
                  </div>
                  <div className="grid grid-cols-5 gap-4 text-sm mb-3">
                    <div>
                      <p className="text-gray-500 mb-1">Planned</p>
                      <p className="font-bold text-gray-900">{sprint.planned_items}</p>
                    </div>
                    <div>
                      <p className="text-gray-500 mb-1">Completed</p>
                      <p className="font-bold text-gray-900">{sprint.completed_items}</p>
                    </div>
                    <div>
                      <p className="text-gray-500 mb-1">Velocity</p>
                      <p className="font-bold text-gray-900">{Math.round(Number(sprint.velocity))}</p>
                    </div>
                    <div>
                      <p className="text-gray-500 mb-1">Delivery %</p>
                      <p className="font-bold text-gray-900">{Math.round(Number(sprint.delivery_percentage))}%</p>
                    </div>
                    <div>
                      <p className="text-gray-500 mb-1">Spillover</p>
                      <p className="font-bold text-gray-900">{sprint.spillover_count}</p>
                    </div>
                  </div>
                  <div className="flex gap-4 text-xs text-gray-600 pt-3 border-t border-gray-300">
                    <span><span className="font-semibold">{sprint.onboarded_resources}</span> Onboarded</span>
                    <span><span className="font-semibold">{sprint.reserves_resources}</span> Reserves</span>
                    {sprint.resource_pool_count > 0 && (
                      <span><span className="font-semibold">{sprint.resource_pool_count}</span> Resource Pool</span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    );
  }

  function renderMetricsTab() {
    const metricsData = getMetricsSprintData();

    return (
      <div className="space-y-6">
        <div className="flex justify-end">
          <select
            value={metricsTimeframe}
            onChange={(e) => setMetricsTimeframe(Number(e.target.value) as 3 | 6 | 12)}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value={3}>3 Months</option>
            <option value={6}>6 Months</option>
            <option value={12}>12 Months</option>
          </select>
        </div>

        <div className="grid grid-cols-2 gap-6">
          <div className="border border-gray-200 rounded-lg p-6">
            <h3 className="text-lg font-bold mb-4" style={{ color: '#394253' }}>
              Delivery Metrics
            </h3>
            {currentSprint ? (
              <div className="space-y-4">
                <div>
                  <div className="flex justify-between mb-2">
                    <span className="text-sm font-medium text-gray-700">Current Sprint Delivery</span>
                    <span className="text-lg font-bold text-blue-600">{Math.round(Number(currentSprint.delivery_percentage))}%</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-6">
                    <div
                      className="bg-blue-600 h-6 rounded-full transition-all flex items-center justify-end pr-2"
                      style={{ width: `${Number(currentSprint.delivery_percentage)}%` }}
                    >
                      {Number(currentSprint.delivery_percentage) > 10 && (
                        <span className="text-xs font-semibold text-white">
                          {Math.round(Number(currentSprint.delivery_percentage))}%
                        </span>
                      )}
                    </div>
                  </div>
                </div>
                <div className="pt-4 border-t border-gray-200">
                  <p className="text-sm text-gray-600">
                    Average Delivery ({metricsTimeframe} months):{' '}
                    <span className="font-bold text-gray-900">
                      {metricsData.length > 0
                        ? Math.round(
                            metricsData.reduce((sum, s) => sum + Number(s.delivery_percentage), 0) /
                              metricsData.length
                          )
                        : 0}
                      %
                    </span>
                  </p>
                </div>
              </div>
            ) : (
              <p className="text-gray-500 text-sm">No active sprint data</p>
            )}
          </div>

          <div className="border border-gray-200 rounded-lg p-6">
            <h3 className="text-lg font-bold mb-4" style={{ color: '#394253' }}>
              Usage Metrics
            </h3>
            {currentSprint ? (
              <div className="space-y-4">
                <div>
                  <div className="flex justify-between mb-2">
                    <span className="text-sm font-medium text-gray-700">Current Sprint Usage</span>
                    <span className="text-lg font-bold text-green-600">{Math.round(Number(currentSprint.usage_percentage))}%</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-6">
                    <div
                      className="bg-green-600 h-6 rounded-full transition-all flex items-center justify-end pr-2"
                      style={{ width: `${Number(currentSprint.usage_percentage)}%` }}
                    >
                      {Number(currentSprint.usage_percentage) > 10 && (
                        <span className="text-xs font-semibold text-white">
                          {Math.round(Number(currentSprint.usage_percentage))}%
                        </span>
                      )}
                    </div>
                  </div>
                </div>
                <div className="pt-4 border-t border-gray-200">
                  <p className="text-sm text-gray-600">
                    Average Usage ({metricsTimeframe} months):{' '}
                    <span className="font-bold text-gray-900">
                      {metricsData.length > 0
                        ? Math.round(
                            metricsData.reduce((sum, s) => sum + Number(s.usage_percentage), 0) /
                              metricsData.length
                          )
                        : 0}
                      %
                    </span>
                  </p>
                </div>
              </div>
            ) : (
              <p className="text-gray-500 text-sm">No active sprint data</p>
            )}
          </div>
        </div>

        <div className="border border-gray-200 rounded-lg p-6">
          <h3 className="text-lg font-bold mb-4" style={{ color: '#394253' }}>
            Velocity Trend ({metricsTimeframe} months)
          </h3>
          {metricsData.length > 0 ? (
            <div className="space-y-3">
              {metricsData.slice().reverse().map((sprint) => (
                <div key={sprint.sprint_number} className="flex items-center">
                  <span className="text-sm font-medium text-gray-700 w-24">Sprint {sprint.sprint_number}</span>
                  <div className="flex-1 bg-gray-200 rounded-full h-8 ml-4">
                    <div
                      className="bg-gradient-to-r from-blue-500 to-blue-600 h-8 rounded-full flex items-center justify-end pr-3"
                      style={{ width: `${Math.min((Number(sprint.velocity) / 30) * 100, 100)}%` }}
                    >
                      <span className="text-sm font-bold text-white">{Math.round(Number(sprint.velocity))}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-gray-500 text-sm">No velocity data available for selected timeframe</p>
          )}
        </div>
      </div>
    );
  }

  function renderTeamAndPOCsTab() {
    return (
      <div className="space-y-8">
        <div>
          <h3 className="text-xl font-bold mb-4" style={{ color: '#394253' }}>Team Members</h3>
          <div className="space-y-6">
            {Object.entries(groupTeamByRole()).map(([role, members]) => (
              <div key={role}>
                <h4 className="text-base font-bold text-gray-700 uppercase mb-3" style={{ color: '#394253' }}>
                  {getRoleLabel(role)} ({members.length})
                </h4>
                <div className="grid grid-cols-3 gap-4">
                  {members.map((member) => (
                    <button
                      key={member.id}
                      onClick={() => onResourceClick(member.resource_id)}
                      className="flex items-center p-4 bg-gray-50 rounded-lg hover:bg-gray-100 hover:shadow-md transition-all text-left border border-gray-200"
                    >
                      <div
                        className="w-12 h-12 rounded-full flex items-center justify-center text-white font-bold mr-4 text-lg"
                        style={{ backgroundColor: '#394253' }}
                      >
                        {member.resource_name?.charAt(0) || 'U'}
                      </div>
                      <div className="flex-1">
                        <p className="font-semibold text-gray-900">{member.resource_name}</p>
                        <p className="text-sm text-gray-500">{member.allocation_percentage}% allocated</p>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="pt-6 border-t-2 border-gray-200">
          <h3 className="text-xl font-bold mb-4" style={{ color: '#394253' }}>Client POCs</h3>
          {clientPOCs.length === 0 ? (
            <p className="text-gray-500 text-center py-8">No client POCs defined</p>
          ) : (
            <div className="grid grid-cols-3 gap-6">
              {clientPOCs.map((poc) => (
                <div key={poc.id} className="border-2 border-gray-200 rounded-lg p-6 hover:border-blue-300 transition-colors">
                  <div
                    className="w-16 h-16 rounded-full flex items-center justify-center text-white font-bold text-2xl mb-4 mx-auto"
                    style={{ backgroundColor: '#394253' }}
                  >
                    {poc.name.charAt(0)}
                  </div>
                  <p className="font-bold text-gray-900 text-center text-lg">{poc.name}</p>
                  <p className="text-sm text-gray-600 text-center mt-1">{getRoleLabel(poc.role)}</p>
                  {poc.email && (
                    <p className="text-sm text-blue-600 text-center mt-2 break-all">{poc.email}</p>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    );
  }

  function renderRisksTab() {
    return (
      <div>
        {risks.length === 0 ? (
          <p className="text-gray-500 text-center py-8">No risks or issues reported</p>
        ) : (
          <div className="space-y-4">
            {risks.map((risk) => (
              <div key={risk.id} className="border-l-4 border-gray-300 rounded-r-lg bg-gray-50 p-5">
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center space-x-2">
                    <span
                      className={`px-3 py-1 text-xs font-bold rounded-full ${
                        risk.type === 'risk' ? 'bg-orange-100 text-orange-800' : 'bg-blue-100 text-blue-800'
                      }`}
                    >
                      {risk.type.toUpperCase()}
                    </span>
                    <span className={`px-3 py-1 text-xs font-bold rounded-full ${getSeverityColor(risk.severity)}`}>
                      {risk.severity.toUpperCase()}
                    </span>
                  </div>
                  <span className="px-3 py-1 text-xs font-bold rounded-full bg-gray-200 text-gray-700">
                    {risk.status.replace('_', ' ').toUpperCase()}
                  </span>
                </div>
                <p className="text-gray-900 mb-2 leading-relaxed">{risk.description}</p>
                <p className="text-sm text-gray-600">
                  <span className="font-semibold">Owner:</span> {risk.owner}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>
    );
  }
}
