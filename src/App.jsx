import { useState, useEffect } from 'react';
import { Calendar, DollarSign, LayoutDashboard, LogOut } from 'lucide-react';
import { INITIAL_CAMPAIGNS } from './data/initialData';
import AuthScreen from './components/AuthScreen';
import DashboardView from './components/DashboardView';
import CalendarView from './components/CalendarView';
import SpendView from './components/SpendView';
import CampaignModal from './components/CampaignModal';
import CampaignDetailModal from './components/CampaignDetailModal';

const STORAGE_USER_KEY = 'camplan_user';
const STORAGE_CAMPAIGNS_KEY = 'camplan_campaigns';

export default function App() {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem(STORAGE_USER_KEY);
    return saved ? JSON.parse(saved) : null;
  });

  const [campaigns, setCampaigns] = useState(() => {
    const saved = localStorage.getItem(STORAGE_CAMPAIGNS_KEY);
    return saved ? JSON.parse(saved) : INITIAL_CAMPAIGNS;
  });

  const [activeTab, setActiveTab] = useState('dashboard');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCampaign, setEditingCampaign] = useState(null);
  const [selectedCampaignId, setSelectedCampaignId] = useState(null);

  useEffect(() => {
    if (user) {
      localStorage.setItem(STORAGE_USER_KEY, JSON.stringify(user));
    } else {
      localStorage.removeItem(STORAGE_USER_KEY);
    }
  }, [user]);

  useEffect(() => {
    localStorage.setItem(STORAGE_CAMPAIGNS_KEY, JSON.stringify(campaigns));
  }, [campaigns]);

  if (!user) {
    return <AuthScreen onSignIn={setUser} />;
  }

  const selectedCampaign =
    campaigns.find((c) => c.id === selectedCampaignId) || null;

  const handleSaveCampaign = (saved) => {
    setCampaigns((prev) => {
      const exists = prev.some((c) => c.id === saved.id);
      if (exists) {
        return prev.map((c) => (c.id === saved.id ? saved : c));
      }
      return [saved, ...prev];
    });
    setEditingCampaign(null);
  };

  const handleDeleteCampaign = (id) => {
    setCampaigns((prev) => prev.filter((c) => c.id !== id));
    setSelectedCampaignId(null);
  };

  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'calendar', label: 'Calendar', icon: Calendar },
    { id: 'spend', label: 'Spend', icon: DollarSign },
  ];

  return (
    <div className="min-h-screen bg-slate-50 pb-20 sm:pb-8">
      {/* Top Header */}
      <header className="sticky top-0 z-30 bg-white/90 backdrop-blur-md border-b border-slate-200/80">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <img
              src="/logo.png"
              alt="Camplan"
              className="h-9 w-auto object-contain rounded-lg"
            />
            <span className="font-bold text-lg text-slate-900 tracking-tight hidden xs:inline">
              Camplan
            </span>
          </div>

          {/* Desktop Nav */}
          <nav className="hidden sm:flex items-center gap-1 bg-slate-100 p-1 rounded-xl">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  className={`flex items-center gap-2 px-4 py-1.5 rounded-lg text-sm font-semibold transition cursor-pointer ${
                    active
                      ? 'bg-white text-indigo-600 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  {item.label}
                </button>
              );
            })}
          </nav>

          <div className="flex items-center gap-3">
            <div className="text-right hidden md:block">
              <p className="text-xs font-semibold text-slate-800">{user.name}</p>
              <p className="text-[11px] text-slate-500">{user.email}</p>
            </div>
            <button
              onClick={() => setUser(null)}
              className="p-2 rounded-xl text-slate-500 hover:text-rose-600 hover:bg-rose-50 transition cursor-pointer"
              title="Sign out"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-6">
        {activeTab === 'dashboard' && (
          <DashboardView
            campaigns={campaigns}
            onSelectCampaign={(c) => setSelectedCampaignId(c.id)}
            onNewCampaign={() => {
              setEditingCampaign(null);
              setIsModalOpen(true);
            }}
          />
        )}
        {activeTab === 'calendar' && (
          <CalendarView
            campaigns={campaigns}
            onSelectCampaign={(c) => setSelectedCampaignId(c.id)}
          />
        )}
        {activeTab === 'spend' && (
          <SpendView
            campaigns={campaigns}
            onSelectCampaign={(c) => setSelectedCampaignId(c.id)}
          />
        )}
      </main>

      {/* Mobile Bottom Navigation */}
      <nav className="sm:hidden fixed bottom-0 inset-x-0 z-30 bg-white border-t border-slate-200 flex justify-around py-2 px-2">
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`flex flex-col items-center gap-1 px-4 py-1 rounded-xl text-xs font-semibold cursor-pointer ${
                active ? 'text-indigo-600' : 'text-slate-500'
              }`}
            >
              <Icon className="w-5 h-5" />
              {item.label}
            </button>
          );
        })}
      </nav>

      {/* Modals */}
      <CampaignModal
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          setEditingCampaign(null);
        }}
        onSave={handleSaveCampaign}
        initialCampaign={editingCampaign}
      />

      <CampaignDetailModal
        campaign={selectedCampaign}
        onClose={() => setSelectedCampaignId(null)}
        onUpdateCampaign={handleSaveCampaign}
        onEditCampaign={(c) => {
          setEditingCampaign(c);
          setIsModalOpen(true);
        }}
        onDeleteCampaign={handleDeleteCampaign}
      />
    </div>
  );
}
