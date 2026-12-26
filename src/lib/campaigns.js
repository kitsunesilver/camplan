import {
  addDays,
  formatDateRange,
  isValidISODate,
  todayISO,
} from './dates'

export const CHANNELS = [
  'Paid Search',
  'Social Media',
  'Email',
  'Content / SEO',
  'Events',
  'Influencer',
  'Display / Video',
]

export const STATUSES = ['Draft', 'Active', 'Paused', 'Completed']

export const STATUS_ORDER = {
  Active: 0,
  Paused: 1,
  Draft: 2,
  Completed: 3,
}

export const SHARE_ROLES = ['viewer', 'editor']

export const SHARE_ROLE_LABELS = {
  owner: 'Owner',
  editor: 'Editor',
  viewer: 'Viewer',
}

export const SHARE_ROLE_DESCRIPTIONS = {
  viewer: 'Can see the brief, tasks, calendar and spend, but not change anything.',
  editor: 'Can also edit the campaign details and its tasks.',
}

const MAX_MONEY = 9999999999.99

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export function getCampaignAccess(campaign, user) {
  if (user?.id && campaign.ownerId === user.id) {
    return { role: 'owner', shareId: null }
  }

  const email = user?.email?.toLowerCase() ?? ''
  const share = email
    ? campaign.shares?.find((item) => item.email === email)
    : null

  return share
    ? { role: share.role, shareId: share.id }
    : { role: null, shareId: null }
}

export function canEditCampaign(role) {
  return role === 'owner' || role === 'editor'
}

export function canArchiveCampaign(campaign) {
  return (
    Boolean(campaign) &&
    !campaign.archived &&
    campaign.status === 'Completed' &&
    canEditCampaign(campaign.role)
  )
}

export function validateShareEmail(value, ownEmail) {
  const email = value?.trim().toLowerCase() ?? ''
  if (!email) return 'Enter the email your teammate signs in with.'
  if (email.length > 254 || !EMAIL_PATTERN.test(email)) {
    return 'Enter a valid email address.'
  }
  if (email.includes('..') || email.startsWith('.') || email.includes('.@')) {
    return 'Enter a valid email address.'
  }
  if (ownEmail && email === ownEmail.toLowerCase()) {
    return "That is your own email — enter a teammate's address."
  }
  return ''
}

export function emptyCampaignInput(today = todayISO()) {
  return {
    name: '',
    goal: '',
    startDate: today,
    endDate: addDays(today, 30),
    channels: ['Social Media'],
    budget: '',
    actualSpend: '0',
    status: 'Draft',
  }
}

export function campaignToFormValues(campaign) {
  return {
    name: campaign.name,
    goal: campaign.goal,
    startDate: campaign.startDate,
    endDate: campaign.endDate,
    channels: [...campaign.channels],
    budget: String(campaign.budget),
    actualSpend: String(campaign.actualSpend),
    status: campaign.status,
  }
}

export function validateCampaignInput(input) {
  const errors = {}

  const name = input.name?.trim() ?? ''
  if (!name) errors.name = 'Give this campaign a name.'
  else if (name.length > 120) errors.name = 'Keep the name to 120 characters or fewer.'

  const goal = input.goal?.trim() ?? ''
  if (!goal) errors.goal = 'Describe what this campaign needs to achieve.'
  else if (goal.length > 600) errors.goal = 'Keep the goal to 600 characters or fewer.'

  if (!isValidISODate(input.startDate)) errors.startDate = 'Choose a start date.'
  if (!isValidISODate(input.endDate)) {
    errors.endDate = 'Choose an end date.'
  } else if (
    isValidISODate(input.startDate) &&
    input.endDate < input.startDate
  ) {
    errors.endDate = 'End date must be on or after the start date.'
  }

  const channels = Array.isArray(input.channels) ? input.channels : []
  if (channels.length === 0) errors.channels = 'Pick at least one channel.'
  else if (channels.some((channel) => !CHANNELS.includes(channel))) {
    errors.channels = 'Only choose channels from the list.'
  }

  const budget = Number(input.budget)
  if (!Number.isFinite(budget) || input.budget === '' || input.budget === null) {
    errors.budget = 'Enter a planned budget (use 0 if none).'
  } else if (budget < 0) {
    errors.budget = 'Budget cannot be negative.'
  } else if (budget > MAX_MONEY) {
    errors.budget = 'That budget is larger than this planner supports.'
  }

  const actualSpend = Number(input.actualSpend)
  if (!Number.isFinite(actualSpend) || actualSpend < 0) {
    errors.actualSpend = 'Actual spend must be 0 or more.'
  } else if (actualSpend > MAX_MONEY) {
    errors.actualSpend = 'That amount is larger than this planner supports.'
  }

  if (!STATUSES.includes(input.status)) errors.status = 'Choose a status.'

  return errors
}

export function validateTaskInput(input) {
  const errors = {}

  const title = input.title?.trim() ?? ''
  if (!title) errors.title = 'Add a short task title.'
  else if (title.length > 160) errors.title = 'Keep the title to 160 characters or fewer.'

  const owner = input.owner?.trim() ?? ''
  if (!owner) errors.owner = 'Who owns this task?'
  else if (owner.length > 80) errors.owner = 'Keep the owner to 80 characters or fewer.'

  if (!isValidISODate(input.dueDate)) errors.dueDate = 'Choose a due date.'

  return errors
}

