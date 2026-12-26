export const CHANNELS = [
  'Paid Search',
  'Social Media',
  'Email',
  'Content / SEO',
  'Events',
  'Influencer',
  'Display / Video',
];

export const STATUSES = ['Draft', 'Active', 'Paused', 'Completed'];

export const INITIAL_CAMPAIGNS = [
  {
    id: 'camp-1',
    name: 'Q1 Product Launch — Pro Tier',
    goal: 'Drive 1,200 qualified trial signups for the new Pro Tier.',
    startDate: '2026-12-15',
    endDate: '2027-01-31',
    channels: ['Paid Search', 'Social Media', 'Email'],
    budget: 25000,
    actualSpend: 16400,
    status: 'Active',
    tasks: [
      { id: 't-1', title: 'Finalize landing page copy & CTA', owner: 'Maya Lin', dueDate: '2026-12-28', done: true },
      { id: 't-2', title: 'Launch LinkedIn & Meta ad sets', owner: 'Alex Rivera', dueDate: '2026-12-30', done: true },
      { id: 't-3', title: 'Send announcement email to waitlist', owner: 'Samira Patel', dueDate: '2027-01-05', done: false },
      { id: 't-4', title: 'Mid-campaign ROAS optimization', owner: 'Alex Rivera', dueDate: '2027-01-15', done: false },
    ],
  },
  {
    id: 'camp-2',
    name: 'Winter Retention & Loyalty',
    goal: 'Reduce Q1 churn by 18% among annual subscribers.',
    startDate: '2026-12-20',
    endDate: '2027-01-20',
    channels: ['Email', 'Content / SEO'],
    budget: 8000,
    actualSpend: 5200,
    status: 'Active',
    tasks: [
      { id: 't-5', title: 'Segment at-risk accounts', owner: 'Samira Patel', dueDate: '2026-12-26', done: true },
      { id: 't-6', title: 'Publish customer spotlight case study', owner: 'Jordan Lee', dueDate: '2027-01-03', done: false },
    ],
  },
  {
    id: 'camp-3',
    name: 'Developer Summit Sponsorship',
    goal: 'Generate 350 enterprise leads at DevSummit 2027.',
    startDate: '2027-01-10',
    endDate: '2027-02-15',
    channels: ['Events', 'Influencer', 'Social Media'],
    budget: 40000,
    actualSpend: 12000,
    status: 'Draft',
    tasks: [
      { id: 't-7', title: 'Approve booth design & swag order', owner: 'Maya Lin', dueDate: '2027-01-08', done: false },
      { id: 't-8', title: 'Book 3 keynote speaker dinners', owner: 'Jordan Lee', dueDate: '2027-01-18', done: false },
    ],
  },
  {
    id: 'camp-4',
    name: 'Holiday Brand Awareness',
    goal: 'Reach 500k impressions across YouTube & Display.',
    startDate: '2026-11-15',
    endDate: '2026-12-22',
    channels: ['Display / Video', 'Social Media'],
    budget: 15000,
    actualSpend: 15850,
    status: 'Completed',
    tasks: [
      { id: 't-9', title: 'Compile post-campaign attribution report', owner: 'Alex Rivera', dueDate: '2026-12-24', done: true },
    ],
  },
];
