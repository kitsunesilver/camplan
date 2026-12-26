export default function SpendView({ campaigns, onSelectCampaign }) {
  const totalPlanned = campaigns.reduce((s, c) => s + (c.budget || 0), 0);
  const totalActual = campaigns.reduce((s, c) => s + (c.actualSpend || 0), 0);
  const variance = totalPlanned - totalActual;

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            Total Planned
          </p>
          <p className="text-2xl font-bold text-slate-900 mt-1">
            ${totalPlanned.toLocaleString()}
          </p>
        </div>
        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            Total Actual Spend
          </p>
          <p className="text-2xl font-bold text-indigo-600 mt-1">
            ${totalActual.toLocaleString()}
          </p>
        </div>
        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            Remaining Budget
          </p>
          <p
            className={`text-2xl font-bold mt-1 ${
              variance < 0 ? 'text-rose-600' : 'text-emerald-600'
            }`}
          >
            {variance < 0 ? '-' : ''}${Math.abs(variance).toLocaleString()}
          </p>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs p-5 space-y-5">
        <h2 className="text-base font-bold text-slate-900">
          Planned vs. Actual Spend by Campaign
        </h2>

        <div className="space-y-5">
          {campaigns.map((c) => {
            const maxVal = Math.max(c.budget, c.actualSpend, 1);
            const plannedW = Math.round((c.budget / maxVal) * 100);
            const actualW = Math.round((c.actualSpend / maxVal) * 100);
            const over = c.actualSpend > c.budget;

            return (
              <div
                key={c.id}
                onClick={() => onSelectCampaign(c)}
                className="space-y-2 p-3 rounded-xl hover:bg-slate-50 transition cursor-pointer"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                  <span className="text-sm font-semibold text-slate-800">{c.name}</span>
                  <span className="text-xs text-slate-500">
                    Planned: ${c.budget.toLocaleString()} · Actual:{' '}
                    <strong className={over ? 'text-rose-600' : 'text-slate-900'}>
                      ${c.actualSpend.toLocaleString()}
                    </strong>
                  </span>
                </div>

                <div className="space-y-1.5">
                  <div className="flex items-center gap-2">
                    <span className="w-14 text-[11px] text-slate-400">Planned</span>
                    <div className="flex-1 h-2.5 bg-slate-100 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-slate-400 rounded-full"
                        style={{ width: `${plannedW}%` }}
                      />
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="w-14 text-[11px] text-slate-400">Actual</span>
                    <div className="flex-1 h-2.5 bg-slate-100 rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full ${
                          over ? 'bg-rose-500' : 'bg-indigo-600'
                        }`}
                        style={{ width: `${actualW}%` }}
                      />
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
