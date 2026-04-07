import { useEffect, useState } from 'react';
import { ArrowLeft, User, Mail, Briefcase, Award, Calendar } from 'lucide-react';
import { supabase } from '../lib/supabase';

interface ResourceDetails {
  id: string;
  emp_id: string;
  name: string;
  email: string;
  designation: string;
  practice_area: string;
  years_of_experience: number;
  status: string;
}

interface ProjectHistory {
  project_id: string;
  project_name: string;
  role: string;
  start_date: string;
  end_date: string | null;
  project_status: string;
  technologies: string[];
}

interface Certification {
  name: string;
  issuer: string;
  obtained_date: string;
}

export function ResourceProfile({
  resourceId,
  onBack,
  onProjectClick,
}: {
  resourceId: string;
  onBack: () => void;
  onProjectClick?: (projectId: string) => void;
}) {
  const [resource, setResource] = useState<ResourceDetails | null>(null);
  const [projectHistory, setProjectHistory] = useState<ProjectHistory[]>([]);
  const [certifications, setCertifications] = useState<Certification[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchResourceData();
  }, [resourceId]);

  const fetchResourceData = async () => {
    try {
      const { data: resourceData, error: resourceError } = await supabase
        .from('resources_extended')
        .select('*')
        .eq('id', resourceId)
        .maybeSingle();

      if (resourceError) throw resourceError;
      setResource(resourceData);

      const { data: projectHistoryData } = await supabase
        .from('resource_project_history')
        .select('*')
        .eq('resource_id', resourceId)
        .order('start_date', { ascending: false });

      if (projectHistoryData && projectHistoryData.length > 0) {
        const historyWithDetails = await Promise.all(
          projectHistoryData.map(async (history) => {
            const { data: projectData } = await supabase
              .from('projects_extended')
              .select('*')
              .eq('id', history.project_id)
              .maybeSingle();

            return {
              project_id: history.project_id,
              project_name: projectData?.name || 'Unknown Project',
              role: history.role,
              start_date: history.start_date || '',
              end_date: history.end_date,
              project_status: history.end_date ? 'completed' : (projectData?.status || 'active'),
              technologies: projectData?.technologies || [],
            };
          })
        );

        setProjectHistory(historyWithDetails);
      }

      const { data: certData } = await supabase
        .from('resource_certifications')
        .select('certifications(name, issuer), obtained_date')
        .eq('resource_id', resourceId);

      if (certData) {
        const certs = certData.map((c: any) => ({
          name: c.certifications?.name || '',
          issuer: c.certifications?.issuer || '',
          obtained_date: c.obtained_date || '',
        })).filter((c) => c.name);
        setCertifications(certs);
      }
    } catch (err) {
      console.error('Error fetching resource data:', err);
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

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <p className="text-gray-500">Loading resource profile...</p>
      </div>
    );
  }

  if (!resource) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-500 text-lg">Resource not found</p>
        <button onClick={onBack} className="mt-4 text-blue-600 hover:text-blue-800">
          Go Back
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center space-x-4">
        <button
          onClick={onBack}
          className="flex items-center space-x-2 text-gray-600 hover:text-gray-900"
        >
          <ArrowLeft className="w-5 h-5" />
          <span>Back to Resources</span>
        </button>
      </div>

      <div className="bg-white rounded-lg shadow-md p-6">
        <div className="flex items-start justify-between mb-6">
          <div className="flex items-center space-x-4">
            <div
              className="w-16 h-16 rounded-lg flex items-center justify-center text-white text-2xl font-bold"
              style={{ backgroundColor: '#394253' }}
            >
              {resource.name.split(' ').map(n => n[0]).join('').substring(0, 2)}
            </div>
            <div>
              <h1 className="text-3xl font-bold text-gray-800">{resource.name}</h1>
              <p className="text-lg text-gray-600 mt-1">{resource.designation}</p>
              <div className="mt-2">
                <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                  resource.status === 'active' ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'
                }`}>
                  {resource.status.charAt(0).toUpperCase() + resource.status.slice(1)}
                </span>
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-6 border-t border-gray-200">
          <div className="flex items-center space-x-3">
            <User className="w-5 h-5 text-gray-400" />
            <div>
              <p className="text-sm text-gray-500">Employee ID</p>
              <p className="text-sm font-medium text-gray-900">{resource.emp_id}</p>
            </div>
          </div>
          <div className="flex items-center space-x-3">
            <Mail className="w-5 h-5 text-gray-400" />
            <div>
              <p className="text-sm text-gray-500">Email</p>
              <p className="text-sm font-medium text-gray-900">{resource.email}</p>
            </div>
          </div>
          <div className="flex items-center space-x-3">
            <Briefcase className="w-5 h-5 text-gray-400" />
            <div>
              <p className="text-sm text-gray-500">Practice Area</p>
              <p className="text-sm font-medium text-gray-900">{resource.practice_area}</p>
            </div>
          </div>
          <div className="flex items-center space-x-3">
            <Calendar className="w-5 h-5 text-gray-400" />
            <div>
              <p className="text-sm text-gray-500">Experience</p>
              <p className="text-sm font-medium text-gray-900">{resource.years_of_experience.toFixed(1)} years</p>
            </div>
          </div>
          <div className="flex items-center space-x-3">
            <Briefcase className="w-5 h-5 text-gray-400" />
            <div>
              <p className="text-sm text-gray-500">Total Projects</p>
              <p className="text-sm font-medium text-gray-900">{projectHistory.length}</p>
            </div>
          </div>
          <div className="flex items-center space-x-3">
            <Award className="w-5 h-5 text-gray-400" />
            <div>
              <p className="text-sm text-gray-500">Certifications</p>
              <p className="text-sm font-medium text-gray-900">{certifications.length}</p>
            </div>
          </div>
        </div>
      </div>

      {certifications.length > 0 && (
        <div className="bg-white rounded-lg shadow-md p-6">
          <h2 className="text-xl font-bold text-gray-800 mb-4">Certifications</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {certifications.map((cert, index) => (
              <div key={index} className="flex items-start space-x-3 p-3 bg-green-50 rounded-lg">
                <Award className="w-5 h-5 text-green-600 mt-0.5" />
                <div>
                  <p className="font-semibold text-gray-900">{cert.name}</p>
                  <p className="text-sm text-gray-600">{cert.issuer}</p>
                  <p className="text-xs text-gray-500 mt-1">Obtained: {formatDate(cert.obtained_date)}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="bg-white rounded-lg shadow-md p-6">
        <h2 className="text-xl font-bold text-gray-800 mb-4">Project History ({projectHistory.length})</h2>

        {projectHistory.length === 0 ? (
          <div className="text-center py-8 text-gray-500">
            No project history found for this resource.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                    S. No
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                    Project Name
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                    Designation/Role
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                    Start Date
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                    End Date
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                    Technologies
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {projectHistory.map((project, index) => (
                  <tr key={project.project_id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {index + 1}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      {onProjectClick ? (
                        <button
                          onClick={() => onProjectClick(project.project_id)}
                          className="text-sm font-medium text-blue-600 hover:text-blue-800 hover:underline"
                        >
                          {project.project_name}
                        </button>
                      ) : (
                        <span className="text-sm font-medium text-gray-900">{project.project_name}</span>
                      )}
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-900">
                      {project.role}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {formatDate(project.start_date)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {formatDate(project.end_date)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`px-2 py-1 text-xs font-semibold rounded ${
                        project.project_status === 'active'
                          ? 'bg-green-100 text-green-800'
                          : 'bg-blue-100 text-blue-800'
                      }`}>
                        {project.project_status.charAt(0).toUpperCase() + project.project_status.slice(1)}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex flex-wrap gap-1">
                        {project.technologies.length > 0 ? (
                          project.technologies.slice(0, 3).map((tech, i) => (
                            <span
                              key={i}
                              className="inline-block px-2 py-1 text-xs font-medium bg-blue-100 text-blue-800 rounded"
                            >
                              {tech}
                            </span>
                          ))
                        ) : (
                          <span className="text-sm text-gray-400">—</span>
                        )}
                        {project.technologies.length > 3 && (
                          <span className="inline-block px-2 py-1 text-xs font-medium bg-gray-100 text-gray-600 rounded">
                            +{project.technologies.length - 3}
                          </span>
                        )}
                      </div>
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
