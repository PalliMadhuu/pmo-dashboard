import { useState, useEffect } from 'react';
import { ResourcesByPracticeChart } from './ResourcesByPracticeChart';
import { ResourcesByDesignationChart } from './ResourcesByDesignationChart';
import { ResourcesByClientChart } from './ResourcesByClientChart';
import { supabase } from '../lib/supabase';

interface ResourcesAnalyticsViewProps {
  startDate: string;
  endDate: string;
}

export function ResourcesAnalyticsView({ startDate, endDate }: ResourcesAnalyticsViewProps) {
  const [totalResources, setTotalResources] = useState(0);
  const [totalProjects, setTotalProjects] = useState(0);
  const [billablePercentage, setBillablePercentage] = useState(0);
  const [nonBillablePercentage, setNonBillablePercentage] = useState(0);

  const [practiceData, setPracticeData] = useState<any[]>([]);
  const [designationData, setDesignationData] = useState<any[]>([]);
  const [clientData, setClientData] = useState<any[]>([]);

  useEffect(() => {
    fetchResourceData();
  }, [startDate, endDate]);

  async function fetchResourceData() {
    try {
      const { data: resources, error: resourcesError } = await supabase
        .from('resources_extended')
        .select('*');

      const { data: projects, error: projectsError } = await supabase
        .from('projects_extended')
        .select('*');

      if (resourcesError || projectsError) {
        console.error('Error fetching data:', resourcesError || projectsError);
        return;
      }

      if (!resources || !projects) return;

      setTotalResources(resources.length);
      setTotalProjects(projects.length);

      const billableCount = resources.filter(r => r.billable_status === 'Onboarded').length;
      const nonBillableCount = resources.filter(r => r.billable_status === 'Reserves').length;

      setBillablePercentage(Math.round((billableCount / resources.length) * 100));
      setNonBillablePercentage(Math.round((nonBillableCount / resources.length) * 100));

      const practiceGroups = resources.reduce((acc: any, r) => {
        const practice = r.practice_area || 'Unknown';
        if (!acc[practice]) acc[practice] = { billable: 0, nonBillable: 0 };
        if (r.billable_status === 'Onboarded') acc[practice].billable++;
        else acc[practice].nonBillable++;
        return acc;
      }, {});

      const practiceArray = Object.entries(practiceGroups)
        .map(([practice, counts]: [string, any]) => ({
          practice,
          billable: counts.billable,
          nonBillable: counts.nonBillable,
        }))
        .sort((a, b) => (b.billable + b.nonBillable) - (a.billable + a.nonBillable))
        .slice(0, 6);
      setPracticeData(practiceArray);

      const designationGroups = resources.reduce((acc: any, r) => {
        const designation = r.designation || 'Unknown';
        if (!acc[designation]) acc[designation] = { billable: 0, nonBillable: 0 };
        if (r.billable_status === 'Y') acc[designation].billable++;
        else acc[designation].nonBillable++;
        return acc;
      }, {});

      const designationArray = Object.entries(designationGroups)
        .map(([designation, counts]: [string, any]) => ({
          designation,
          billable: counts.billable,
          nonBillable: counts.nonBillable,
        }))
        .sort((a, b) => (b.billable + b.nonBillable) - (a.billable + a.nonBillable));
      setDesignationData(designationArray);

      const { data: projectHistory } = await supabase
        .from('resource_project_history')
        .select('resource_id, project_id');

      const { data: clients } = await supabase
        .from('clients')
        .select('id, name');

      const clientGroups: any = {};

      if (projectHistory && clients) {
        projectHistory.forEach((ph: any) => {
          const resource = resources.find(r => r.id === ph.resource_id);
          const project = projects.find(p => p.id === ph.project_id);

          if (resource && project && project.client_id) {
            const clientObj = clients.find(c => c.id === project.client_id);
            const clientName = clientObj?.name || 'Unknown';

            if (!clientGroups[clientName]) clientGroups[clientName] = { billable: 0, nonBillable: 0 };
            if (resource.billable_status === 'Onboarded') clientGroups[clientName].billable++;
            else clientGroups[clientName].nonBillable++;
          }
        });
      }

      const clientArray = Object.entries(clientGroups)
        .map(([client, counts]: [string, any]) => ({
          client,
          billable: counts.billable,
          nonBillable: counts.nonBillable,
        }))
        .sort((a, b) => (b.billable + b.nonBillable) - (a.billable + a.nonBillable))
        .slice(0, 10);
      setClientData(clientArray);

    } catch (error) {
      console.error('Error in fetchResourceData:', error);
    }
  }

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <div className="rounded-lg p-6 text-center" style={{ backgroundColor: '#1a1f2e' }}>
          <div className="text-5xl font-bold text-white mb-2">{totalResources}</div>
          <div className="text-gray-400">Total Resources</div>
        </div>

        <div className="rounded-lg p-6 text-center" style={{ backgroundColor: '#1a1f2e' }}>
          <div className="text-5xl font-bold text-white mb-2">{totalProjects}</div>
          <div className="text-gray-400">Total Projects</div>
        </div>

        <div className="rounded-lg p-6" style={{ backgroundColor: '#1a1f2e' }}>
          <div className="text-sm text-gray-400 mb-3">Resources</div>
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="text-lg text-gray-400">Onboarded</span>
              </div>
              <span className="text-2xl font-bold" style={{ color: '#3b82f6' }}>{billablePercentage}%</span>
            </div>
            <div className="w-full rounded-full h-3" style={{ backgroundColor: '#2a3342' }}>
              <div
                className="h-3 rounded-full"
                style={{ width: `${billablePercentage}%`, backgroundColor: '#3b82f6' }}
              />
            </div>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="text-lg text-gray-400">Reserves</span>
              </div>
              <span className="text-2xl font-bold" style={{ color: '#1e40af' }}>{nonBillablePercentage}%</span>
            </div>
            <div className="w-full rounded-full h-3" style={{ backgroundColor: '#2a3342' }}>
              <div
                className="h-3 rounded-full"
                style={{ width: `${nonBillablePercentage}%`, backgroundColor: '#1e40af' }}
              />
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <ResourcesByPracticeChart data={practiceData} />
        <ResourcesByClientChart data={clientData} />
      </div>

      <ResourcesByDesignationChart data={designationData} />
    </div>
  );
}
