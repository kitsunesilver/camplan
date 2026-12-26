import { useState } from 'react';
import { Calendar, CheckSquare, DollarSign, Megaphone, Plus } from 'lucide-react';
import { STATUSES } from '../data/initialData';

const STATUS_COLORS = {
  Active: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  Draft: 'bg-slate-100 text-slate-600 border-slate-200',
  Paused: 'bg-amber-50 text-amber-700 border-amber-200',
  Completed: 'bg-indigo-50 text-indigo-700 border-indigo-200',
};

export default function DashboardView({
  campaigns,
  onSelectCampaign,
  onNewCampaign,
}) {
  const [statusFilter, setStatusFilter] = useState('All');

  const activeCount = campaigns.filter((c) => c.status === 'Active').length;
  const totalBudget = campaigns.reduce((sum, c) => sum + (c.budget || 0), 0);
  const totalSpend = campaigns.reduce((sum, c) => sum + (c.actualSpend || 0), 0);
  const openTasks = campaigns.reduce(
    (sum, c) => sum + (c.tasks?.filter((t) => !t.done).length || 0),
    0
  );

  const filtered =
    statusFilter === 'All'
      ? campaigns
      : campaigns.filter((c) => c.status === statusFilter);

  return (
    <div className="space-y-6">
      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-semibold uppercase tracking-wider">Active</span>
            <Megaphone className="w-4 h-4 text-indigo-600" />
          </div>
          <p className="text-2xl font-bold text-slate-900">{activeCount}</p>
          <p className="text-xs text-slate-500 mt-0.5">of {campaigns.length} total</p>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-semibold uppercase tracking-wider">Planned</span>
            <DollarSign className="w-4 h-4 text-emerald-600" />
          </div>
          <p className="text-2xl font-bold text-slate-900">
            ${totalBudget.toLocaleString()}
          </p>
          <p className="text-xs text-slate-500 mt-0.5">Total budget</p>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-semibold uppercase tracking-wider">Actual</span>
            <DollarSign className="w-4 h-4 text-amber-600" />
          </div>
          <p className="text-2xl font-bold text-slate-900">
            ${totalSpend.toLocaleString()}
          </p>
          <p className="text-xs text-slate-500 mt-0.5">
            {totalBudget ? Math.round((totalSpend / totalBudget) * 100) : 0}% utilized
          </p>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-semibold uppercase tracking-wider">Open Tasks</span>
            <CheckSquare className="w-4 h-4 text-rose-500" />
          </div>
          <p className="text-2xl font-bold text-slate-900">{openTasks}</p>
          <p className="text-xs text-slate-500 mt-0.5">Across all campaigns</p>
        </div>
      </div>

      {/* Filter & Action Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0">
          {['All', ...STATUSES].map((st) => (
            <button
              key={st}
              onClick={() => setStatusFilter(st)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition cursor-pointer ${
                statusFilter === st
                  ? 'bg-slate-900 text-white'
                  : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-100'
              }`}
            >
              {st}
            </button>
          ))}
        </div>

        <button
          onClick={onNewCampaign}
          className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold transition cursor-pointer shrink-0"
        >
          <Plus className="w-4 h-4" />
          New Campaign
        </button>
      </div>

      {/* Campaign Cards */}
      {filtered.length === 0 ? (
        <div className="bg-white rounded-2xl border border-dashed border-slate-300 p-10 text-center">
          <p className="text-slate-500 text-sm">No campaigns match this filter.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filtered.map((camp) => {
            const doneTasks = camp.tasks?.filter((t) => t.done).length || 0;
            const totalTasks = camp.tasks?.length || 0;
            const spendPct = camp.budget
              ? Math.min(100, Math.round((camp.actualSpend / camp.budget) * 100))
              : 0;
            const overBudget = camp.actualSpend > camp.budget;

            return (
              <div
                key={camp.id}
                onClick={() => onSelectCampaign(camp)}
                className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs hover:shadow-md hover:border-indigo-200 transition cursor-pointer flex flex-col justify-between gap-4"
              >
                <div>
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <h3 className="font-bold text-slate-900 text-base leading-snug">
                      {camp.name}
                    </h3>
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-xs font-semibold border shrink-0 ${
                        STATUS_COLORS[camp.status] || STATUS_COLORS.Draft
                      }`}
                    >
                      {camp.status}
                    </span>
                  </div>
                  <p className="text-sm text-slate-500 line-clamp-2">{camp.goal}</p>

                  <div className="flex flex-wrap gap-1.5 mt-3">
                    {camp.channels.map((ch) => (
                      <span
                        key={ch}
                        className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-600 text-xs font-medium"
                      >
                        {ch}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="space-y-3 pt-2 border-t border-slate-100">
                  <div>
                    <div className="flex justify-between text-xs mb-1">
                      <span className="text-slate-500">
                        Spend: ${camp.actualSpend.toLocaleString()} / $
                        {camp.budget.toLocaleString()}
                      </span>
                      <span
                        className={`font-semibold ${
                          overBudget ? 'text-rose-600' : 'text-slate-700'
                        }`}
                      >
                        {spendPct}%
                      </span>
                    </div>
                    <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full ${
                          overBudget ? 'bg-rose-500' : 'bg-indigo-600'
                        }`}
                        style={{ width: `${spendPct}%` }}
                      />
                    </div>
                  </div>

                  <div className="flex items-center justify-between text-xs text-slate-500">
                    <span className="inline-flex items-center gap-1">
                      <Calendar className="w-3.5 h-3.5" />
                      {camp.startDate} → {camp.endDate}
                    </span>
                    <span className="inline-flex items-center gap-1 font-medium text-slate-700">
                      <CheckSquare className="w-3.5 h-3.5 text-indigo-500" />
                      {doneTasks}/{totalTasks} tasks
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
