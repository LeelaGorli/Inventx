'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { Clock, Play, Plus, X } from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';
import { PageHeader } from '@/components/ui/PageHeader';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { useAppStore } from '@/context/AppStoreContext';
import { formatDate } from '@/lib/format';

export default function TimesheetPage() {
  const { timesheets, projects, currentUser, addTimesheet, startTimer } = useAppStore();

  const [filterStatus, setFilterStatus] = useState('All Timesheets');
  const [modalOpen, setModalOpen] = useState(false);

  const [projectId, setProjectId] = useState(projects[0]?.id || '');
  const [taskName, setTaskName] = useState('Site Commissioning & Inspection');
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [hours, setHours] = useState('4.5');
  const [billable, setBillable] = useState(true);
  const [notes, setNotes] = useState('');

  const filtered = useMemo(() => {
    return timesheets.filter((t) => {
      if (filterStatus === 'Billable') return t.billable;
      if (filterStatus === 'Logged') return t.status === 'Logged';
      if (filterStatus === 'Invoiced') return t.status === 'Invoiced';
      return true;
    });
  }, [filterStatus, timesheets]);

  const totalHours = filtered.reduce((s, t) => s + t.hours, 0);
  const billableHours = filtered.filter((t) => t.billable).reduce((s, t) => s + t.hours, 0);

  const handleLog = (e: React.FormEvent) => {
    e.preventDefault();
    const proj = projects.find((p) => p.id === (projectId || projects[0]?.id));
    if (!proj) return;
    addTimesheet({
      date,
      projectId: proj.id,
      projectName: proj.name,
      customerName: proj.customerName,
      taskName,
      userName: currentUser?.name || 'Rajesh Kumar',
      hours: Number(hours) || 1,
      billable,
      status: 'Logged',
      notes: notes || 'Field execution work',
    });
    setNotes('');
    setModalOpen(false);
  };

  return (
    <AppShell>
      <PageHeader
        title="Timesheet"
        filterOptions={['All Timesheets', 'Billable', 'Logged', 'Invoiced']}
        selectedFilter={filterStatus}
        onFilterChange={setFilterStatus}
        primaryActionLabel="Log Time"
        onPrimaryAction={() => setModalOpen(true)}
        secondaryAction={
          <button
            type="button"
            onClick={() => projects[0] && startTimer(projects[0].id)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-slate-200 bg-white hover:bg-slate-50 text-xs font-medium text-slate-700 cursor-pointer"
          >
            <Play className="w-3.5 h-3.5 text-[#18b277]" /> Start Live Timer
          </button>
        }
      />

      <div className="p-5 space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="bg-white border border-slate-200 rounded-xl p-4">
            <p className="text-xs text-slate-500">Total Logged Hours</p>
            <p className="text-xl font-bold text-slate-900 mt-1">{totalHours.toFixed(1)} hrs</p>
          </div>
          <div className="bg-white border border-slate-200 rounded-xl p-4">
            <p className="text-xs text-slate-500">Billable Hours</p>
            <p className="text-xl font-bold text-[#18b277] mt-1">{billableHours.toFixed(1)} hrs</p>
          </div>
          <div className="bg-white border border-slate-200 rounded-xl p-4">
            <p className="text-xs text-slate-500">Entries Count</p>
            <p className="text-xl font-bold text-slate-900 mt-1">{filtered.length}</p>
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl overflow-x-auto shadow-2xs">
          <table className="w-full text-[13px]">
            <thead className="bg-[#f9fafb] border-b border-slate-200 text-[11px] font-semibold uppercase text-slate-500">
              <tr>
                <th className="text-left px-4 py-3">Date</th>
                <th className="text-left px-4 py-3">Project &amp; Customer</th>
                <th className="text-left px-4 py-3">Task / Notes</th>
                <th className="text-left px-4 py-3">Engineer</th>
                <th className="text-right px-4 py-3">Hours</th>
                <th className="text-center px-4 py-3">Billable</th>
                <th className="text-right px-4 py-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((ts) => (
                <tr key={ts.id} className="hover:bg-slate-50/70">
                  <td className="px-4 py-3 text-slate-600 whitespace-nowrap">{formatDate(ts.date)}</td>
                  <td className="px-4 py-3">
                    <Link
                      href={`/time-tracking/projects/${ts.projectId}`}
                      className="font-medium text-blue-600 hover:underline"
                    >
                      {ts.projectName}
                    </Link>
                    <p className="text-[11px] text-slate-500">{ts.customerName}</p>
                  </td>
                  <td className="px-4 py-3">
                    <p className="font-medium text-slate-800">{ts.taskName}</p>
                    <p className="text-[11px] text-slate-500">{ts.notes}</p>
                  </td>
                  <td className="px-4 py-3 text-slate-700">{ts.userName}</td>
                  <td className="px-4 py-3 text-right font-bold text-slate-900">{ts.hours}h</td>
                  <td className="px-4 py-3 text-center">
                    <span
                      className={`text-[11px] font-medium ${
                        ts.billable ? 'text-emerald-700' : 'text-slate-400'
                      }`}
                    >
                      {ts.billable ? 'Billable' : 'Non-billable'}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <StatusBadge status={ts.status} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl max-w-md w-full shadow-2xl border border-slate-200 overflow-hidden">
            <div className="px-5 py-3.5 bg-[#1e233a] text-white flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Clock className="w-4 h-4 text-[#18b277]" />
                <h3 className="text-sm font-semibold">Log Time Entry</h3>
              </div>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="p-1 rounded hover:bg-white/10 text-slate-300 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleLog} className="p-5 space-y-3.5 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Project</label>
                <select
                  value={projectId || projects[0]?.id}
                  onChange={(e) => setProjectId(e.target.value)}
                  className="w-full h-9 px-2.5 border border-slate-200 rounded-md bg-white"
                >
                  {projects.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Task Name</label>
                <input
                  type="text"
                  required
                  value={taskName}
                  onChange={(e) => setTaskName(e.target.value)}
                  className="w-full h-9 px-3 border border-slate-200 rounded-md"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Date</label>
                  <input
                    type="date"
                    required
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    className="w-full h-9 px-2.5 border border-slate-200 rounded-md"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Hours Spent</label>
                  <input
                    type="number"
                    step="0.25"
                    min="0.25"
                    required
                    value={hours}
                    onChange={(e) => setHours(e.target.value)}
                    className="w-full h-9 px-2.5 border border-slate-200 rounded-md"
                  />
                </div>
              </div>
              <label className="flex items-center gap-2 font-medium text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={billable}
                  onChange={(e) => setBillable(e.target.checked)}
                />
                Billable to Customer
              </label>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Notes</label>
                <textarea
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="w-full p-2.5 border border-slate-200 rounded-md"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-1.5 rounded border border-slate-200 text-slate-600 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="inline-flex items-center gap-1 px-4 py-1.5 rounded bg-[#18b277] text-white font-semibold hover:bg-[#139b66] cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" /> Save Entry
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </AppShell>
  );
}
