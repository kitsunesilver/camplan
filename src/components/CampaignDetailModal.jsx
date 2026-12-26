import { useEffect, useRef, useState } from 'react'
import {
  AlertCircle,
  AlertTriangle,
  Archive,
  CalendarDays,
  CheckCircle2,
  Circle,
  Clock,
  Loader2,
  LogOut,
  Plus,
  RotateCcw,
  Trash2,
  User,
  Users,
  X,
} from 'lucide-react'
import Modal from './ui/Modal'
import StatusPill from './ui/StatusPill'
import SpendMeter from './ui/SpendMeter'
import CampaignSharing from './CampaignSharing'
import {
  SHARE_ROLE_LABELS,
  canArchiveCampaign,
  getSpendSnapshot,
  validateTaskInput,
} from '../lib/campaigns'
import {
  describeCampaignTiming,
  formatCurrency,
  formatDateRange,
  formatDayMonth,
  todayISO,
} from '../lib/dates'

const TASK_INPUT_CLASS =
  'h-10 w-full rounded-lg border bg-surface px-3 text-sm font-medium text-ink placeholder:font-normal placeholder:text-muted transition-colors focus:border-cobalt'

const TASK_LABEL_CLASS = 'text-[11px] font-bold tracking-wide text-ink/70'

const EMPTY_TASK_FORM = { title: '', owner: '', dueDate: '' }

