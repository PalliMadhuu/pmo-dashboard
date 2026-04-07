import { useEffect, useState } from 'react';
import { Briefcase, Mail, FolderKanban } from 'lucide-react';
import { supabase } from '../lib/supabase';

interface Resource {
  id: string;
  name: string;
  email: string;
  status: string;
  project_id: string | null;
  created_at: string;
  project_name?: string;
}

export function ResourcesList() {
  const [resources, setResources] = useState<Resource[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchResources();
  }, []);

  const fetchResources = async () => {
    try {
      const { data: resourcesData, error } = await supabase
        .from('resources_extended')
        .select('*')
        .eq('status', 'active')
        .order('name');

      if (error) throw error;

      if (resourcesData) {
        const resourcesWithProjects = await Promise.all(
          resourcesData.map(async (resource) => {
            if (resource.project_id) {
              const { data: projectData } = await supabase
                .from('projects_extended')
                .select('name')
                .eq('id', resource.project_id)
                .maybeSingle();

              return {
                ...resource,
                project_name: projectData?.name,
              };
            }
            return resource;
          })
        );

        // Sort to put Adam Tucker at the top
        const sortedResources = resourcesWithProjects.sort((a, b) => {
          if (a.name === 'Adam Tucker') return -1;
          if (b.name === 'Adam Tucker') return 1;
          return a.name.localeCompare(b.name);
        });

        setResources(sortedResources);
      }
    } catch (err) {
      console.error('Error fetching resources:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <div className="mb-6">
        <h2 className="text-2xl font-bold mb-2" style={{ color: '#394253' }}>
          Active Resources
        </h2>
        <p className="text-gray-600">Total: {resources.length} active resources</p>
      </div>

      {loading ? (
        <div className="flex justify-center items-center h-64">
          <p className="text-gray-500">Loading resources...</p>
        </div>
      ) : resources.length === 0 ? (
        <div className="bg-white rounded-lg shadow-md p-12 text-center">
          <Briefcase className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <p className="text-gray-500 text-lg">No active resources found</p>
        </div>
      ) : (
        <div className="bg-white rounded-lg shadow-md overflow-hidden">
          <table className="min-w-full divide-y divide-gray-200">
            <thead style={{ backgroundColor: '#394253' }}>
              <tr>
                <th className="px-6 py-4 text-left text-xs font-semibold text-white uppercase tracking-wider">
                  Name
                </th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-white uppercase tracking-wider">
                  Email
                </th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-white uppercase tracking-wider">
                  Project
                </th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-white uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-white uppercase tracking-wider">
                  Added On
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {resources.map((resource) => (
                <tr key={resource.id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      <div
                        className="w-8 h-8 rounded-lg flex items-center justify-center mr-3"
                        style={{ backgroundColor: '#394253' }}
                      >
                        <Briefcase className="w-4 h-4 text-white" />
                      </div>
                      <div className="text-sm font-semibold text-gray-900">{resource.name}</div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center text-sm text-gray-600">
                      <Mail className="w-4 h-4 mr-2" />
                      {resource.email}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    {resource.project_name ? (
                      <div className="flex items-center text-sm text-gray-900">
                        <FolderKanban className="w-4 h-4 mr-2 text-gray-500" />
                        {resource.project_name}
                      </div>
                    ) : (
                      <span className="text-sm text-gray-400 italic">No project assigned</span>
                    )}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className="inline-flex px-3 py-1 rounded-full text-xs font-semibold bg-green-100 text-green-800">
                      Active
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                    {new Date(resource.created_at).toLocaleDateString()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