export function getSpendSnapshot(budget, actualSpend) {
  const planned = Number.isFinite(Number(budget)) ? Number(budget) : 0
  const actual = Number.isFinite(Number(actualSpend)) ? Number(actualSpend) : 0
  const variance = planned - actual
  const over = variance < 0
  const pct = planned > 0 ? Math.round((actual / planned) * 100) : actual > 0 ? 100 : 0
  return {
    planned,
    actual,
    variance,
    over,
    pct,
    cappedPct: Math.min(100, Math.max(0, pct)),
    hasBudget: planned > 0,
  }
}

export function computePortfolio(campaigns) {
  const live = campaigns.filter((campaign) => !campaign.archived)
  const active = live.filter((campaign) => campaign.status === 'Active')

  const sum = (items, key) =>
    items.reduce((total, item) => total + (Number(item[key]) || 0), 0)

  const activeBudget = sum(active, 'budget')
  const activeActual = sum(active, 'actualSpend')
  const totalBudget = sum(live, 'budget')
  const totalActual = sum(live, 'actualSpend')

  const activeOpenTasks = active.reduce(
    (count, campaign) =>
      count + campaign.tasks.filter((task) => !task.done).length,
    0,
  )

  const activeDoneTasks = active.reduce(
    (count, campaign) =>
      count + campaign.tasks.filter((task) => task.done).length,
    0,
  )

  const activeSpend = getSpendSnapshot(activeBudget, activeActual)
  const totalSpend = getSpendSnapshot(totalBudget, totalActual)

  return {
    activeCount: active.length,
    activeBudget,
    activeActual,
    activeOpenTasks,
    activeTasksDone: activeDoneTasks,
    activeTasksTotal: activeDoneTasks + activeOpenTasks,
    activeSpend,
    totalBudget,
    totalActual,
    totalSpend,
    overBudgetCount: live.filter(
      (campaign) => Number(campaign.actualSpend) > Number(campaign.budget),
    ).length,
  }
}

const UPCOMING_KIND_ORDER = { task: 0, launch: 1, wrap: 2 }

export function getUpcomingItems(campaigns, today = todayISO(), windowDays = 14) {
  const endWindow = addDays(today, windowDays)
  const items = []

  for (const campaign of campaigns) {
    if (campaign.archived || campaign.status === 'Completed') continue

    for (const task of campaign.tasks) {
      if (!task.done && task.dueDate <= endWindow) {
        items.push({
          key: `task-${task.id}`,
          kind: 'task',
          date: task.dueDate,
          title: task.title,
          context: `${campaign.name} · ${task.owner}`,
          campaignId: campaign.id,
          overdue: task.dueDate < today,
        })
      }
    }

    if (campaign.startDate >= today && campaign.startDate <= endWindow) {
      items.push({
        key: `launch-${campaign.id}`,
        kind: 'launch',
        date: campaign.startDate,
        title: `${campaign.name} launches`,
        context: 'Campaign launch day',
        campaignId: campaign.id,
        overdue: false,
      })
    }

    if (
      campaign.endDate !== campaign.startDate &&
      campaign.endDate >= today &&
      campaign.endDate <= endWindow
    ) {
      items.push({
        key: `wrap-${campaign.id}`,
        kind: 'wrap',
        date: campaign.endDate,
        title: `${campaign.name} wraps up`,
        context: 'Campaign wrap-up day',
        campaignId: campaign.id,
        overdue: false,
      })
    }
  }

  return items.sort(
    (a, b) =>
      a.date.localeCompare(b.date) ||
      UPCOMING_KIND_ORDER[a.kind] - UPCOMING_KIND_ORDER[b.kind],
  )
}

const CALENDAR_KIND_ORDER = { launch: 0, wrap: 1, task: 2 }

export function buildCalendarEvents(campaigns) {
  const eventsByDate = new Map()

  const add = (date, event) => {
    const list = eventsByDate.get(date) ?? []
    list.push(event)
    eventsByDate.set(date, list)
  }

  for (const campaign of campaigns) {
    if (campaign.archived) continue

    const range = formatDateRange(campaign.startDate, campaign.endDate)

    add(campaign.startDate, {
      id: `launch-${campaign.id}`,
      kind: 'launch',
      date: campaign.startDate,
      campaignId: campaign.id,
      campaignName: campaign.name,
      title: campaign.name,
      context: `Launch day · ${range}`,
      done: false,
    })

    if (campaign.endDate !== campaign.startDate) {
      add(campaign.endDate, {
        id: `wrap-${campaign.id}`,
        kind: 'wrap',
        date: campaign.endDate,
        campaignId: campaign.id,
        campaignName: campaign.name,
        title: campaign.name,
        context: `Wrap-up day · ${range}`,
        done: false,
      })
    }

    for (const task of campaign.tasks) {
      add(task.dueDate, {
        id: `task-${task.id}`,
        kind: 'task',
        date: task.dueDate,
        campaignId: campaign.id,
        campaignName: campaign.name,
        title: task.title,
        context: `${campaign.name} · ${task.owner}`,
        done: task.done,
        taskId: task.id,
      })
    }
  }

  for (const list of eventsByDate.values()) {
    list.sort(
      (a, b) =>
        CALENDAR_KIND_ORDER[a.kind] - CALENDAR_KIND_ORDER[b.kind] ||
        Number(a.done) - Number(b.done),
    )
  }

  return eventsByDate
}
