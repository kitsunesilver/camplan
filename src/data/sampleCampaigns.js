import { addDays, todayISO } from '../lib/dates'

export function buildSampleCampaigns(today = todayISO()) {
  return [
    {
      name: 'Q1 Product Launch — Pro Tier',
      goal: 'Drive 1,200 trial sign-ups for the new Pro tier and prove the positioning with mid-market teams.',
      startDate: addDays(today, -12),
      endDate: addDays(today, 35),
      channels: ['Paid Search', 'Social Media', 'Email'],
      budget: 25000,
      actualSpend: 16400,
      status: 'Active',
      tasks: [
        {
          title: 'Lock landing page copy and CTA',
          owner: 'Maya Lin',
          dueDate: addDays(today, -2),
          done: true,
        },
        {
          title: 'Launch LinkedIn and Meta ad sets',
          owner: 'Alex Rivera',
          dueDate: addDays(today, 3),
          done: true,
        },
        {
          title: 'Send announcement to the waitlist',
          owner: 'Samira Patel',
          dueDate: addDays(today, 9),
          done: false,
        },
        {
          title: 'Mid-flight ROAS optimization pass',
          owner: 'Alex Rivera',
          dueDate: addDays(today, 19),
          done: false,
        },
      ],
    },
    {
      name: 'Winter Retention & Loyalty',
      goal: 'Win back 8% of lapsed accounts and lift repeat orders from active customers before the quarter closes.',
      startDate: addDays(today, -7),
      endDate: addDays(today, 24),
      channels: ['Email', 'Content / SEO'],
      budget: 8000,
      actualSpend: 5200,
      status: 'Active',
      tasks: [
        {
          title: 'Segment at-risk accounts',
          owner: 'Samira Patel',
          dueDate: addDays(today, -1),
          done: true,
        },
        {
          title: 'Publish customer spotlight story',
          owner: 'Maya Lin',
          dueDate: addDays(today, 7),
          done: false,
        },
        {
          title: 'Refresh the win-back email sequence',
          owner: 'Samira Patel',
          dueDate: addDays(today, 13),
          done: false,
        },
      ],
    },
    {
      name: 'Developer Summit Sponsorship',
      goal: 'Book 40 qualified demos from engineering leaders attending the two-day summit.',
      startDate: addDays(today, 14),
      endDate: addDays(today, 50),
      channels: ['Events', 'Influencer', 'Social Media'],
      budget: 40000,
      actualSpend: 12000,
      status: 'Draft',
      tasks: [
        {
          title: 'Approve booth design and swag order',
          owner: 'Jordan Lee',
          dueDate: addDays(today, 10),
          done: false,
        },
        {
          title: 'Book three speaker dinners',
          owner: 'Jordan Lee',
          dueDate: addDays(today, 21),
          done: false,
        },
      ],
    },
    {
      name: 'Holiday Brand Awareness',
      goal: 'Keep Camplan top of mind through the holiday break with a short, high-reach video and social push.',
      startDate: addDays(today, -43),
      endDate: addDays(today, -5),
      channels: ['Display / Video', 'Social Media'],
      budget: 15000,
      actualSpend: 15850,
      status: 'Completed',
      tasks: [
        {
          title: 'Compile post-campaign attribution report',
          owner: 'Alex Rivera',
          dueDate: addDays(today, -1),
          done: true,
        },
      ],
    },
  ]
}
