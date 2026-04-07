import { useEffect, useState } from 'react';
import { Search, ChevronDown, ChevronUp, BarChart3 } from 'lucide-react';
import { supabase } from '../lib/supabase';

interface Resource {
  id: string;
  emp_id: string;
  name: string;
  designation: string;
  practice_area: string;
  years_of_experience: number;
  technologies: { name: string; id: string }[];
  certifications: { name: string; id: string }[];
  project_count: number;
}

interface ResourceDashboardProps {
  onResourceSelect: (resourceId: string) => void;
  onViewProjects: (resourceId: string, resourceName: string) => void;
  onViewTechnology: (technologyId: string, technologyName: string) => void;
  onViewCertification: (certificationId: string, certificationName: string) => void;
  onViewMetrics: (resourceId: string, resourceName: string) => void;
}

type SortField = 'name' | 'years_of_experience' | 'project_count';
type SortDirection = 'asc' | 'desc';

export function ResourceDashboard({
  onResourceSelect,
  onViewProjects,
  onViewTechnology,
  onViewCertification,
  onViewMetrics
}: ResourceDashboardProps) {
  const [resources, setResources] = useState<Resource[]>([]);
  const [filteredResources, setFilteredResources] = useState<Resource[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [sortField, setSortField] = useState<SortField>('name');
  const [sortDirection, setSortDirection] = useState<SortDirection>('asc');
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  useEffect(() => {
    fetchResources();
  }, []);

  useEffect(() => {
    filterAndSortResources();
  }, [resources, searchTerm, sortField, sortDirection]);

  const fetchResources = async () => {
    setLoading(true);
    try {
      const { data: resourcesData, error: resourcesError } = await supabase
        .from('resources_extended')
        .select('*')
        .eq('status', 'active')
        .order('name');

      if (resourcesError) throw resourcesError;

      const resourcesWithDetails = await Promise.all(
        (resourcesData || []).map(async (resource) => {
          const { data: techData } = await supabase
            .from('resource_technologies')
            .select('technology_id, technologies(id, name)')
            .eq('resource_id', resource.id);

          const { data: certData } = await supabase
            .from('resource_certifications')
            .select('certification_id, certifications(id, name)')
            .eq('resource_id', resource.id);

          const { data: projectData } = await supabase
            .from('resource_project_history')
            .select('project_id')
            .eq('resource_id', resource.id);

          const technologies = (techData || [])
            .map((t: any) => ({
              id: t.technologies?.id || '',
              name: t.technologies?.name || ''
            }))
            .filter((t) => t.name);

          const certifications = (certData || [])
            .map((c: any) => ({
              id: c.certifications?.id || '',
              name: c.certifications?.name || ''
            }))
            .filter((c) => c.name);

          return {
            id: resource.id,
            emp_id: resource.emp_id,
            name: resource.name,
            designation: resource.designation || 'Software Engineer',
            practice_area: resource.practice_area || 'General',
            years_of_experience: resource.years_of_experience || 0,
            technologies,
            certifications,
            project_count: projectData?.length || 0,
          };
        })
      );

      setResources(resourcesWithDetails);
    } catch (error) {
      console.error('Error fetching resources:', error);
    } finally {
      setLoading(false);
    }
  };

  const filterAndSortResources = () => {
    let filtered = [...resources];

    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      filtered = filtered.filter(
        (resource) =>
          resource.name.toLowerCase().includes(term) ||
          resource.emp_id.toLowerCase().includes(term) ||
          resource.technologies.some((t) => t.name.toLowerCase().includes(term)) ||
          resource.certifications.some((c) => c.name.toLowerCase().includes(term))
      );
    }

    filtered.sort((a, b) => {
      let aValue: any = a[sortField];
      let bValue: any = b[sortField];

      if (sortField === 'name') {
        aValue = aValue.toLowerCase();
        bValue = bValue.toLowerCase();
      }

      if (aValue < bValue) return sortDirection === 'asc' ? -1 : 1;
      if (aValue > bValue) return sortDirection === 'asc' ? 1 : -1;
      return 0;
    });

    setFilteredResources(filtered);
    setCurrentPage(1);
  };

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDirection('asc');
    }
  };

  const SortIcon = ({ field }: { field: SortField }) => {
    if (sortField !== field) return null;
    return sortDirection === 'asc' ? (
      <ChevronUp className="w-4 h-4 inline ml-1" />
    ) : (
      <ChevronDown className="w-4 h-4 inline ml-1" />
    );
  };

  const totalPages = Math.ceil(filteredResources.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const currentResources = filteredResources.slice(startIndex, endIndex);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-gray-500">Loading resources...</div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="sticky top-0 z-20 bg-white -mx-3 sm:-mx-6 lg:-mx-8 -mt-4 sm:-mt-6 px-3 sm:px-6 lg:px-8 pt-4 sm:pt-6 pb-4 border-b border-gray-100 shadow-sm flex flex-col gap-4">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-bold text-gray-800">Resource Dashboard</h2>
          <div className="text-sm text-gray-600">
            Total Resources: {filteredResources.length}
          </div>
        </div>

        <div className="flex items-center space-x-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
            <input
              type="text"
              placeholder="Search by name, emp ID, technology, or certification..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </div>
      </div>

      {filteredResources.length === 0 ? (
        <div className="bg-white rounded-lg shadow p-8 text-center text-gray-500">
          {searchTerm
            ? 'No resources found matching your search criteria.'
            : 'No resources available.'}
        </div>
      ) : (
        <>
          <div className="bg-white rounded-lg shadow overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50 border-b border-gray-200">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                      S. No
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                      Emp ID
                    </th>
                    <th
                      className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider cursor-pointer hover:bg-gray-100"
                      onClick={() => handleSort('name')}
                    >
                      Name <SortIcon field="name" />
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                      Designation
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                      Practice
                    </th>
                    <th
                      className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider cursor-pointer hover:bg-gray-100"
                      onClick={() => handleSort('years_of_experience')}
                    >
                      Experience <SortIcon field="years_of_experience" />
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                      Technologies
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                      Certifications
                    </th>
                    <th
                      className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider cursor-pointer hover:bg-gray-100"
                      onClick={() => handleSort('project_count')}
                    >
                      Projects <SortIcon field="project_count" />
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {currentResources.map((resource, index) => (
                    <tr key={resource.id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {startIndex + index + 1}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {resource.emp_id}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <button
                          onClick={() => onResourceSelect(resource.id)}
                          className="text-sm font-medium text-blue-600 hover:text-blue-800 hover:underline"
                        >
                          {resource.name}
                        </button>
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-900">
                        {resource.designation}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {resource.practice_area}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {resource.years_of_experience.toFixed(1)} years
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex flex-wrap gap-1">
                          {resource.technologies.length > 0 ? (
                            resource.technologies.slice(0, 3).map((tech) => (
                              <span
                                key={tech.id}
                                className="inline-block px-2 py-1 text-xs font-medium bg-blue-100 text-blue-800 rounded"
                              >
                                {tech.name}
                              </span>
                            ))
                          ) : (
                            <span className="text-sm text-gray-400">—</span>
                          )}
                          {resource.technologies.length > 3 && (
                            <span className="inline-block px-2 py-1 text-xs font-medium bg-gray-100 text-gray-600 rounded">
                              +{resource.technologies.length - 3}
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex flex-wrap gap-1">
                          {resource.certifications.length > 0 ? (
                            resource.certifications.slice(0, 2).map((cert) => (
                              <span
                                key={cert.id}
                                className="inline-block px-2 py-1 text-xs font-medium bg-green-100 text-green-800 rounded"
                              >
                                {cert.name}
                              </span>
                            ))
                          ) : (
                            <span className="text-sm text-gray-400">—</span>
                          )}
                          {resource.certifications.length > 2 && (
                            <span className="inline-block px-2 py-1 text-xs font-medium bg-gray-100 text-gray-600 rounded">
                              +{resource.certifications.length - 2}
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {resource.project_count}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {totalPages > 1 && (
            <div className="flex items-center justify-between bg-white px-6 py-3 rounded-lg shadow">
              <div className="text-sm text-gray-700">
                Showing {startIndex + 1} to {Math.min(endIndex, filteredResources.length)} of{' '}
                {filteredResources.length} resources
              </div>
              <div className="flex space-x-2">
                <button
                  onClick={() => setCurrentPage(currentPage - 1)}
                  disabled={currentPage === 1}
                  className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Previous
                </button>
                <div className="flex space-x-1">
                  {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                    <button
                      key={page}
                      onClick={() => setCurrentPage(page)}
                      className={`px-4 py-2 text-sm font-medium rounded-md ${
                        currentPage === page
                          ? 'bg-blue-600 text-white'
                          : 'text-gray-700 bg-white border border-gray-300 hover:bg-gray-50'
                      }`}
                    >
                      {page}
                    </button>
                  ))}
                </div>
                <button
                  onClick={() => setCurrentPage(currentPage + 1)}
                  disabled={currentPage === totalPages}
                  className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Next
                </button>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
