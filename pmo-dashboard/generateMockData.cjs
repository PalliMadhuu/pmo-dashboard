const fs = require('fs');

const generateTimeSeriesMetrics = (projectId, startYear, startMonth, count) => {
  const metrics = [];
  let currentYear = startYear;
  let currentMonth = startMonth;
  for (let i = 0; i < count; i++) {
    const dateStr = `${currentYear}-${String(currentMonth).padStart(2, '0')}-01`;
    metrics.push({
      id: `pm_${projectId}_${i}`,
      project_id: projectId,
      metric_date: dateStr,
      health_score: 75 + Math.floor(Math.random() * 20),
      utilization_percentage: 80 + Math.floor(Math.random() * 15),
      velocity_percentage: 70 + Math.floor(Math.random() * 30),
      defect_count: Math.floor(Math.random() * 15),
      sp_delivered: 20 + Math.floor(Math.random() * 20),
      created_at: `${dateStr}T00:00:00Z`
    });
    currentMonth++;
    if (currentMonth > 12) {
      currentMonth = 1;
      currentYear++;
    }
  }
  return metrics;
};

const data = {
  clients: [
    { id: 'c1', name: 'Acme Corp', email: 'contact@acme.com', status: 'active', created_at: '2023-01-01T00:00:00Z', url: 'acme.com', onboarding_date: '2023-01-01T00:00:00Z' },
    { id: 'c2', name: 'Globex UI', email: 'hello@globex.com', status: 'active', created_at: '2023-02-15T00:00:00Z', url: 'globex.com', onboarding_date: '2023-02-15T00:00:00Z' },
    { id: 'c3', name: 'Initech', email: 'info@initech.com', status: 'active', created_at: '2024-05-10T00:00:00Z', url: 'initech.com', onboarding_date: '2024-05-10T00:00:00Z' },
    { id: 'c4', name: 'Umbrella Corp', email: 'contact@umbrella.com', status: 'active', created_at: '2025-01-20T00:00:00Z', url: 'umbrella.com', onboarding_date: '2025-01-20T00:00:00Z' }
  ],
  projects: [
    { id: 'p1', client_id: 'c1', name: 'Acme Web App', status: 'active', created_at: '2024-01-10T00:00:00Z', health_status: 'green', current_sprint: 10, project_lead: 'r1', project_manager: 'r2', pmo: 'r3' },
    { id: 'p2', client_id: 'c2', name: 'Globex Mobile', status: 'active', created_at: '2024-03-01T00:00:00Z', health_status: 'amber', current_sprint: 12 },
    { id: 'p3', client_id: 'c3', name: 'Initech Refactor', status: 'active', created_at: '2025-01-01T00:00:00Z', health_status: 'green', current_sprint: 4 },
    { id: 'p4', client_id: 'c4', name: 'Umbrella Security', status: 'active', created_at: '2025-06-01T00:00:00Z', health_status: 'red', current_sprint: 2 },
    { id: 'p5', client_id: 'c1', name: 'Acme ML Pipeline', status: 'active', created_at: '2025-08-01T00:00:00Z', health_status: 'amber', current_sprint: 5 }
  ],
  projects_extended: [
    { id: 'p1', client_id: 'c1', name: 'Acme Web App', status: 'active', start_date: '2024-01-10', end_date: null, current_sprint: 10, health_status: 'green', avg_utilization: 85, technologies: ['React', 'Node.js'], created_at: '2024-01-10T00:00:00Z' },
    { id: 'p2', client_id: 'c2', name: 'Globex Mobile', status: 'active', start_date: '2024-03-01', end_date: null, current_sprint: 12, health_status: 'amber', avg_utilization: 95, technologies: ['React Native'], created_at: '2024-03-01T00:00:00Z' },
    { id: 'p3', client_id: 'c3', name: 'Initech Refactor', status: 'active', start_date: '2025-01-01', end_date: null, current_sprint: 4, health_status: 'green', avg_utilization: 88, technologies: ['Vue', 'Spring Boot'], created_at: '2025-01-01T00:00:00Z' },
    { id: 'p4', client_id: 'c4', name: 'Umbrella Security', status: 'active', start_date: '2025-06-01', end_date: null, current_sprint: 2, health_status: 'red', avg_utilization: 92, technologies: ['Java', 'C++'], created_at: '2025-06-01T00:00:00Z' },
    { id: 'p5', client_id: 'c1', name: 'Acme ML Pipeline', status: 'active', start_date: '2025-08-01', end_date: null, current_sprint: 5, health_status: 'amber', avg_utilization: 90, technologies: ['Python', 'TensorFlow'], created_at: '2025-08-01T00:00:00Z' }
  ],
  project_metrics: [
    // Today is 2026. Ensure overlapping dates up to mid 2026!
    ...generateTimeSeriesMetrics('p1', 2025, 1, 24),
    ...generateTimeSeriesMetrics('p2', 2025, 3, 22),
    ...generateTimeSeriesMetrics('p3', 2025, 5, 12),
    ...generateTimeSeriesMetrics('p4', 2025, 12, 8),
    ...generateTimeSeriesMetrics('p5', 2026, 1, 6),
  ],
  resources: Array.from({ length: 45 }, (_, i) => ({
    id: `r${i+1}`,
    name: `Resource ${i+1}`,
    email: `resource${i+1}@example.com`,
    role: i % 5 === 0 ? 'manager' : i % 3 === 0 ? 'qa' : 'developer',
    status: 'active',
    billable_status: i % 4 === 0 ? 'non-billable' : 'billable',
    practice_area: i % 2 === 0 ? 'Engineering' : 'QA',
    designation: ['Associate Software Engineer', 'Software Engineer', 'Lead Software Engineer', 'Associate Project Manager', 'Project Manager', 'Technical Manager', 'Senior Technical Manager'][i % 7]
  })),
  resources_extended: Array.from({ length: 45 }, (_, i) => ({
    id: `r${i+1}`,
    name: `Resource ${i+1}`,
    email: `resource${i+1}@example.com`,
    role: i % 5 === 0 ? 'manager' : i % 3 === 0 ? 'qa' : 'developer',
    status: 'active',
    billable_status: i % 4 === 0 ? 'non-billable' : 'billable',
    practice_area: i % 2 === 0 ? 'Engineering' : 'QA',
    designation: ['Associate Software Engineer', 'Software Engineer', 'Lead Software Engineer', 'Associate Project Manager', 'Project Manager', 'Technical Manager', 'Senior Technical Manager'][i % 7],
    total_projects: Math.floor(Math.random() * 3) + 1,
    current_allocation: 100,
    join_date: '2024-01-01'
  })),
  resource_technologies: [],
  resource_certifications: [],
  resource_project_history: Array.from({ length: 45 }, (_, i) => ({
    id: `rph${i+1}`,
    resource_id: `r${i+1}`,
    project_id: `p${(i % 5) + 1}`,
    role: 'Member',
    start_date: '2024-01-01',
    end_date: null,
    allocation_percentage: 100
  })),
  project_sprints: [],
  project_applications: [
    { id: 'pa1', project_id: 'p1', name: 'Web Portal', description: 'Main web client portal' },
    { id: 'pa2', project_id: 'p2', name: 'iOS App', description: 'Native iOS application' }
  ],
  project_team_members: Array.from({length: 45}, (_, i) => ({
    id: `ptm${i+1}`,
    project_id: `p${(i % 5) + 1}`,
    resource_id: `r${i+1}`,
    role: 'developer',
    allocation_percentage: 100,
    onboarded: true,
    is_reserve: false
  })),
  client_pocs: [
    { id: 'cp1', client_id: 'c1', project_id: 'p1', name: 'Dave Client', role: 'Product Owner', email: 'dave@acme.com' }
  ],
  project_risks_issues: [
    { id: 'pri1', project_id: 'p1', type: 'risk', description: 'Dependency delay', severity: 'medium', owner: 'Bob Jones', status: 'open' }
  ],
  defects: Array.from({length: 50}, (_, i) => ({
    id: `d${i+1}`,
    project_id: `p${(i % 5) + 1}`,
    title: `Sample Defect ${i+1}`,
    description: `Defect description ${i+1}`,
    status: i % 3 === 0 ? 'closed' : 'open',
    severity: i % 4 === 0 ? 'high' : i % 2 === 0 ? 'medium' : 'low',
    priority: i % 4 === 0 ? 'high' : 'medium',
    environment: 'production',
    found_on: `2026-${String(Math.floor(Math.random() * 4) + 1).padStart(2, '0')}-15`,
    metric_date: `2026-${String(Math.floor(Math.random() * 4) + 1).padStart(2, '0')}-15`,
    story_points: Math.floor(Math.random() * 5) + 1
  }))
};

fs.writeFileSync('src/lib/mockData.ts', "export const mockData: Record<string, any[]> = " + JSON.stringify(data, null, 2) + ";\n");
console.log('mockData.ts generated with 2026 real dates!');
