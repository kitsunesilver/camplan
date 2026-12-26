import { useEffect, useState } from 'react'
import { AlertCircle, Loader2, RotateCcw } from 'lucide-react'
import BrandMark from './components/BrandMark'
import AppShell from './components/AppShell'
import AuthScreen from './components/AuthScreen'
import DashboardView from './components/DashboardView'
import CalendarView from './components/CalendarView'
import SpendView from './components/SpendView'
import CampaignModal from './components/CampaignModal'
import CampaignDetailModal from './components/CampaignDetailModal'
import { useAuth } from './hooks/useAuth'
import { useWorkspace } from './hooks/useWorkspace'
import { canEditCampaign } from './lib/campaigns'

function SplashScreen() {
  return (
    <div className="on-dark grid min-h-screen place-items-center bg-ink text-paper">
      <div role="status" className="flex flex-col items-center gap-4">
        <BrandMark onDark />
        <Loader2 className="h-5 w-5 animate-spin text-amber" aria-hidden="true" />
        <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-paper/50">
          Opening your workspace
        </p>
      </div>
    </div>
  )
}

function WorkspaceSkeleton() {
  return (
    <div
      role="status"
      aria-live="polite"
      className="flex flex-col gap-6 sm:gap-8"
    >
      <span className="sr-only">Loading your campaigns…</span>
      <div className="flex flex-col gap-3">
        <div className="h-3 w-36 animate-pulse rounded bg-ink/10" />
        <div className="h-8 w-64 max-w-full animate-pulse rounded-xl bg-ink/10" />
        <div className="h-4 w-full max-w-lg animate-pulse rounded bg-ink/10" />
      </div>
      <div className="grid grid-cols-2 gap-px overflow-hidden rounded-3xl border border-line bg-line lg:grid-cols-4">
        {[0, 1, 2, 3].map((item) => (
          <div key={item} className="h-28 bg-surface p-5">
            <div className="h-3 w-20 animate-pulse rounded bg-ink/10" />
            <div className="mt-4 h-7 w-24 animate-pulse rounded bg-ink/10" />
          </div>
        ))}
      </div>
      <div className="h-52 animate-pulse rounded-3xl bg-ink/10" />
      <div className="h-44 animate-pulse rounded-3xl bg-surface" />
    </div>
  )
}

function WorkspaceError({ onRetry, retrying }) {
  return (
    <div className="rounded-3xl border border-line bg-surface px-5 py-12 text-center">
      <span
        aria-hidden="true"
        className="mx-auto grid h-12 w-12 place-items-center rounded-2xl bg-rose-soft text-rose"
      >
        <AlertCircle className="h-5 w-5" />
      </span>
      <h1 className="mt-4 text-xl font-extrabold tracking-[-0.02em] text-ink">
        We couldn&apos;t load your workspace
      </h1>
      <p className="mx-auto mt-1.5 max-w-md text-sm leading-relaxed text-muted">
        Check your connection and try again. Your campaigns are still saved.
      </p>
      <button
        type="button"
        onClick={onRetry}
        disabled={retrying}
        className="mt-5 inline-flex h-11 items-center justify-center gap-2 rounded-full bg-ink px-5 text-sm font-bold text-paper transition-colors hover:bg-ink-soft disabled:opacity-60"
      >
        <RotateCcw
          className={`h-4 w-4 ${retrying ? 'animate-spin' : ''}`}
          aria-hidden="true"
        />
        {retrying ? 'Retrying…' : 'Try again'}
      </button>
    </div>
  )
}

