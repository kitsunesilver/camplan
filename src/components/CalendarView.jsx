import { useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

export default function CalendarView({ campaigns, onSelectCampaign }) {
  const [currentDate, setCurrentDate] = useState(new Date(2026, 11, 1)); // Dec 2026

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const monthName = currentDate.toLocaleString('default', {
    month: 'long',
    year: 'numeric',
  });

  const prevMonth = () => setCurrentDate(new Date(year, month - 1, 1));
  const nextMonth = () => setCurrentDate(new Date(year, month + 1, 1));

  const cells = [];
  for (let i = 0; i < firstDay; i++) cells.push(null);
  for (let d = 1; d <= daysInMonth; d++) cells.push(d);

  const formatDateStr = (day) => {
    const m = String(month + 1).padStart(2, '0');
    const d = String(day).padStart(2, '0');
    return `${year}-${m}-${d}`;
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
      <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100">
        <h2 className="text-base sm:text-lg font-bold text-slate-900">{monthName}</h2>
        <div className="flex items-center gap-1">
          <button
            onClick={prevMonth}
            className="p-2 rounded-xl hover:bg-slate-100 text-slate-600 cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <button
            onClick={nextMonth}
            className="p-2 rounded-xl hover:bg-slate-100 text-slate-600 cursor-pointer"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Desktop / Tablet Grid */}
      <div className="hidden sm:grid grid-cols-7 border-b border-slate-100 bg-slate-50 text-xs font-semibold text-slate-500 text-center py-2">
        {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((d) => (
          <div key={d}>{d}</div>
        ))}
      </div>

      <div className="hidden sm:grid grid-cols-7 auto-rows-fr">
        {cells.map((day, idx) => {
          if (!day) {
            return (
              <div
                key={`empty-${idx}`}
                className="min-h-24 border-b border-r border-slate-100 bg-slate-50/40"
              />
            );
          }
          const dateStr = formatDateStr(day);
          const dayCampaigns = campaigns.filter(
            (c) => dateStr >= c.startDate && dateStr <= c.endDate
          );

          return (
            <div
              key={dateStr}
              className="min-h-24 p-1.5 border-b border-r border-slate-100 flex flex-col gap-1"
            >
              <span className="text-xs font-semibold text-slate-500 px-1">
                {day}
              </span>
              <div className="space-y-1 overflow-y-auto max-h-20">
                {dayCampaigns.map((c) => (
                  <button
                    key={c.id}
                    onClick={() => onSelectCampaign(c)}
                    className="w-full text-left px-1.5 py-0.5 rounded bg-indigo-50 hover:bg-indigo-100 text-indigo-700 text-[11px] font-medium truncate cursor-pointer"
                    title={c.name}
                  >
                    {c.name}
                  </button>
                ))}
              </div>
            </div>
          );
        })}
      </div>

      {/* Mobile Agenda View */}
      <div className="sm:hidden divide-y divide-slate-100">
        {campaigns.map((c) => (
          <div
            key={c.id}
            onClick={() => onSelectCampaign(c)}
            className="p-4 flex items-center justify-between gap-3 active:bg-slate-50 cursor-pointer"
          >
            <div className="min-w-0">
              <p className="text-sm font-semibold text-slate-900 truncate">{c.name}</p>
              <p className="text-xs text-slate-500 mt-0.5">
                {c.startDate} → {c.endDate}
              </p>
            </div>
            <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-indigo-50 text-indigo-700 shrink-0">
              {c.status}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
