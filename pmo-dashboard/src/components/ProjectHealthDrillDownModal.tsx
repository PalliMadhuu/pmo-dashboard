import { useState, useEffect } from 'react';
import { X } from 'lucide-react';

interface Project {
  id: string;
  name: string;
  healthScore: number;
  monthlyData: { month: string; score: number }[];
}

interface ProjectHealthDrillDownModalProps {
  onClose: () => void;
}

const COLORS = ['#a78bfa', '#34d399', '#f87171', '#60a5fa', '#fbbf24'];

export function ProjectHealthDrillDownModal({ onClose }: ProjectHealthDrillDownModalProps) {
  const [projects, setProjects] = useState<Project[]>([]);
  const [dateRange, setDateRange] = useState('Jan - Dec 2024');

  useEffect(() => {
    const mockProjects: Project[] = [
      {
        id: '1',
        name: 'Citadel',
        healthScore: 91,
        monthlyData: [
          { month: 'Feb', score: 88 },
          { month: 'Apr', score: 89 },
          { month: 'Jun', score: 90 },
          { month: 'Jul', score: 91 },
          { month: 'Aug', score: 92 },
          { month: 'Oct', score: 91 },
          { month: 'Dec', score: 91 },
        ],
      },
      {
        id: '2',
        name: 'Apollo',
        healthScore: 86,
        monthlyData: [
          { month: 'Feb', score: 82 },
          { month: 'Apr', score: 84 },
          { month: 'Jun', score: 85 },
          { month: 'Jul', score: 86 },
          { month: 'Aug', score: 87 },
          { month: 'Oct', score: 86 },
          { month: 'Dec', score: 86 },
        ],
      },
      {
        id: '3',
        name: 'Epoch',
        healthScore: 85,
        monthlyData: [
          { month: 'Feb', score: 83 },
          { month: 'Apr', score: 84 },
          { month: 'Jun', score: 85 },
          { month: 'Jul', score: 85 },
          { month: 'Aug', score: 86 },
          { month: 'Oct', score: 85 },
          { month: 'Dec', score: 85 },
        ],
      },
      {
        id: '4',
        name: 'Beacon',
        healthScore: 76,
        monthlyData: [
          { month: 'Feb', score: 72 },
          { month: 'Apr', score: 74 },
          { month: 'Jun', score: 75 },
          { month: 'Jul', score: 76 },
          { month: 'Aug', score: 77 },
          { month: 'Oct', score: 76 },
          { month: 'Dec', score: 76 },
        ],
      },
      {
        id: '5',
        name: 'Delphi',
        healthScore: 72,
        monthlyData: [
          { month: 'Feb', score: 68 },
          { month: 'Apr', score: 70 },
          { month: 'Jun', score: 71 },
          { month: 'Jul', score: 72 },
          { month: 'Aug', score: 73 },
          { month: 'Oct', score: 72 },
          { month: 'Dec', score: 72 },
        ],
      },
    ];
    setProjects(mockProjects);
  }, []);

  const maxBarWidth = projects.length > 0 ? Math.max(...projects.map(p => p.healthScore)) : 100;
  const sortedProjects = [...projects].sort((a, b) => b.healthScore - a.healthScore);
  const topProject = sortedProjects[0];

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 rounded-2xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto border border-gray-700">
        <div className="sticky top-0 bg-gray-900/95 backdrop-blur-sm px-8 py-6 border-b border-gray-700 flex items-start justify-between z-10">
          <div>
            <div className="text-emerald-400 text-sm font-semibold tracking-wider mb-2">DRILL-DOWN</div>
            <h2 className="text-2xl font-bold text-white mb-1">Health — Project Breakdown</h2>
            <p className="text-gray-400 text-sm">{dateRange} · all {projects.length} projects</p>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-800 rounded-lg transition-colors text-gray-400 hover:text-white"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-8 space-y-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <div>
              <h3 className="text-lg font-semibold text-white mb-4">Comparative view</h3>
              <div className="space-y-3">
                {sortedProjects.map((project, index) => (
                  <div key={project.id} className="space-y-1">
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-gray-300">{project.name}</span>
                    </div>
                    <div className="relative h-10 bg-gray-800 rounded-lg overflow-hidden">
                      <div
                        className="absolute inset-y-0 left-0 rounded-lg transition-all duration-500"
                        style={{
                          width: `${(project.healthScore / maxBarWidth) * 100}%`,
                          backgroundColor: COLORS[index % COLORS.length],
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <h3 className="text-lg font-semibold text-white mb-4">Monthly trend per project</h3>
              <div className="relative h-64 bg-gray-800/50 rounded-lg p-4">
                <svg width="100%" height="100%" className="overflow-visible">
                  <defs>
                    {projects.map((project, idx) => (
                      <linearGradient key={`gradient-${project.id}`} id={`line-gradient-${idx}`} x1="0%" y1="0%" x2="0%" y2="100%">
                        <stop offset="0%" stopColor={COLORS[idx % COLORS.length]} stopOpacity="0.3" />
                        <stop offset="100%" stopColor={COLORS[idx % COLORS.length]} stopOpacity="0" />
                      </linearGradient>
                    ))}
                  </defs>

                  {projects.map((project, projectIdx) => {
                    const points = project.monthlyData.map((data, i) => {
                      const x = (i / (project.monthlyData.length - 1)) * 100;
                      const y = 100 - data.score;
                      return `${x},${y}`;
                    }).join(' ');

                    return (
                      <g key={project.id}>
                        <polyline
                          points={points}
                          fill="none"
                          stroke={COLORS[projectIdx % COLORS.length]}
                          strokeWidth="2.5"
                          vectorEffect="non-scaling-stroke"
                        />
                        {project.monthlyData.map((data, i) => {
                          const x = (i / (project.monthlyData.length - 1)) * 100;
                          const y = 100 - data.score;
                          return (
                            <circle
                              key={i}
                              cx={`${x}%`}
                              cy={`${y}%`}
                              r="3"
                              fill={COLORS[projectIdx % COLORS.length]}
                            />
                          );
                        })}
                      </g>
                    );
                  })}
                </svg>

                <div className="absolute bottom-2 left-4 right-4 flex justify-between text-xs text-gray-500">
                  <span>Feb</span>
                  <span>Apr</span>
                  <span>Jun</span>
                  <span>Jul</span>
                  <span>Aug</span>
                  <span>Oct</span>
                  <span>Dec</span>
                </div>

                <div className="absolute -bottom-8 left-4 right-4 flex flex-wrap gap-3 text-xs">
                  {projects.map((project, idx) => (
                    <div key={project.id} className="flex items-center gap-1.5">
                      <div
                        className="w-2 h-2 rounded-full"
                        style={{ backgroundColor: COLORS[idx % COLORS.length] }}
                      />
                      <span className="text-gray-400">{project.name}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4 pt-4">
            {sortedProjects.map((project, index) => (
              <div
                key={project.id}
                className="bg-gray-800/50 border border-gray-700 rounded-lg p-4 hover:bg-gray-800 transition-colors cursor-pointer"
              >
                <div className="flex items-center gap-2 mb-2">
                  <div
                    className="w-2 h-2 rounded-full"
                    style={{ backgroundColor: COLORS[index % COLORS.length] }}
                  />
                  <span className="text-gray-300 text-sm">{project.name}</span>
                  {project.id === topProject.id && (
                    <span className="ml-auto text-xs bg-emerald-500/20 text-emerald-400 px-2 py-0.5 rounded-full">TOP</span>
                  )}
                </div>
                <div className="text-3xl font-bold text-white">{project.healthScore}%</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
