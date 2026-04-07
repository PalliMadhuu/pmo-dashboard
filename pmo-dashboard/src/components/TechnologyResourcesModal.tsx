import { useEffect, useState } from 'react';
import { X, ChevronDown, ChevronUp } from 'lucide-react';
import { supabase } from '../lib/supabase';

interface Resource {
  id: string;
  emp_id: string;
  name: string;
  years_of_experience: number;
  proficiency_level: string;
}

interface TechnologyResourcesModalProps {
  technologyId: string;
  technologyName: string;
  onClose: () => void;
  onResourceSelect: (resourceId: string) => void;
}

type SortField = 'name' | 'years_of_experience' | 'proficiency_level';
type SortDirection = 'asc' | 'desc';

export function TechnologyResourcesModal({
  technologyId,
  technologyName,
  onClose,
  onResourceSelect
}: TechnologyResourcesModalProps) {
  const [resources, setResources] = useState<Resource[]>([]);
  const [loading, setLoading] = useState(true);
  const [sortField, setSortField] = useState<SortField>('name');
  const [sortDirection, setSortDirection] = useState<SortDirection>('asc');

  useEffect(() => {
    fetchResources();
  }, [technologyId]);

  useEffect(() => {
    sortResources();
  }, [sortField, sortDirection]);

  const fetchResources = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('resource_technologies')
        .select(`
          proficiency_level,
          resources_extended (
            id,
            emp_id,
            name,
            years_of_experience,
            status
          )
        `)
        .eq('technology_id', technologyId);

      if (error) throw error;

      const formattedResources = (data || [])
        .filter((item: any) => item.resources_extended?.status === 'active')
        .map((item: any) => ({
          id: item.resources_extended.id,
          emp_id: item.resources_extended.emp_id,
          name: item.resources_extended.name,
          years_of_experience: item.resources_extended.years_of_experience || 0,
          proficiency_level: item.proficiency_level,
        }));

      setResources(formattedResources);
    } catch (error) {
      console.error('Error fetching resources:', error);
    } finally {
      setLoading(false);
    }
  };

  const sortResources = () => {
    const sorted = [...resources].sort((a, b) => {
      let aValue: any = a[sortField];
      let bValue: any = b[sortField];

      if (sortField === 'name') {
        aValue = aValue.toLowerCase();
        bValue = bValue.toLowerCase();
      } else if (sortField === 'proficiency_level') {
        const levels = { beginner: 1, intermediate: 2, advanced: 3, expert: 4 };
        aValue = levels[aValue as keyof typeof levels] || 0;
        bValue = levels[bValue as keyof typeof levels] || 0;
      }

      if (aValue < bValue) return sortDirection === 'asc' ? -1 : 1;
      if (aValue > bValue) return sortDirection === 'asc' ? 1 : -1;
      return 0;
    });

    setResources(sorted);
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

  const getProficiencyBadgeColor = (level: string) => {
    const colors = {
      beginner: 'bg-gray-100 text-gray-800',
      intermediate: 'bg-blue-100 text-blue-800',
      advanced: 'bg-green-100 text-green-800',
      expert: 'bg-purple-100 text-purple-800',
    };
    return colors[level as keyof typeof colors] || 'bg-gray-100 text-gray-800';
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-xl max-w-4xl w-full max-h-[90vh] overflow-hidden">
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <div>
            <h2 className="text-xl font-bold text-gray-800">
              Resources with {technologyName}
            </h2>
            <p className="text-sm text-gray-600 mt-1">
              {resources.length} resource{resources.length !== 1 ? 's' : ''} found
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
              Loading resources...
            </div>
          ) : resources.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              No active resources found with this technology.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Emp ID
                    </th>
                    <th
                      className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100"
                      onClick={() => handleSort('name')}
                    >
                      Name <SortIcon field="name" />
                    </th>
                    <th
                      className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100"
                      onClick={() => handleSort('years_of_experience')}
                    >
                      Years of Experience <SortIcon field="years_of_experience" />
                    </th>
                    <th
                      className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100"
                      onClick={() => handleSort('proficiency_level')}
                    >
                      Proficiency Level <SortIcon field="proficiency_level" />
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {resources.map((resource) => (
                    <tr key={resource.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {resource.emp_id}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <button
                          onClick={() => {
                            onResourceSelect(resource.id);
                            onClose();
                          }}
                          className="text-sm font-medium text-blue-600 hover:text-blue-800 hover:underline"
                        >
                          {resource.name}
                        </button>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {resource.years_of_experience}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span
                          className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium capitalize ${getProficiencyBadgeColor(
                            resource.proficiency_level
                          )}`}
                        >
                          {resource.proficiency_level}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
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
