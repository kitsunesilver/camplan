import { useState } from 'react';
import { Calendar, CheckCircle2, Circle, Plus, Trash2, User, X } from 'lucide-react';

export default function CampaignDetailModal({
  campaign,
  onClose,
  onUpdateCampaign,
  onEditCampaign,
  onDeleteCampaign,
}) {
  const [taskTitle, setTaskTitle] = useState('');
  const [taskOwner, setTaskOwner] = useState('');
  const [taskDue, setTaskDue] = useState(
    campaign?.endDate || new Date().toISOString().slice(0, 10)
  );

  if (!campaign) return null;

  const handleAddTask = (e) => {
    e.preventDefault();
    if (!taskTitle.trim() || !taskOwner.trim() || !taskDue) return;
    const newTask = {
      id: `t-${Date.now()}`,
      title: taskTitle.trim(),
      owner: taskOwner.trim(),
      dueDate: taskDue,
      done: false,
    };
    onUpdateCampaign({
      ...campaign,
      tasks: [...(campaign.tasks || []), newTask],
    });
    setTaskTitle('');
    setTaskOwner('');
  };

  const toggleTask = (taskId) => {
    onUpdateCampaign({
      ...campaign,
      tasks: campaign.tasks.map((t) =>
        t.id === taskId ? { ...t, done: !t.done } : t
      ),
    });
  };

  const deleteTask = (taskId) => {
    onUpdateCampaign({
      ...campaign,
      tasks: campaign.tasks.filter((t) => t.id !== taskId),
    });
  };

  const pct = campaign.budget
    ? Math.min(100, Math.round((campaign.actualSpend / campaign.budget) * 100))
    : 0;

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4">
      <div className="bg-white w-full sm:max-w-2xl rounded-t-2xl sm:rounded-2xl shadow-xl max-h-[92vh] flex flex-col">
        <div className="flex items-start justify-between px-5 py-4 border-b border-slate-100 gap-3">
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h2 className="text-lg font-bold text-slate-900">{campaign.name}</h2>
              <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-indigo-50 text-indigo-700">
                {campaign.status}
              </span>
            </div>
            <p className="text-sm text-slate-500 mt-1">{campaign.goal}</p>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 overflow-y-auto space-y-6">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-slate-50 p-3.5 rounded-xl">
            <div>
              <p className="text-xs text-slate-500">Start</p>
              <p className="text-sm font-semibold text-slate-800">{campaign.startDate}</p>
            </div>
            <div>
              <p className="text-xs text-slate-500">End</p>
              <p className="text-sm font-semibold text-slate-800">{campaign.endDate}</p>
            </div>
            <div>
              <p className="text-xs text-slate-500">Budget</p>
              <p className="text-sm font-semibold text-slate-800">
                ${campaign.budget.toLocaleString()}
              </p>
            </div>
            <div>
              <p className="text-xs text-slate-500">Actual Spend</p>
              <p className="text-sm font-semibold text-slate-800">
                ${campaign.actualSpend.toLocaleString()} ({pct}%)
              </p>
            </div>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2">
              Channels
            </h3>
            <div className="flex flex-wrap gap-1.5">
              {campaign.channels.map((ch) => (
                <span
                  key={ch}
                  className="px-2.5 py-1 rounded-full bg-slate-100 text-slate-700 text-xs font-medium"
                >
                  {ch}
                </span>
              ))}
            </div>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-3">
              Campaign Tasks ({campaign.tasks?.length || 0})
            </h3>

            <form onSubmit={handleAddTask} className="grid grid-cols-1 sm:grid-cols-12 gap-2 mb-4">
              <input
                type="text"
                placeholder="Task title..."
                value={taskTitle}
                onChange={(e) => setTaskTitle(e.target.value)}
                className="sm:col-span-5 px-3 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
              <input
                type="text"
                placeholder="Owner"
                value={taskOwner}
                onChange={(e) => setTaskOwner(e.target.value)}
                className="sm:col-span-3 px-3 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
              <input
                type="date"
                value={taskDue}
                onChange={(e) => setTaskDue(e.target.value)}
                className="sm:col-span-3 px-3 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
              <button
                type="submit"
                className="sm:col-span-1 py-2 px-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl flex items-center justify-center cursor-pointer"
                title="Add task"
              >
                <Plus className="w-4 h-4" />
              </button>
            </form>

            <div className="space-y-2">
              {(!campaign.tasks || campaign.tasks.length === 0) && (
                <p className="text-sm text-slate-400 text-center py-4">
                  No tasks yet. Add one above.
                </p>
              )}
              {campaign.tasks?.map((task) => (
                <div
                  key={task.id}
                  className="flex items-center justify-between gap-3 p-3 rounded-xl border border-slate-100 hover:border-slate-200 bg-white"
                >
                  <button
                    onClick={() => toggleTask(task.id)}
                    className="flex items-start gap-3 text-left flex-1 min-w-0 cursor-pointer"
                  >
                    {task.done ? (
                      <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0 mt-0.5" />
                    ) : (
                      <Circle className="w-5 h-5 text-slate-300 shrink-0 mt-0.5" />
                    )}
                    <div className="min-w-0">
                      <p
                        className={`text-sm font-medium truncate ${
                          task.done ? 'line-through text-slate-400' : 'text-slate-800'
                        }`}
                      >
                        {task.title}
                      </p>
                      <div className="flex items-center gap-3 text-xs text-slate-500 mt-0.5">
                        <span className="inline-flex items-center gap-1">
                          <User className="w-3 h-3" /> {task.owner}
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <Calendar className="w-3 h-3" /> {task.dueDate}
                        </span>
                      </div>
                    </div>
                  </button>
                  <button
                    onClick={() => deleteTask(task.id)}
                    className="p-1.5 text-slate-400 hover:text-rose-600 rounded-lg cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between px-5 py-3.5 border-t border-slate-100 bg-slate-50 rounded-b-2xl">
          <button
            onClick={() => {
              onDeleteCampaign(campaign.id);
              onClose();
            }}
            className="text-sm font-medium text-rose-600 hover:text-rose-700 cursor-pointer"
          >
            Delete Campaign
          </button>
          <div className="flex gap-2">
            <button
              onClick={() => {
                onClose();
                onEditCampaign(campaign);
              }}
              className="px-4 py-2 rounded-xl text-sm font-semibold bg-white border border-slate-200 text-slate-700 hover:bg-slate-100 cursor-pointer"
            >
              Edit Details
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