export default function CampaignDetailModal({
  campaign,
  currentUserEmail,
  onClose,
  onEdit,
  onDelete,
  onSetArchived,
  onAddTask,
  onToggleTask,
  onDeleteTask,
  onShare,
  onChangeShareRole,
  onRemoveShare,
  onLeave,
}) {
  const today = todayISO()
  const titleId = 'campaign-detail-title'
  const titleRef = useRef(null)

  const [taskForm, setTaskForm] = useState(EMPTY_TASK_FORM)
  const [taskErrors, setTaskErrors] = useState({})
  const [taskError, setTaskError] = useState('')
  const [taskListError, setTaskListError] = useState('')
  const [addingTask, setAddingTask] = useState(false)
  const [pendingTaskIds, setPendingTaskIds] = useState([])
  const [confirmDelete, setConfirmDelete] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const [deleteError, setDeleteError] = useState('')
  const [confirmLeave, setConfirmLeave] = useState(false)
  const [leaving, setLeaving] = useState(false)
  const [leaveError, setLeaveError] = useState('')
  const [archiving, setArchiving] = useState(false)
  const [archiveError, setArchiveError] = useState('')

  useEffect(() => {
    if (!campaign) return
    const defaultDue = campaign.endDate >= today ? campaign.endDate : today
    setTaskForm({ title: '', owner: '', dueDate: defaultDue })
    setTaskErrors({})
    setTaskError('')
    setTaskListError('')
    setAddingTask(false)
    setPendingTaskIds([])
    setConfirmDelete(false)
    setDeleting(false)
    setDeleteError('')
    setConfirmLeave(false)
    setLeaving(false)
    setLeaveError('')
    setArchiving(false)
    setArchiveError('')
    // Only reset when a different campaign opens, not when SWR revalidates it.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [campaign?.id])

  if (!campaign) {
    return (
      <Modal open={false} onClose={onClose} labelledBy={titleId}>
        {null}
      </Modal>
    )
  }

  const spend = getSpendSnapshot(campaign.budget, campaign.actualSpend)
  const tasks = campaign.tasks
  const doneCount = tasks.filter((task) => task.done).length
  const taskPct = tasks.length > 0 ? (doneCount / tasks.length) * 100 : 0
  const timing = describeCampaignTiming(campaign.startDate, campaign.endDate, today)
  const role = campaign.role ?? 'viewer'
  const isOwner = role === 'owner'
  const canEdit = isOwner || role === 'editor'
  const isArchived = Boolean(campaign.archived)
  const editable = canEdit && !isArchived
  const canArchive = canArchiveCampaign(campaign)
  const usageNote = spend.hasBudget
    ? `${spend.pct}% of planned budget used`
    : spend.actual > 0
      ? 'Spend logged with no planned budget'
      : 'No planned budget yet'
  const varianceValue = spend.over
    ? `-${formatCurrency(Math.abs(spend.variance))}`
    : formatCurrency(spend.variance)

  function updateTaskField(name, value) {
    setTaskForm((previous) => ({ ...previous, [name]: value }))
    setTaskErrors((previous) => {
      if (!previous[name]) return previous
      const next = { ...previous }
      delete next[name]
      return next
    })
  }

  async function handleAddTask(event) {
    event.preventDefault()

    const payload = {
      title: taskForm.title.trim(),
      owner: taskForm.owner.trim(),
      dueDate: taskForm.dueDate,
    }
    const nextErrors = validateTaskInput(payload)

    if (Object.keys(nextErrors).length > 0) {
      setTaskErrors(nextErrors)
      setTaskError('Check the task details and try again.')
      const firstInvalid = ['title', 'owner', 'dueDate'].find(
        (field) => nextErrors[field],
      )
      if (firstInvalid) document.getElementById(`task-${firstInvalid}`)?.focus()
      return
    }

    setAddingTask(true)
    setTaskError('')

    try {
      await onAddTask(campaign.id, payload)
      setTaskForm((previous) => ({ ...previous, title: '' }))
      setTaskErrors({})
      titleRef.current?.focus()
    } catch (error) {
      console.error('[v0] Adding task failed:', error)
      setTaskError("We couldn't add that task. Please try again.")
    } finally {
      setAddingTask(false)
    }
  }

  async function handleToggleTask(task) {
    setTaskListError('')
    setPendingTaskIds((previous) => [...previous, task.id])
    try {
      await onToggleTask(task.id, !task.done)
    } catch (error) {
      console.error('[v0] Updating task failed:', error)
      setTaskListError("We couldn't update that task. Please try again.")
    } finally {
      setPendingTaskIds((previous) => previous.filter((id) => id !== task.id))
    }
  }

  async function handleDeleteTask(task) {
    setTaskListError('')
    setPendingTaskIds((previous) => [...previous, task.id])
    try {
      await onDeleteTask(task.id)
    } catch (error) {
      console.error('[v0] Deleting task failed:', error)
      setTaskListError("We couldn't delete that task. Please try again.")
    } finally {
      setPendingTaskIds((previous) => previous.filter((id) => id !== task.id))
    }
  }

  async function handleDeleteCampaign() {
    setDeleting(true)
    setDeleteError('')
    try {
      await onDelete(campaign.id)
      onClose()
    } catch (error) {
      console.error('[v0] Deleting campaign failed:', error)
      setDeleteError("We couldn't delete this campaign. Please try again.")
      setDeleting(false)
    }
  }

  async function handleLeaveCampaign() {
    if (!campaign.shareId) return
    setLeaving(true)
    setLeaveError('')
    try {
      await onLeave(campaign.shareId)
    } catch (error) {
      console.error('[v0] Leaving shared campaign failed:', error)
      setLeaveError("We couldn't remove your access. Please try again.")
      setLeaving(false)
    }
  }

  async function handleSetArchived(archived) {
    setArchiving(true)
    setArchiveError('')
    try {
      await onSetArchived(campaign.id, archived)
    } catch (error) {
      console.error('[v0] Updating campaign archive state failed:', error)
      setArchiveError(
        archived
          ? "We couldn't archive this campaign. Please try again."
          : "We couldn't restore this campaign. Please try again.",
      )
    } finally {
      setArchiving(false)
    }
  }

  return (
    <Modal
      open={Boolean(campaign)}
      onClose={onClose}
      labelledBy={titleId}
      dismissible={!deleting && !leaving && !archiving}
      size="lg"
    >
      <div className="flex items-start justify-between gap-4 border-b border-line px-5 py-4 sm:px-6 sm:py-5">
        <div className="min-w-0">
          <p className="font-mono text-[10px] font-medium uppercase tracking-[0.14em] text-muted">
            Campaign brief
          </p>
          <h2
            id={titleId}
            className="mt-1 text-balance text-xl font-extrabold leading-tight tracking-[-0.025em] text-ink sm:text-2xl"
          >
            {campaign.name}
          </h2>
          <div className="mt-2.5 flex flex-wrap items-center gap-2">
            <StatusPill status={campaign.status} />
            {isArchived ? (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-line bg-paper px-2.5 py-1 text-[11px] font-bold leading-none text-ink/70">
                <Archive className="h-3.5 w-3.5" aria-hidden="true" />
                Archived
              </span>
            ) : null}
            {!isOwner ? (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-soft px-2.5 py-1 text-[11px] font-bold leading-none text-ink">
                <Users className="h-3.5 w-3.5" aria-hidden="true" />
                Shared · {SHARE_ROLE_LABELS[role]}
              </span>
            ) : null}
            <span className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.1em] text-muted">
              <CalendarDays className="h-3.5 w-3.5" aria-hidden="true" />
              {timing}
            </span>
          </div>
        </div>
        <button
          type="button"
          onClick={onClose}
          disabled={deleting || leaving || archiving}
          aria-label="Close dialog"
          className="-mr-1 -mt-1 grid h-10 w-10 shrink-0 place-items-center rounded-full text-muted transition-colors hover:bg-paper hover:text-ink disabled:opacity-50"
        >
          <X className="h-5 w-5" aria-hidden="true" />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto px-5 py-5 sm:px-6">
        <div className="flex flex-col gap-5">
          {isArchived ? (
            <div className="flex items-start gap-2.5 rounded-xl border border-line bg-paper px-3.5 py-3 text-sm leading-relaxed text-ink/85">
              <Archive className="mt-0.5 h-4 w-4 shrink-0 text-muted" aria-hidden="true" />
              <p>
                This campaign is archived, so it stays out of your overview,
                calendar and spend ledger.{' '}
                {canEdit
                  ? 'Restore it whenever you need to make changes.'
                  : 'Ask the owner or an editor if you need it restored.'}
              </p>
            </div>
          ) : null}

          {!isOwner ? (
            <div className="flex items-start gap-2.5 rounded-xl border border-line bg-paper/70 px-3.5 py-3 text-sm leading-relaxed text-ink/85">
              <Users className="mt-0.5 h-4 w-4 shrink-0 text-muted" aria-hidden="true" />
              <p>
                {isArchived
                  ? 'This campaign was shared with you and is read-only while it is archived.'
                  : canEdit
                    ? 'This campaign was shared with you as an editor, so you can update its details, tasks and teammates.'
                    : 'This campaign was shared with you as a viewer, so it is read-only.'}
              </p>
            </div>
          ) : null}

          <div>
            <p className="font-mono text-[10px] font-medium uppercase tracking-[0.14em] text-muted">
              Goal
            </p>
            <p className="mt-1.5 text-pretty text-[15px] leading-relaxed text-ink/85">
              {campaign.goal}
            </p>
          </div>

          <div className="flex flex-col gap-2.5">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-ink/80">
              <CalendarDays className="h-4 w-4 shrink-0 text-muted" aria-hidden="true" />
              <span className="font-semibold">
                {formatDateRange(campaign.startDate, campaign.endDate)}
              </span>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {campaign.channels.map((channel) => (
                <span
                  key={channel}
                  className="rounded-full border border-line bg-paper px-2.5 py-1 text-[11px] font-semibold leading-none text-ink/70"
                >
                  {channel}
                </span>
              ))}
            </div>
          </div>

          <div className="overflow-hidden rounded-2xl border border-line bg-surface">
            <dl className="grid grid-cols-2 gap-px bg-line sm:grid-cols-3">
              <div className="bg-paper/60 p-3.5">
                <dt className="font-mono text-[10px] font-medium uppercase tracking-[0.12em] text-muted">
                  Planned budget
                </dt>
                <dd className="mt-1.5 text-xl font-extrabold leading-none tracking-[-0.03em] text-ink tabular-nums">
                  {formatCurrency(spend.planned)}
                </dd>
              </div>
              <div className="bg-paper/60 p-3.5">
                <dt className="font-mono text-[10px] font-medium uppercase tracking-[0.12em] text-muted">
                  Actual spend
                </dt>
                <dd className="mt-1.5 text-xl font-extrabold leading-none tracking-[-0.03em] text-ink tabular-nums">
                  {formatCurrency(spend.actual)}
                </dd>
              </div>
              <div className="col-span-2 bg-paper/60 p-3.5 sm:col-span-1">
                <dt className="font-mono text-[10px] font-medium uppercase tracking-[0.12em] text-muted">
                  Variance
                </dt>
                <dd
                  className={`mt-1.5 text-xl font-extrabold leading-none tracking-[-0.03em] tabular-nums ${
                    spend.over ? 'text-rose' : 'text-ink'
                  }`}
                >
                  {varianceValue}
                </dd>
              </div>
            </dl>
            <div className="p-3.5 sm:p-4">
              <SpendMeter budget={campaign.budget} actual={campaign.actualSpend} />
              <div className="mt-2.5 flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1 font-mono text-[10px] font-medium uppercase tracking-[0.08em] text-muted">
                <span>{usageNote}</span>
                <span>{formatCurrency(spend.planned)} planned</span>
              </div>
            </div>
          </div>

          <section aria-labelledby="tasks-heading" className="flex flex-col gap-3.5">
            <div className="flex items-end justify-between gap-4">
              <div>
                <h3
                  id="tasks-heading"
                  className="text-base font-extrabold tracking-[-0.02em] text-ink sm:text-lg"
                >
                  Tasks
                </h3>
                <p className="mt-0.5 text-xs text-muted">
                  {doneCount} of {tasks.length} done
                </p>
              </div>
              <div
                role="img"
                aria-label={`${doneCount} of ${tasks.length} tasks done`}
                className="mb-1 h-2 w-28 overflow-hidden rounded-full bg-ink/10 sm:w-36"
              >
                <div
                  className="h-full rounded-full bg-ink"
                  style={{ width: `${taskPct}%` }}
                />
              </div>
            </div>

            {editable ? (
            <form
              onSubmit={handleAddTask}
              noValidate
              className="rounded-2xl border border-line bg-paper/60 p-3.5"
            >
              <p className="font-mono text-[10px] font-medium uppercase tracking-[0.12em] text-muted">
                Add a task
              </p>
              <div className="mt-2.5 grid grid-cols-2 gap-2.5">
                <div className="col-span-2 flex flex-col gap-1">
                  <label htmlFor="task-title" className={TASK_LABEL_CLASS}>
                    Task
                  </label>
                  <input
                    ref={titleRef}
                    id="task-title"
                    type="text"
                    required
                    maxLength={160}
                    value={taskForm.title}
                    onChange={(event) => updateTaskField('title', event.target.value)}
                    placeholder="e.g. Approve the launch email"
                    aria-invalid={Boolean(taskErrors.title)}
                    aria-describedby={
                      taskErrors.title ? 'task-title-error' : undefined
                    }
                    className={`${TASK_INPUT_CLASS} ${
                      taskErrors.title ? 'border-rose' : 'border-line'
                    }`}
                  />
                  {taskErrors.title ? (
                    <p id="task-title-error" className="text-xs font-medium text-rose">
                      {taskErrors.title}
                    </p>
                  ) : null}
                </div>

                <div className="flex flex-col gap-1">
                  <label htmlFor="task-owner" className={TASK_LABEL_CLASS}>
                    Owner
                  </label>
                  <input
                    id="task-owner"
                    type="text"
                    required
                    maxLength={80}
                    value={taskForm.owner}
                    onChange={(event) => updateTaskField('owner', event.target.value)}
                    placeholder="Name"
                    aria-invalid={Boolean(taskErrors.owner)}
                    aria-describedby={
                      taskErrors.owner ? 'task-owner-error' : undefined
                    }
                    className={`${TASK_INPUT_CLASS} ${
                      taskErrors.owner ? 'border-rose' : 'border-line'
                    }`}
                  />
                  {taskErrors.owner ? (
                    <p id="task-owner-error" className="text-xs font-medium text-rose">
                      {taskErrors.owner}
                    </p>
                  ) : null}
                </div>

                <div className="flex flex-col gap-1">
                  <label htmlFor="task-dueDate" className={TASK_LABEL_CLASS}>
                    Due date
                  </label>
                  <input
                    id="task-dueDate"
                    type="date"
                    required
                    value={taskForm.dueDate}
                    onChange={(event) => updateTaskField('dueDate', event.target.value)}
                    aria-invalid={Boolean(taskErrors.dueDate)}
                    aria-describedby={
                      taskErrors.dueDate ? 'task-dueDate-error' : undefined
                    }
                    className={`${TASK_INPUT_CLASS} px-2.5 font-mono text-xs ${
                      taskErrors.dueDate ? 'border-rose' : 'border-line'
                    }`}
                  />
                  {taskErrors.dueDate ? (
                    <p id="task-dueDate-error" className="text-xs font-medium text-rose">
                      {taskErrors.dueDate}
                    </p>
                  ) : null}
                </div>
              </div>

              {taskError ? (
                <div
                  role="alert"
                  className="mt-3 flex items-start gap-2.5 rounded-xl border border-rose/25 bg-rose-soft px-3.5 py-3 text-sm font-medium leading-relaxed text-rose"
                >
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{taskError}</span>
                </div>
              ) : null}

              <div className="mt-3 flex justify-end">
                <button
                  type="submit"
                  disabled={addingTask}
                  className="inline-flex h-10 w-full items-center justify-center gap-1.5 rounded-xl bg-ink px-4 text-sm font-bold text-paper transition-colors hover:bg-ink-soft disabled:opacity-60 sm:w-auto"
                >
                  {addingTask ? (
                    <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  ) : (
                    <Plus className="h-4 w-4" aria-hidden="true" />
                  )}
                  {addingTask ? 'Adding…' : 'Add task'}
                </button>
              </div>
            </form>
            ) : (
              <p className="rounded-2xl border border-dashed border-line px-4 py-3.5 text-sm leading-relaxed text-muted">
                {isArchived
                  ? 'Restore this campaign to add or change tasks.'
                  : 'You have view access. Ask the campaign owner or an editor for access to add or change tasks.'}
              </p>
            )}

            {taskListError ? (
              <div
                role="alert"
                className="flex items-start gap-2.5 rounded-xl border border-rose/25 bg-rose-soft px-3.5 py-3 text-sm font-medium leading-relaxed text-rose"
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{taskListError}</span>
              </div>
            ) : null}

            {tasks.length > 0 ? (
              <ul className="flex flex-col divide-y divide-line">
                {tasks.map((task) => {
                  const isPending = pendingTaskIds.includes(task.id)
                  const isOverdue = !task.done && task.dueDate < today && !isArchived

                  return (
                    <li key={task.id} className="flex items-start gap-2 py-2.5">
                      {editable ? (
                        <button
                          type="button"
                          onClick={() => handleToggleTask(task)}
                          disabled={isPending}
                          aria-pressed={task.done}
                          aria-label={
                            task.done
                              ? `Mark "${task.title}" as not done`
                              : `Mark "${task.title}" as done`
                          }
                          className="grid h-10 w-10 shrink-0 place-items-center rounded-full text-ink/60 transition-colors hover:bg-paper hover:text-cobalt disabled:opacity-50"
                        >
                          {isPending ? (
                            <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                          ) : task.done ? (
                            <CheckCircle2 className="h-5 w-5 text-cobalt" aria-hidden="true" />
                          ) : (
                            <Circle className="h-5 w-5" aria-hidden="true" />
                          )}
                        </button>
                      ) : (
                        <span className="grid h-10 w-10 shrink-0 place-items-center text-ink/60">
                          {task.done ? (
                            <CheckCircle2 className="h-5 w-5 text-cobalt" aria-hidden="true" />
                          ) : (
                            <Circle className="h-5 w-5" aria-hidden="true" />
                          )}
                          <span className="sr-only">
                            {task.done ? 'Done' : 'Not done'}
                          </span>
                        </span>
                      )}

                      <div className="min-w-0 flex-1 pt-1">
                        <p
                          className={`text-pretty text-sm font-bold leading-snug ${
                            task.done ? 'text-muted line-through' : 'text-ink'
                          }`}
                        >
                          {task.title}
                        </p>
                        <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted">
                          <span className="inline-flex items-center gap-1">
                            <User className="h-3.5 w-3.5" aria-hidden="true" />
                            {task.owner}
                          </span>
                          <span
                            className={`inline-flex items-center gap-1 font-mono text-[11px] ${
                              isOverdue ? 'font-semibold text-rose' : ''
                            }`}
                          >
                            <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                            {formatDayMonth(task.dueDate)}
                            {isOverdue ? ' · Overdue' : ''}
                          </span>
                        </div>
                      </div>

                      {editable ? (
                        <button
                          type="button"
                          onClick={() => handleDeleteTask(task)}
                          disabled={isPending}
                          aria-label={`Delete task: ${task.title}`}
                          className="grid h-10 w-10 shrink-0 place-items-center rounded-full text-muted transition-colors hover:bg-rose-soft hover:text-rose disabled:opacity-50"
                        >
                          <Trash2 className="h-4 w-4" aria-hidden="true" />
                        </button>
                      ) : null}
                    </li>
                  )
                })}
              </ul>
            ) : (
              <p className="rounded-2xl border border-dashed border-line px-4 py-6 text-center text-sm text-muted">
                No tasks yet. Add the first step above.
              </p>
            )}
          </section>

          {editable ? (
            <CampaignSharing
              campaign={campaign}
              campaignRole={role}
              currentUserEmail={currentUserEmail}
              onShare={onShare}
              onChangeRole={onChangeShareRole}
              onRemoveShare={onRemoveShare}
            />
          ) : null}
        </div>
      </div>

      <div className="border-t border-line bg-surface px-5 pb-5 pt-4 sm:px-6">
        {confirmDelete ? (
          <div className="flex flex-col gap-3">
            {deleteError ? (
              <div
                role="alert"
                className="flex items-start gap-2.5 rounded-xl border border-rose/25 bg-rose-soft px-3.5 py-3 text-sm font-medium leading-relaxed text-rose"
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{deleteError}</span>
              </div>
            ) : null}

            <div className="flex items-start gap-2.5 rounded-xl border border-rose/25 bg-rose-soft px-3.5 py-3 text-sm font-medium leading-relaxed text-rose">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              <p>
                Delete <strong className="font-bold">{campaign.name}</strong>
                {tasks.length > 0
                  ? ` and its ${tasks.length} ${tasks.length === 1 ? 'task' : 'tasks'}`
                  : ''}
                ? This can&apos;t be undone.
              </p>
            </div>

            <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={() => {
                  setConfirmDelete(false)
                  setDeleteError('')
                }}
                disabled={deleting}
                className="h-11 rounded-xl border border-line bg-surface px-4 text-sm font-bold text-ink transition-colors hover:bg-paper disabled:opacity-60"
              >
                Keep campaign
              </button>
              <button
                type="button"
                onClick={handleDeleteCampaign}
                disabled={deleting}
                className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-rose px-4 text-sm font-bold text-surface transition-colors hover:bg-rose/90 disabled:opacity-60"
              >
                {deleting ? (
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                ) : (
                  <Trash2 className="h-4 w-4" aria-hidden="true" />
                )}
                {deleting ? 'Deleting…' : 'Delete forever'}
              </button>
            </div>
          </div>
        ) : confirmLeave ? (
          <div className="flex flex-col gap-3">
            {leaveError ? (
              <div
                role="alert"
                className="flex items-start gap-2.5 rounded-xl border border-rose/25 bg-rose-soft px-3.5 py-3 text-sm font-medium leading-relaxed text-rose"
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{leaveError}</span>
              </div>
            ) : null}

            <div className="flex items-start gap-2.5 rounded-xl border border-line bg-paper px-3.5 py-3 text-sm font-medium leading-relaxed text-ink/85">
              <Users className="mt-0.5 h-4 w-4 shrink-0 text-muted" aria-hidden="true" />
              <p>
                Leave <strong className="font-bold">{campaign.name}</strong>? You
                will lose access until the owner or an editor shares it with
                you again.
              </p>
            </div>

            <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={() => {
                  setConfirmLeave(false)
                  setLeaveError('')
                }}
                disabled={leaving}
                className="h-11 rounded-xl border border-line bg-surface px-4 text-sm font-bold text-ink transition-colors hover:bg-paper disabled:opacity-60"
              >
                Stay
              </button>
              <button
                type="button"
                onClick={handleLeaveCampaign}
                disabled={leaving || !campaign.shareId}
                className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-rose px-4 text-sm font-bold text-surface transition-colors hover:bg-rose/90 disabled:opacity-60"
              >
                {leaving ? (
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                ) : (
                  <LogOut className="h-4 w-4" aria-hidden="true" />
                )}
                {leaving ? 'Leaving…' : 'Leave campaign'}
              </button>
            </div>
          </div>
        ) : (
          <div className="flex flex-col gap-2.5">
            {archiveError ? (
              <div
                role="alert"
                className="flex items-start gap-2.5 rounded-xl border border-rose/25 bg-rose-soft px-3.5 py-3 text-sm font-medium leading-relaxed text-rose"
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{archiveError}</span>
              </div>
            ) : null}

            <div className="flex flex-col-reverse gap-2 sm:flex-row sm:items-center sm:justify-between">
              {isOwner ? (
                <button
                  type="button"
                  onClick={() => {
                    setConfirmDelete(true)
                    setDeleteError('')
                  }}
                  className="inline-flex h-11 items-center justify-center gap-1.5 rounded-xl px-2 text-sm font-bold text-rose transition-colors hover:bg-rose-soft"
                >
                  <Trash2 className="h-4 w-4" aria-hidden="true" />
                  Delete campaign
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    setConfirmLeave(true)
                    setLeaveError('')
                  }}
                  className="inline-flex h-11 items-center justify-center gap-1.5 rounded-xl px-2 text-sm font-bold text-rose transition-colors hover:bg-rose-soft"
                >
                  <LogOut className="h-4 w-4" aria-hidden="true" />
                  Leave campaign
                </button>
              )}

              <div className="flex flex-col-reverse gap-2 sm:flex-row">
                <button
                  type="button"
                  onClick={onClose}
                  disabled={archiving}
                  className={
                    editable || (isArchived && canEdit)
                      ? 'h-11 rounded-xl border border-line bg-surface px-4 text-sm font-bold text-ink transition-colors hover:bg-paper disabled:opacity-60'
                      : 'h-11 rounded-xl bg-cobalt px-5 text-sm font-bold text-surface transition-colors hover:bg-cobalt-deep disabled:opacity-60'
                  }
                >
                  Close
                </button>
                {isArchived && canEdit ? (
                  <button
                    type="button"
                    onClick={() => handleSetArchived(false)}
                    disabled={archiving}
                    className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-cobalt px-5 text-sm font-bold text-surface transition-colors hover:bg-cobalt-deep disabled:opacity-60"
                  >
                    {archiving ? (
                      <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                    ) : (
                      <RotateCcw className="h-4 w-4" aria-hidden="true" />
                    )}
                    {archiving ? 'Restoring…' : 'Restore campaign'}
                  </button>
                ) : null}
                {canArchive ? (
                  <button
                    type="button"
                    onClick={() => handleSetArchived(true)}
                    disabled={archiving}
                    className="inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-line bg-surface px-4 text-sm font-bold text-ink transition-colors hover:bg-paper disabled:opacity-60"
                  >
                    {archiving ? (
                      <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                    ) : (
                      <Archive className="h-4 w-4" aria-hidden="true" />
                    )}
                    {archiving ? 'Archiving…' : 'Archive campaign'}
                  </button>
                ) : null}
                {editable ? (
                  <button
                    type="button"
                    onClick={() => onEdit(campaign)}
                    disabled={archiving}
                    className="inline-flex h-11 items-center justify-center rounded-xl bg-cobalt px-5 text-sm font-bold text-surface transition-colors hover:bg-cobalt-deep disabled:opacity-60"
                  >
                    Edit details
                  </button>
                ) : null}
              </div>
            </div>
          </div>
        )}
      </div>
    </Modal>
  )
}