export default function App() {
  const { user, loading: authLoading, signOut } = useAuth()
  const workspace = useWorkspace(user)

  const [activeTab, setActiveTab] = useState('overview')
  const [selectedId, setSelectedId] = useState(null)
  const [editingCampaign, setEditingCampaign] = useState(null)
  const [isCampaignModalOpen, setCampaignModalOpen] = useState(false)

  useEffect(() => {
    if (!user) {
      setActiveTab('overview')
      setSelectedId(null)
      setEditingCampaign(null)
      setCampaignModalOpen(false)
    }
  }, [user])

  if (authLoading) return <SplashScreen />
  if (!user) return <AuthScreen />

  const hasData = Boolean(workspace.data)
  const showInitialLoading = workspace.isLoading && !hasData
  const showInitialError = !workspace.isLoading && workspace.error && !hasData
  const selectedCampaign =
    workspace.campaigns.find((campaign) => campaign.id === selectedId) ?? null
  const liveCampaigns = workspace.campaigns.filter(
    (campaign) => !campaign.archived,
  )

  function openNewCampaign() {
    setEditingCampaign(null)
    setCampaignModalOpen(true)
  }

  function closeCampaignModal() {
    setCampaignModalOpen(false)
    setEditingCampaign(null)
  }

  function openEditFromDetail(campaign) {
    if (!canEditCampaign(campaign.role)) return
    setSelectedId(null)
    setEditingCampaign(campaign)
    setCampaignModalOpen(true)
  }

  async function handleSaveCampaign(payload, id) {
    if (id) {
      await workspace.updateCampaign(id, payload)
    } else {
      await workspace.createCampaign(payload)
    }
  }

  async function handleDeleteCampaign(id) {
    await workspace.deleteCampaign(id)
    setSelectedId(null)
    setCampaignModalOpen(false)
    setEditingCampaign(null)
  }

  async function handleLeaveCampaign(shareId) {
    await workspace.removeShare(shareId)
    setSelectedId(null)
    setEditingCampaign(null)
  }

  async function handleSignOut() {
    try {
      await signOut()
    } catch (error) {
      console.error('[v0] Sign out failed:', error)
    }
  }

  function retryWorkspace() {
    workspace.mutate().catch((error) => {
      console.error('[v0] Workspace retry failed:', error)
    })
  }

  return (
    <>
      <AppShell
        user={user}
        activeTab={activeTab}
        onTabChange={setActiveTab}
        onNewCampaign={openNewCampaign}
        onSignOut={handleSignOut}
      >
        {showInitialLoading ? (
          <WorkspaceSkeleton />
        ) : showInitialError ? (
          <WorkspaceError
            onRetry={retryWorkspace}
            retrying={workspace.isValidating}
          />
        ) : (
          <>
            {workspace.error ? (
              <div
                role="alert"
                className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-rose/25 bg-rose-soft px-4 py-3 text-sm font-medium text-rose"
              >
                <span className="inline-flex items-start gap-2">
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                  We couldn&apos;t refresh your workspace. Showing the last loaded
                  campaigns.
                </span>
                <button
                  type="button"
                  onClick={retryWorkspace}
                  className="h-9 rounded-full border border-rose/25 bg-surface px-3.5 text-xs font-bold text-rose transition-colors hover:bg-rose-soft"
                >
                  Retry
                </button>
              </div>
            ) : null}

            {activeTab === 'overview' ? (
              <DashboardView
                campaigns={workspace.campaigns}
                onSelectCampaign={setSelectedId}
                onNewCampaign={openNewCampaign}
                onLoadSample={workspace.seedSample}
                onSetArchived={workspace.setCampaignArchived}
              />
            ) : null}

            {activeTab === 'calendar' ? (
              <CalendarView
                campaigns={liveCampaigns}
                onSelectCampaign={setSelectedId}
                onNewCampaign={openNewCampaign}
              />
            ) : null}

            {activeTab === 'spend' ? (
              <SpendView
                campaigns={liveCampaigns}
                onSelectCampaign={setSelectedId}
                onNewCampaign={openNewCampaign}
              />
            ) : null}
          </>
        )}
      </AppShell>

      <CampaignModal
        isOpen={isCampaignModalOpen}
        onClose={closeCampaignModal}
        onSave={handleSaveCampaign}
        initialCampaign={editingCampaign}
      />

      <CampaignDetailModal
        campaign={selectedCampaign}
        currentUserEmail={user.email}
        onClose={() => setSelectedId(null)}
        onEdit={openEditFromDetail}
        onDelete={handleDeleteCampaign}
        onSetArchived={workspace.setCampaignArchived}
        onAddTask={workspace.addTask}
        onToggleTask={workspace.toggleTask}
        onDeleteTask={workspace.deleteTask}
        onShare={workspace.shareCampaign}
        onChangeShareRole={workspace.updateShareRole}
        onRemoveShare={workspace.removeShare}
        onLeave={handleLeaveCampaign}
      />
    </>
  )
}
