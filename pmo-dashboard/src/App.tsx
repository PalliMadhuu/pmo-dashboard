import { useState } from 'react';
import { MessageCircle, Menu, X, LayoutDashboard, FolderKanban, Users, Briefcase } from 'lucide-react';

import { Sidebar } from './components/Sidebar';
import { ClientDashboard } from './components/ClientDashboard';
import { ClientSnapshot } from './components/ClientSnapshot';
import { ResourcesList } from './components/ResourcesList';
import { ProjectsList } from './components/ProjectsList';
import { ProjectsDashboard } from './components/ProjectsDashboard';
import { ProjectSnapshot } from './components/ProjectSnapshot';
import { ResourceProfile } from './components/ResourceProfile';
import { ResourceDashboard } from './components/ResourceDashboard';
import { ResourceProjectsModal } from './components/ResourceProjectsModal';
import { TechnologyResourcesModal } from './components/TechnologyResourcesModal';
import { CertificationResourcesModal } from './components/CertificationResourcesModal';
import { ResourceMetricsModal } from './components/ResourceMetricsModal';
import DefectsDashboard from './components/DefectsDashboard';
// import { Chatbot } from './components/Chatbot';
import { DashboardMetricsView } from './components/DashboardMetricsView';
import { DeliveryDashboard } from './components/DeliveryDashboard';

type View =
  | 'dashboard'
  | 'delivery'
  | 'clients'
  | 'resources'
  | 'projects'
  | 'defects'
  | 'project-snapshot'
  | 'resource-profile'
  | 'client-details';

interface ModalState {
  type: 'projects' | 'technology' | 'certification' | 'metrics' | null;
  data: {
    resourceId?: string;
    resourceName?: string;
    technologyId?: string;
    technologyName?: string;
    certificationId?: string;
    certificationName?: string;
  };
}

/** Bottom nav items shown on mobile */
const bottomNavItems = [
  { id: 'dashboard', label: 'Home',      icon: LayoutDashboard },
  { id: 'projects',  label: 'Projects',  icon: FolderKanban    },
  { id: 'resources', label: 'Resources', icon: Users            },
  { id: 'clients',   label: 'Clients',   icon: Briefcase        },
];

function isBottomActive(activeTab: string, itemId: string): boolean {
  if (itemId === 'projects')  return activeTab === 'projects'  || activeTab === 'project-snapshot';
  if (itemId === 'resources') return activeTab === 'resources' || activeTab === 'resource-profile';
  if (itemId === 'clients')   return activeTab === 'clients'   || activeTab === 'client-details';
  return activeTab === itemId;
}

