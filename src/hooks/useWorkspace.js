import { useCallback, useMemo } from 'react'
import useSWR from 'swr'
import {
  createCampaign,
  deleteCampaign,
  deleteTask,
  fetchWorkspace,
  insertTask,
  removeCampaignShare,
  seedSampleCampaigns,
  setCampaignArchived,
  setTaskDone,
  shareCampaign as addCampaignShare,
  updateCampaign,
  updateCampaignShare,
} from '../lib/api'
import { getCampaignAccess } from '../lib/campaigns'
import { buildSampleCampaigns } from '../data/sampleCampaigns'

export function useWorkspace(user) {
  const key = user?.id ? ['workspace', user.id] : null

  const { data, error, isLoading, isValidating, mutate } = useSWR(
    key,
    fetchWorkspace,
    {
      revalidateOnFocus: true,
      shouldRetryOnError: false,
    },
  )

  const campaigns = useMemo(
    () =>
      (data?.campaigns ?? []).map((campaign) => ({
        ...campaign,
        ...getCampaignAccess(campaign, user),
      })),
    [data, user],
  )

  const create = useCallback(
    async (input) => {
      const id = await createCampaign(input)
      await mutate()
      return id
    },
    [mutate],
  )

  const update = useCallback(
    async (id, input) => {
      await updateCampaign(id, input)
      await mutate()
    },
    [mutate],
  )

  const setArchived = useCallback(
    async (id, archived) => {
      await setCampaignArchived(id, archived)
      await mutate()
    },
    [mutate],
  )

  const remove = useCallback(
    async (id) => {
      await deleteCampaign(id)
      await mutate()
    },
    [mutate],
  )

  const addTask = useCallback(
    async (campaignId, input) => {
      await insertTask(campaignId, input)
      await mutate()
    },
    [mutate],
  )

  const toggleTask = useCallback(
    async (taskId, done) => {
      const optimisticData = (current) => {
        if (!current) return current
        return {
          ...current,
          campaigns: current.campaigns.map((campaign) => ({
            ...campaign,
            tasks: campaign.tasks.map((task) =>
              task.id === taskId ? { ...task, done } : task,
            ),
          })),
        }
      }

      await mutate(
        async () => {
          await setTaskDone(taskId, done)
        },
        {
          optimisticData,
          rollbackOnError: true,
          populateCache: false,
          revalidate: true,
        },
      )
    },
    [mutate],
  )

  const removeTask = useCallback(
    async (taskId) => {
      await deleteTask(taskId)
      await mutate()
    },
    [mutate],
  )

  const shareCampaign = useCallback(
    async (campaignId, email, role) => {
      await addCampaignShare(campaignId, email, role)
      await mutate()
    },
    [mutate],
  )

  const updateShareRole = useCallback(
    async (shareId, role) => {
      await updateCampaignShare(shareId, role)
      await mutate()
    },
    [mutate],
  )

  const removeShare = useCallback(
    async (shareId) => {
      await removeCampaignShare(shareId)
      await mutate()
    },
    [mutate],
  )

  const seedSample = useCallback(async () => {
    await seedSampleCampaigns(buildSampleCampaigns())
    await mutate()
  }, [mutate])

  return {
    campaigns,
    data,
    error,
    isLoading,
    isValidating,
    mutate,
    createCampaign: create,
    updateCampaign: update,
    setCampaignArchived: setArchived,
    deleteCampaign: remove,
    addTask,
    toggleTask,
    deleteTask: removeTask,
    shareCampaign,
    updateShareRole,
    removeShare,
    seedSample,
  }
}
