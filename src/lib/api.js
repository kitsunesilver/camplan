import { supabase } from './supabase'

const CAMPAIGN_SELECT = `
  id,
  user_id,
  name,
  goal,
  start_date,
  end_date,
  channels,
  budget,
  actual_spend,
  status,
  archived_at,
  created_at,
  campaign_shares ( id, email, role ),
  tasks ( id, campaign_id, title, owner, due_date, done )
`

function requireClient() {
  if (!supabase) {
    throw new Error('Supabase is not configured for this environment.')
  }
  return supabase
}

function mapTask(row, campaignId) {
  return {
    id: row.id,
    campaignId: row.campaign_id ?? campaignId,
    title: row.title,
    owner: row.owner,
    dueDate: row.due_date,
    done: Boolean(row.done),
  }
}

function mapShare(row) {
  return { id: row.id, email: row.email, role: row.role }
}

function mapCampaign(row) {
  const tasks = Array.isArray(row.tasks) ? row.tasks : []
  const shares = Array.isArray(row.campaign_shares) ? row.campaign_shares : []
  return {
    id: row.id,
    ownerId: row.user_id,
    name: row.name,
    goal: row.goal,
    startDate: row.start_date,
    endDate: row.end_date,
    channels: Array.isArray(row.channels) ? row.channels : [],
    budget: Number(row.budget),
    actualSpend: Number(row.actual_spend),
    status: row.status,
    archived: Boolean(row.archived_at),
    archivedAt: row.archived_at ?? null,
    createdAt: row.created_at,
    shares: shares.map(mapShare).sort((a, b) => a.email.localeCompare(b.email)),
    tasks: tasks
      .map((task) => mapTask(task, row.id))
      .sort(
        (a, b) =>
          a.dueDate.localeCompare(b.dueDate) || a.title.localeCompare(b.title),
      ),
  }
}

function toCampaignRow(input) {
  return {
    name: input.name.trim(),
    goal: input.goal.trim(),
    start_date: input.startDate,
    end_date: input.endDate,
    channels: input.channels,
    budget: Number(input.budget),
    actual_spend: Number(input.actualSpend),
    status: input.status,
    updated_at: new Date().toISOString(),
  }
}

export async function fetchWorkspace() {
  const client = requireClient()
  const { data, error } = await client
    .from('campaigns')
    .select(CAMPAIGN_SELECT)
    .order('created_at', { ascending: false })

  if (error) throw error

  return { campaigns: (data ?? []).map(mapCampaign) }
}

export async function createCampaign(input) {
  const client = requireClient()
  const { data, error } = await client
    .from('campaigns')
    .insert(toCampaignRow(input))
    .select('id')
    .single()

  if (error) throw error
  return data.id
}

export async function updateCampaign(id, input) {
  const client = requireClient()
  const { data, error } = await client
    .from('campaigns')
    .update(toCampaignRow(input))
    .eq('id', id)
    .select('id')
    .single()

  if (error) throw error
  return data.id
}

export async function setCampaignArchived(id, archived) {
  const client = requireClient()
  const now = new Date().toISOString()
  const { data, error } = await client
    .from('campaigns')
    .update({
      archived_at: archived ? now : null,
      updated_at: now,
    })
    .eq('id', id)
    .select('id')
    .single()

  if (error) throw error
  return data.id
}

export async function deleteCampaign(id) {
  const client = requireClient()
  const { error } = await client.from('campaigns').delete().eq('id', id)
  if (error) throw error
}

export async function insertTask(campaignId, input) {
  const client = requireClient()
  const { data, error } = await client
    .from('tasks')
    .insert({
      campaign_id: campaignId,
      title: input.title.trim(),
      owner: input.owner.trim(),
      due_date: input.dueDate,
    })
    .select('id')
    .single()

  if (error) throw error
  return data.id
}

export async function setTaskDone(id, done) {
  const client = requireClient()
  const { data, error } = await client
    .from('tasks')
    .update({ done, updated_at: new Date().toISOString() })
    .eq('id', id)
    .select('id')
    .single()

  if (error) throw error
  return data.id
}

export async function deleteTask(id) {
  const client = requireClient()
  const { error } = await client.from('tasks').delete().eq('id', id)
  if (error) throw error
}

export async function shareCampaign(campaignId, email, role) {
  const client = requireClient()
  const { data, error } = await client
    .from('campaign_shares')
    .upsert(
      { campaign_id: campaignId, email: email.toLowerCase(), role },
      { onConflict: 'campaign_id,email' },
    )
    .select('id, email, role')
    .single()

  if (error) throw error
  return mapShare(data)
}

export async function updateCampaignShare(shareId, role) {
  const client = requireClient()
  const { data, error } = await client
    .from('campaign_shares')
    .update({ role })
    .eq('id', shareId)
    .select('id, email, role')
    .single()

  if (error) throw error
  return mapShare(data)
}

export async function removeCampaignShare(shareId) {
  const client = requireClient()
  const { error } = await client
    .from('campaign_shares')
    .delete()
    .eq('id', shareId)

  if (error) throw error
}

export async function seedSampleCampaigns(sampleCampaigns) {
  const client = requireClient()

  const campaignRows = sampleCampaigns.map((campaign) =>
    toCampaignRow(campaign),
  )

  const { data: inserted, error } = await client
    .from('campaigns')
    .insert(campaignRows)
    .select('id, name')

  if (error) throw error

  const idByName = new Map(inserted.map((row) => [row.name, row.id]))
  const taskRows = sampleCampaigns.flatMap((campaign) =>
    campaign.tasks.map((task) => ({
      campaign_id: idByName.get(campaign.name),
      title: task.title,
      owner: task.owner,
      due_date: task.dueDate,
      done: Boolean(task.done),
    })),
  )

  if (taskRows.length === 0) return

  const { error: taskError } = await client.from('tasks').insert(taskRows)

  if (taskError) {
    await client
      .from('campaigns')
      .delete()
      .in(
        'id',
        inserted.map((row) => row.id),
      )
    throw taskError
  }
}
