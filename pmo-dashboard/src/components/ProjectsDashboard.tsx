import { useEffect, useState } from 'react';
import { Search, ChevronDown, ChevronUp, CreditCard as Edit2, Eye } from 'lucide-react';
import { supabase } from '../lib/supabase';

interface Project {
  id: string;
  name: string;
  technologies: string[];
  start_date: string;
  end_date: string | null;
  current_sprint: number;
  status: string;
  health_status: string;
  project_lead: string;
  project_manager: string;
  pmo: string;
  onboarded_resources: number;
  reserves: number;
}

type SortField = 'name' | 'start_date' | 'end_date' | 'current_sprint';
type SortOrder = 'asc' | 'desc';

export function ProjectsDashboard({ onProjectClick }: { onProjectClick: (projectId: string) => void }) {
  const [projects, setProjects] = useState<Project[]>([]);
  const [filteredProjects, setFilteredProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [sortField, setSortField] = useState<SortField>('name');
  const [sortOrder, setSortOrder] = useState<SortOrder>('asc');
  const [currentPage, setCurrentPage] = useState(1);
  const [showActiveOnly, setShowActiveOnly] = useState(true);
  const itemsPerPage = 10;

  useEffect(() => {
    fetchProjects();
  }, [showActiveOnly]);

  useEffect(() => {
    filterAndSortProjects();
  }, [projects, searchTerm, sortField, sortOrder]);

  const fetchProjects = async () => {
    try {
      let query = supabase
        .from('projects_extended')
        .select('*');

      if (showActiveOnly) {
        query = query.eq('status', 'active');
      }

      const { data: projectsData, error } = await query.order('name');

      if (error) throw error;

      if (projectsData) {
        const projectsWithCounts = await Promise.all(
          projectsData.map(async (project) => {
            const { data: teamData } = await supabase
              .from('project_team_members')
              .select('*')
              .eq('project_id', project.id);

            const onboarded_resources = teamData?.filter(t => t.onboarded && !t.is_reserve).length || 0;
            const reserves = teamData?.filter(t => t.is_reserve).length || 0;

            return {
              ...project,
              project_lead: project.project_lead || '',
              project_manager: project.project_manager || '',
              pmo: project.pmo || '',
              onboarded_resources,
              reserves,
            };
          })
        );

        setProjects(projectsWithCounts);
      }
    } catch (err) {
      console.error('Error fetching projects:', err);
    } finally {
      setLoading(false);
    }
  };

  const filterAndSortProjects = () => {
    let result = [...projects];

    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      result = result.filter(
        (p) =>
          p.name.toLowerCase().includes(term) ||
          p.technologies.some((tech) => tech.toLowerCase().includes(term))
      );
    }

    result.sort((a, b) => {
      let aValue: any = a[sortField];
      let bValue: any = b[sortField];

      if (sortField === 'start_date' || sortField === 'end_date') {
        aValue = aValue ? new Date(aValue).getTime() : 0;
        bValue = bValue ? new Date(bValue).getTime() : 0;
      }

      if (aValue < bValue) return sortOrder === 'asc' ? -1 : 1;
      if (aValue > bValue) return sortOrder === 'asc' ? 1 : -1;
      return 0;
    });

    setFilteredProjects(result);
    setCurrentPage(1);
  };

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortOrder('asc');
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
        return 'bg-green-100 text-green-800';
      case 'amber':
        return 'bg-yellow-100 text-yellow-800';
      case 'red':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const SortIcon = ({ field }: { field: SortField }) => {
    if (sortField !== field) return null;
    return sortOrder === 'asc' ? (
      <ChevronUp className="w-4 h-4 inline ml-1" />
    ) : (
      <ChevronDown className="w-4 h-4 inline ml-1" />
    );
  };

  const totalPages = Math.ceil(filteredProjects.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const paginatedProjects = filteredProjects.slice(startIndex, startIndex + itemsPerPage);

  return (

 <div className="sticky top-0 z-40 bg-white">
<div className="relative px-4 sm:px-5 lg:px-6 pt-3 pb-3 border-b border-gray-200 shadow-sm">
      <div className="flex flex-col xl:flex-row xl:items-center xl:justify-between gap-3">
      
      {/* Left: Title + count */}
      <div className="min-w-0 xl:w-[28%]">
        <h2 className="text-lg sm:text-[24px] font-bold leading-tight" style={{ color: '#394253' }}>
          Projects Dashboard
        </h2>

        <p className="text-gray-600 mt-0.5 text-xs sm:text-sm leading-5">
            {filteredProjects.length} {showActiveOnly ? 'active ' : ''}
          {filteredProjects.length === 1 ? 'project' : 'projects'}
        </p>
      </div>

      {/* Center: Legend */}
      <div className="xl:w-[32%] xl:flex xl:justify-center">
        <div className="flex flex-wrap xl:flex-nowrap items-center gap-1.5 text-xs text-blue-700 leading-5">
          <span className="font-semibold text-blue-800 whitespace-nowrap">
            Health:
          </span>

          <span className="inline-block px-2 py-0.5 bg-green-100 text-green-800 rounded text-[10px] font-medium">
            GREEN
          </span>
          <span className="whitespace-nowrap text-xs">On Track</span>

          <span className="text-blue-400">|</span>

          <span className="inline-block px-2 py-0.5 bg-yellow-100 text-yellow-800 rounded text-[10px] font-medium">
            AMBER
          </span>
          <span className="whitespace-nowrap text-xs">At Risk</span>

          <span className="text-blue-400">|</span>

          <span className="inline-block px-2 py-0.5 bg-red-100 text-red-800 rounded text-[10px] font-medium">
            RED
          </span>
          <span className="whitespace-nowrap text-xs">Critical</span>
        </div>
      </div>

      {/* Right: Filters */}
      <div className="xl:w-[40%] flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-2 xl:justify-end">
        <div className="flex items-center gap-1 bg-gray-100 rounded-lg p-1 w-fit">
          <button
            onClick={() => setShowActiveOnly(true)}
            className={`px-3 py-1.5 rounded-md text-xs font-medium leading-5 transition-colors ${
              showActiveOnly
                ? 'bg-white text-gray-900 shadow-sm'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            Active
          </button>
          <button
            onClick={() => setShowActiveOnly(false)}
            className={`px-3 py-1.5 rounded-md text-xs font-medium leading-5 transition-colors ${
              !showActiveOnly
                ? 'bg-white text-gray-900 shadow-sm'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            All Projects
          </button>
        </div>

        <div className="relative w-full sm:w-auto sm:min-w-[220px] lg:min-w-[260px]">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            id="project-search"
            name="project-search"
            type="text"
            placeholder="Search by name or technology..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-9 pr-3 py-1.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 w-full text-xs leading-5"
          />
        </div>
      </div>
    </div>
  </div>
{/* </div> */}

    


    <div className="relative z-0 bg-white rounded-lg shadow-md overflow-hidden">
  {loading ? (
    <div className="flex justify-center items-center h-64">
      <p className="text-gray-500 text-sm">Loading projects...</p>
    </div>
  ) : filteredProjects.length === 0 ? (
    <div className="text-center py-12">
      <p className="text-gray-500 text-base">No projects available</p>
    </div>
  ) : (
    <div className="h-[calc(100vh-100px)] flex flex-col">
      {/* Scrollable table area */}
      <div className="flex-1 overflow-auto">
        <table className="w-full min-w-[1400px] border-separate border-spacing-0">
          <thead className="sticky top-0 z-20 bg-gray-50">
            <tr>
              <th className="px-4 py-2 text-left text-[10px]  font-semibold text-gray-700 uppercase tracking-wide bg-gray-50 border-b border-gray-200">
                S. No
              </th>
              <th
                className="px-4 py-2 text-left text-[10px]  font-semibold text-gray-700 uppercase tracking-wide cursor-pointer hover:bg-gray-100 bg-gray-50 border-b border-gray-200"
                onClick={() => handleSort('name')}
              >
                Project Name <SortIcon field="name" />
              </th>
              <th className="px-4 py-2 text-left text-[10px] font-semibold text-gray-700 uppercase tracking-wide bg-gray-50 border-b border-gray-200">
                Project Lead
              </th>
              <th className="px-4 py-2 text-left text-[10px] font-semibold text-gray-700 uppercase tracking-wide bg-gray-50 border-b border-gray-200">
                Project Manager
              </th>
              <th className="px-4 py-2 text-left text-[10px] font-semibold text-gray-700 uppercase tracking-wide bg-gray-50 border-b border-gray-200">
                PMO
              </th>
              <th className="px-4 py-2 text-left text-[10px] font-semibold text-gray-700 uppercase tracking-wide bg-gray-50 border-b border-gray-200">
                Onboarded
              </th>
              <th className="px-4 py-2 text-left text-[10px] font-semibold text-gray-700 uppercase tracking-wide bg-gray-50 border-b border-gray-200">
                Reserves
              </th>
              <th
                className="px-4 py-2 text-left text-[10px] font-semibold text-gray-700 uppercase tracking-wide cursor-pointer hover:bg-gray-100 bg-gray-50 border-b border-gray-200"
                onClick={() => handleSort('start_date')}
              >
                Start Date <SortIcon field="start_date" />
              </th>
              <th
                className="px-4 py-2 text-left text-[10px] font-semibold text-gray-700 uppercase tracking-wide cursor-pointer hover:bg-gray-100 bg-gray-50 border-b border-gray-200"
                onClick={() => handleSort('end_date')}
              >
                End Date <SortIcon field="end_date" />
              </th>
              <th
                className="px-4 py-2 text-left text-[10px] font-semibold text-gray-700 uppercase tracking-wide cursor-pointer hover:bg-gray-100 bg-gray-50 border-b border-gray-200"
                onClick={() => handleSort('current_sprint')}
              >
                Sprint <SortIcon field="current_sprint" />
              </th>
              <th className="px-4 py-2 text-left text-[10px] font-semibold text-gray-700 uppercase tracking-wide bg-gray-50 border-b border-gray-200">
                Health
              </th>
            </tr>
          </thead>

          <tbody className="bg-white divide-y divide-gray-200">
            {paginatedProjects.map((project, index) => (
              <tr key={project.id} className="hover:bg-gray-50 transition-colors">
                <td className="px-4 py-3 whitespace-nowrap text-xs text-gray-900">
                  {startIndex + index + 1}
                </td>

                <td className="px-4 py-2 whitespace-nowrap">
                  <button
                    onClick={() => onProjectClick(project.id)}
                    className="text-blue-600 hover:text-blue-800 font-medium text-[11px] hover:underline"
                  >
                    {project.name}
                  </button>
                </td>

                <td className="px-3 py-2 whitespace-nowrap text-[11px] text-gray-900">
                    {project.project_lead || '—'}
                </td>

                <td className="px-3 py-2 whitespace-nowrap text-[11px] text-gray-900">
                    {project.project_manager || '—'}
                </td>

                <td className="px-3 py-2 whitespace-nowrap text-[11px] text-gray-900">
                    {project.pmo || '—'}
                </td>

                <td className="px-3 py-2 whitespace-nowrap text-[11px] text-gray-900">
                    {project.onboarded_resources}
                </td>

                <td className="px-3 py-2 whitespace-nowrap text-[11px] text-gray-900">
                    {project.reserves}
                </td>

                <td className="px-3 py-2 whitespace-nowrap text-[11px] text-gray-900">
                    {formatDate(project.start_date)}
                </td>

                <td className="px-3 py-2 whitespace-nowrap text-[11px] text-gray-900">
                    {formatDate(project.end_date)}
                </td>

                <td className="px-3 py-2 whitespace-nowrap text-[11px] text-gray-900">
                     {project.current_sprint}
                </td>

                <td className="px-3 py-3 whitespace-nowrap">
                  <span
                    className={`inline-block px-2 py-0.5 text-[10px] font-semibold rounded ${getHealthColor(
                      project.health_status
                    )}`}
                  >
                    {project.health_status.toUpperCase()}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Fixed footer */}
      {totalPages > 1 && (
      <div className="shrink-0 px-4 py-2 bg-gray-50 border-t border-gray-200 flex items-center justify-between">
      <div className="text-[11px] text-gray-700">
              Showing {startIndex + 1} to {Math.min(startIndex + itemsPerPage, filteredProjects.length)} of{' '}
            {filteredProjects.length} projects
          </div>

          <div className="flex space-x-2">
            <button
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              disabled={currentPage === 1}
              className="px-2 py-0.5 text-[11px] border border-gray-300 rounded hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Previous
            </button>

            {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
              <button
                key={page}
                onClick={() => setCurrentPage(page)}
                className={`px-2 py-0.5 text-[11px] border rounded ${
                  currentPage === page
                    ? 'bg-blue-600 text-white border-blue-600'
                    : 'border-gray-300 hover:bg-gray-100'
                }`}
              >
                {page}
              </button>
            ))}

            <button
              onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
              disabled={currentPage === totalPages}
              className="px-2.5 py-1 text-xs border border-gray-300 rounded hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Next
            </button>
          </div>
        </div>
      )}
    </div>
  )}
</div>
    </div>
  );
}
