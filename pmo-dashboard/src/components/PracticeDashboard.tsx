import { useState, useEffect } from 'react';
import { Cloud, Brain, Database, Github, TestTube, ArrowLeft, User } from 'lucide-react';
import { supabase } from '../lib/supabase';

interface PracticeArea {
  id: string;
  name: string;
  count: number;
  icon: React.ElementType;
  color: string;
}

interface Resource {
  id: string;
  emp_id: string;
  name: string;
  email: string;
  years_of_experience: number;
  practice_start_date: string;
  technologies: string[];
}

const practiceAreas: PracticeArea[] = [
  {
    id: 'azure-apps',
    name: 'Azure Apps',
    count: 0,
    icon: Cloud,
    color: '#0078D4',
  },
  {
    id: 'ai',
    name: 'AI',
    count: 0,
    icon: Brain,
    color: '#FF6B6B',
  },
  {
    id: 'data',
    name: 'Data',
    count: 0,
    icon: Database,
    color: '#4ECDC4',
  },
  {
    id: 'open-source',
    name: 'Open Source',
    count: 0,
    icon: Github,
    color: '#95E1D3',
  },
  {
    id: 'qa',
    name: 'QA',
    count: 0,
    icon: TestTube,
    color: '#F38181',
  },
];

export function PracticeDashboard() {
  const [selectedPractice, setSelectedPractice] = useState<PracticeArea | null>(null);
  const [resources, setResources] = useState<Resource[]>([]);
  const [practiceCounts, setPracticeCounts] = useState<Record<string, number>>({});
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchPracticeCounts();
  }, []);

  useEffect(() => {
    if (selectedPractice) {
      fetchPracticeResources(selectedPractice.name);
    }
  }, [selectedPractice]);

  const fetchPracticeCounts = async () => {
    const { data, error } = await supabase
      .from('resources_extended')
      .select('practice_area')
      .eq('status', 'active');

    if (!error && data) {
      const counts: Record<string, number> = {};
      data.forEach((item) => {
        const area = item.practice_area || 'General';
        counts[area] = (counts[area] || 0) + 1;
      });
      setPracticeCounts(counts);
    }
  };

  const fetchPracticeResources = async (practiceName: string) => {
    setLoading(true);
    const { data: resourcesData, error } = await supabase
      .from('resources_extended')
      .select(`
        id,
        emp_id,
        name,
        email,
        years_of_experience,
        practice_start_date
      `)
      .eq('practice_area', practiceName)
      .eq('status', 'active')
      .order('name');

    if (!error && resourcesData) {
      const resourcesWithTech = await Promise.all(
        resourcesData.map(async (resource) => {
          const { data: techData } = await supabase
            .from('resource_technologies')
            .select('technology_id, technologies(name)')
            .eq('resource_id', resource.id)
            .limit(5);

          const technologies = techData?.map((t: any) => t.technologies?.name).filter(Boolean) || [];

          return {
            ...resource,
            technologies,
          };
        })
      );

      setResources(resourcesWithTech);
    }
    setLoading(false);
  };

  const handlePracticeClick = (practice: PracticeArea) => {
    setSelectedPractice(practice);
  };

  const handleBack = () => {
    setSelectedPractice(null);
    setResources([]);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      year: 'numeric',
    });
  };

  if (selectedPractice) {
    const Icon = selectedPractice.icon;
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <button
              onClick={handleBack}
              className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <ArrowLeft className="w-5 h-5" style={{ color: '#394253' }} />
            </button>
            <div className="flex items-center space-x-3">
              <div
                className="w-12 h-12 rounded-lg flex items-center justify-center"
                style={{ backgroundColor: `${selectedPractice.color}20` }}
              >
                <Icon className="w-6 h-6" style={{ color: selectedPractice.color }} />
              </div>
              <div>
                <h2 className="text-2xl font-bold" style={{ color: '#394253' }}>
                  {selectedPractice.name}
                </h2>
                <p className="text-gray-600">
                  {resources.length} {resources.length === 1 ? 'Resource' : 'Resources'}
                </p>
              </div>
            </div>
          </div>
        </div>

        {loading ? (
          <div className="text-center py-12">
            <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900"></div>
          </div>
        ) : (
          <div className="bg-white rounded-lg shadow overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50 border-b border-gray-200">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Emp ID
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Name
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Technologies Known
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Years of Experience
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      In Practice Since
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {resources.map((resource) => (
                    <tr key={resource.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {resource.emp_id}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                        {resource.name}
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex flex-wrap gap-1">
                          {resource.technologies.length > 0 ? (
                            resource.technologies.map((tech, techIdx) => (
                              <span
                                key={techIdx}
                                className="inline-flex items-center px-2 py-1 rounded text-xs font-medium bg-blue-100 text-blue-800"
                              >
                                {tech}
                              </span>
                            ))
                          ) : (
                            <span className="text-sm text-gray-400">—</span>
                          )}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {Math.round(resource.years_of_experience)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {formatDate(resource.practice_start_date)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    );
  }

  const updatedPracticeAreas = practiceAreas.map((practice) => ({
    ...practice,
    count: practiceCounts[practice.name] || 0,
  }));

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold" style={{ color: '#394253' }}>
          Practice Areas
        </h2>
        <p className="text-gray-600 mt-1">Resource distribution across practice areas</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {updatedPracticeAreas.map((practice) => {
          const Icon = practice.icon;
          return (
            <div
              key={practice.id}
              onClick={() => handlePracticeClick(practice)}
              className="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition-all duration-200 cursor-pointer border-l-4"
              style={{ borderLeftColor: practice.color }}
            >
              <div className="flex items-center justify-between mb-4">
                <div
                  className="w-12 h-12 rounded-lg flex items-center justify-center"
                  style={{ backgroundColor: `${practice.color}20` }}
                >
                  <Icon className="w-6 h-6" style={{ color: practice.color }} />
                </div>
                <div className="text-right">
                  <div className="text-3xl font-bold" style={{ color: '#394253' }}>
                    {practice.count}
                  </div>
                  <div className="text-xs text-gray-500 mt-1">Resources</div>
                </div>
              </div>
              <h3 className="text-lg font-semibold" style={{ color: '#394253' }}>
                {practice.name}
              </h3>
            </div>
          );
        })}
      </div>
    </div>
  );
}