function App() {
  const [activeTab,         setActiveTab]         = useState<View>('dashboard');
  const [selectedProjectId, setSelectedProjectId] = useState<string | null>(null);
  const [selectedResourceId,setSelectedResourceId]= useState<string | null>(null);
  const [selectedClientId,  setSelectedClientId]  = useState<string | null>(null);
  const [modalState,        setModalState]        = useState<ModalState>({ type: null, data: {} });
  const [dashboardView,     setDashboardView]     = useState<'clients' | 'resources' | 'projects' | null>(null);
  const [chatbotOpen,       setChatbotOpen]       = useState(false);
  const [drawerOpen,        setDrawerOpen]        = useState(false);

  /* ── handlers ──────────────────────────────────────────────────────── */
  const handleTabChange = (tab: string) => {
    setActiveTab(tab as View);
    setDashboardView(null);
  };

  const handleProjectClick = (projectId: string) => {
    setSelectedProjectId(projectId);
    setActiveTab('project-snapshot');
  };

  const handleResourceClick = (resourceId: string) => {
    setSelectedResourceId(resourceId);
    setActiveTab('resource-profile');
  };

  const handleClientClick = (clientId: string) => {
    setSelectedClientId(clientId);
    setActiveTab('client-details');
  };

  const handleBackToProjects = () => {
    setActiveTab('projects');
    setSelectedProjectId(null);
  };

  const handleBackToClients = () => {
    setActiveTab('clients');
    setSelectedClientId(null);
  };

  const handleViewProjects = (resourceId: string, resourceName: string) => {
    setModalState({ type: 'projects', data: { resourceId, resourceName } });
  };

  const handleViewTechnology = (technologyId: string, technologyName: string) => {
    setModalState({ type: 'technology', data: { technologyId, technologyName } });
  };

  const handleViewCertification = (certificationId: string, certificationName: string) => {
    setModalState({ type: 'certification', data: { certificationId, certificationName } });
  };

  const handleViewMetrics = (resourceId: string, resourceName: string) => {
    setModalState({ type: 'metrics', data: { resourceId, resourceName } });
  };

  const closeModal = () => setModalState({ type: null, data: {} });

  /* ── page title for mobile top bar ────────────────────────────────── */
  const pageTitles: Record<string, string> = {
    dashboard:        'Dashboard',
    delivery:         'Delivery',
    clients:          'Clients',
    'client-details': 'Client Details',
    resources:        'Resources',
    'resource-profile': 'Resource Profile',
    projects:         'Projects',
    'project-snapshot': 'Project Details',
    defects:          'Defects',
  };

  return (
    /* Root: flex row, full viewport, no overflow on the shell */
    <div className="flex h-screen bg-white overflow-hidden">

      {/* ── Sidebar (drawer on mobile, persistent on md+) ─────────────── */}
      <Sidebar
        activeTab={activeTab}
        onTabChange={handleTabChange}
        isOpen={drawerOpen}
        onClose={() => setDrawerOpen(false)}
      />

      {/* ── Content column ────────────────────────────────────────────── */}
      <div className="flex-1 flex flex-col overflow-hidden min-w-0">

        {/* ── Mobile-only sticky top toolbar ──────────────────────────── */}
        <header className="md:hidden flex items-center gap-3 px-4 py-3 bg-[#394253] text-white shadow-md flex-shrink-0 z-30">
          <button
            onClick={() => setDrawerOpen(true)}
            className="p-2 rounded-lg hover:bg-white/10 transition-colors active:scale-95"
            aria-label="Open menu"
          >
            <Menu className="w-5 h-5" />
          </button>
          <span className="text-base font-semibold tracking-wide flex-1 truncate">
            {pageTitles[activeTab] ?? 'PMO'}
          </span>
          {/* <button
            onClick={() => setChatbotOpen(!chatbotOpen)}
            className="p-2 rounded-lg hover:bg-white/10 transition-colors active:scale-95 relative"
            aria-label="Ask Cognine"
          >
            <MessageCircle className="w-5 h-5" />
            <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-green-400 rounded-full border border-[#394253]" />
          </button> */}
        </header>

        {/* ── Scrollable main content ──────────────────────────────────── */}
        {/* pb-20 on mobile = space for bottom nav; no extra padding on md+ */}
        <main className={`flex-1 overflow-y-auto pb-20 md:pb-6 ${
          activeTab === 'delivery'
            ? '' // no padding — delivery dashboard fills edge-to-edge
            : 'px-3 sm:px-6 lg:px-8 py-4 sm:py-6'
        }`}>

          {activeTab === 'dashboard' && (
            <>
              {!dashboardView && (
                <DashboardMetricsView
                  onClientClick={handleClientClick}
                  onResourceClick={handleResourceClick}
                  onProjectClick={handleProjectClick}
                />
              )}
              {dashboardView === 'clients' && (
                <div className="mt-4">
                  <ClientDashboard onClientClick={handleClientClick} />
                </div>
              )}
              {dashboardView === 'resources' && (
                <div className="mt-4">
                  <ResourcesList />
                </div>
              )}
              {dashboardView === 'projects' && (
                <div className="mt-4">
                  <ProjectsList />
                </div>
              )}
            </>
          )}

          {activeTab === 'delivery' && <div className="h-full"><DeliveryDashboard /></div>}

          {activeTab === 'clients' && (
            <ClientDashboard onClientClick={handleClientClick} />
          )}

          {activeTab === 'resources' && (
            <ResourceDashboard
              onResourceSelect={handleResourceClick}
              onViewProjects={handleViewProjects}
              onViewTechnology={handleViewTechnology}
              onViewCertification={handleViewCertification}
              onViewMetrics={handleViewMetrics}
            />
          )}

          {activeTab === 'projects' && (
            <ProjectsDashboard onProjectClick={handleProjectClick} />
          )}

          {activeTab === 'project-snapshot' && selectedProjectId && (
            <ProjectSnapshot
              projectId={selectedProjectId}
              onBack={handleBackToProjects}
              onResourceClick={handleResourceClick}
            />
          )}

          {activeTab === 'resource-profile' && selectedResourceId && (
            <ResourceProfile
              resourceId={selectedResourceId}
              onBack={() => {
                if (selectedProjectId) {
                  setActiveTab('project-snapshot');
                } else {
                  setActiveTab('resources');
                }
                setSelectedResourceId(null);
              }}
              onProjectClick={handleProjectClick}
            />
          )}

          {activeTab === 'client-details' && selectedClientId && (
            <ClientSnapshot
              clientId={selectedClientId}
              onBack={handleBackToClients}
              onProjectClick={handleProjectClick}
            />
          )}

          {activeTab === 'defects' && <DefectsDashboard />}
        </main>

        {/* ── Mobile bottom navigation bar ────────────────────────────── */}
        <nav className="md:hidden fixed bottom-0 left-0 right-0 z-30 bg-white border-t border-gray-200 flex items-stretch shadow-[0_-2px_12px_rgba(0,0,0,0.08)]">
          {bottomNavItems.map((item) => {
            const Icon = item.icon;
            const active = isBottomActive(activeTab, item.id);
            return (
              <button
                key={item.id}
                onClick={() => handleTabChange(item.id)}
                className={`flex-1 flex flex-col items-center justify-center gap-1 py-2.5 px-1
                  transition-colors duration-150 active:scale-95 ${
                    active
                      ? 'text-[#245269]'
                      : 'text-gray-400 hover:text-gray-600'
                  }`}
                aria-label={item.label}
              >
                <Icon className={`w-5 h-5 flex-shrink-0 transition-transform duration-200 ${active ? 'scale-110' : ''}`} />
                <span className={`text-[10px] font-medium leading-none ${active ? 'text-[#245269]' : 'text-gray-400'}`}>
                  {item.label}
                </span>
                {active && (
                  <span className="absolute bottom-0 h-0.5 w-10 bg-[#245269] rounded-full" />
                )}
              </button>
            );
          })}
        </nav>
      </div>

      {modalState.type === 'projects' && modalState.data.resourceId && (
        <ResourceProjectsModal
          resourceId={modalState.data.resourceId}
          resourceName={modalState.data.resourceName || ''}
          onClose={closeModal}
        />
      )}

      {modalState.type === 'technology' && modalState.data.technologyId && (
        <TechnologyResourcesModal
          technologyId={modalState.data.technologyId}
          technologyName={modalState.data.technologyName || ''}
          onClose={closeModal}
          onResourceSelect={handleResourceClick}
        />
      )}

      {modalState.type === 'certification' && modalState.data.certificationId && (
        <CertificationResourcesModal
          certificationId={modalState.data.certificationId}
          certificationName={modalState.data.certificationName || ''}
          onClose={closeModal}
          onResourceSelect={handleResourceClick}
        />
      )}

      {modalState.type === 'metrics' && modalState.data.resourceId && (
        <ResourceMetricsModal
          resourceId={modalState.data.resourceId}
          resourceName={modalState.data.resourceName || ''}
          onClose={closeModal}
        />
      )}

      {/* {chatbotOpen && (
        <div className="hidden md:block fixed bottom-24 right-6 w-96 h-[600px] shadow-2xl rounded-xl overflow-hidden z-50">
          <div className="relative h-full">
            <button
              onClick={() => setChatbotOpen(false)}
              className="absolute top-4 right-4 z-10 p-1 rounded-full bg-white hover:bg-gray-100 transition-colors shadow-md"
              aria-label="Close chatbot"
            >
              <X className="w-5 h-5 text-gray-600" />
            </button>
            <Chatbot />
          </div>
        </div>
      )} */}

      {/* <button
        onClick={() => setChatbotOpen(!chatbotOpen)}
        className="hidden md:flex fixed bottom-6 right-6 bg-gradient-to-r from-orange-500 to-orange-600
          text-white rounded-full shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-110 z-40"
        aria-label="Open Ask Cognine chatbot"
      >
        <div className="flex items-center gap-2 pl-4 pr-5 py-3">
          <MessageCircle className="w-5 h-5" />
          <span className="font-medium text-sm">Ask Cognine</span>
        </div>
        <div className="absolute top-0 right-0 w-2.5 h-2.5 bg-green-400 rounded-full animate-pulse border-2 border-white" />
      </button> */}
    </div>
  );
}

export default App;
