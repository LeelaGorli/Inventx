'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  Calendar,
  Camera,
  CheckCircle2,
  ClipboardCheck,
  FolderKanban,
  LayoutList,
  Plus,
  Search,
  Table2,
  X,
} from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';
import { useAppStore } from '@/context/AppStoreContext';
import { WorkProgressEntry, WorkProgressImage, WorkProgressStatus } from '@/types';
import { formatDate } from '@/lib/format';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { AddWorkProgressModal } from '@/components/work-progress/AddWorkProgressModal';
import { WorkProgressTimelineCard } from '@/components/work-progress/WorkProgressTimelineCard';
import { WorkProgressLightbox } from '@/components/work-progress/WorkProgressLightbox';

export default function WorkProgressPage() {
  const { workProgress, projects, currentUser, reviewWorkProgress } = useAppStore();

  const [projectFilter, setProjectFilter] = useState<string>('all');
  const [dateFilter, setDateFilter] = useState<string>('');
  const [statusFilter, setStatusFilter] = useState<'all' | WorkProgressStatus>('all');
  const [search, setSearch] = useState('');
  const [viewMode, setViewMode] = useState<'timeline' | 'table'>('timeline');
  const [addOpen, setAddOpen] = useState(false);

  const [lightboxState, setLightboxState] = useState<{
    images: WorkProgressImage[];
    index: number | null;
    title?: string;
    subtitle?: string;
  }>({ images: [], index: null });

  const todayStr = new Date().toISOString().slice(0, 10);

  const filteredEntries = useMemo(() => {
    return [...workProgress]
      .sort((a, b) => {
        if (a.date !== b.date) return b.date.localeCompare(a.date);
        return b.createdAt.localeCompare(a.createdAt);
      })
      .filter((entry) => {
        if (projectFilter !== 'all' && entry.projectId !== projectFilter) return false;
        if (dateFilter && entry.date !== dateFilter) return false;
        if (statusFilter !== 'all' && entry.status !== statusFilter) return false;
        const q = search.trim().toLowerCase();
        if (q) {
          return (
            entry.projectName.toLowerCase().includes(q) ||
            entry.customerName.toLowerCase().includes(q) ||
            entry.taskTitle.toLowerCase().includes(q) ||
            entry.workCompleted.toLowerCase().includes(q) ||
            entry.loggedByName.toLowerCase().includes(q)
          );
        }
        return true;
      });
  }, [dateFilter, projectFilter, search, statusFilter, workProgress]);

  const groupedByDate = useMemo(() => {
    const groups = new Map<string, WorkProgressEntry[]>();
    filteredEntries.forEach((entry) => {
      const existing = groups.get(entry.date) || [];
      existing.push(entry);
      groups.set(entry.date, existing);
    });
    return Array.from(groups.entries());
  }, [filteredEntries]);

  const stats = useMemo(() => {
    const uniqueProjects = new Set(workProgress.map((w) => w.projectId)).size;
    const totalPhotos = workProgress.reduce((s, w) => s + w.images.length, 0);
    const pendingReview = workProgress.filter((w) => w.status === 'Submitted').length;
    const todayCount = workProgress.filter((w) => w.date === todayStr).length;
    return {
      total: workProgress.length,
      uniqueProjects,
      totalPhotos,
      pendingReview,
      todayCount,
    };
  }, [todayStr, workProgress]);

  const openLightbox = (images: WorkProgressImage[], index: number, entry: WorkProgressEntry) => {
    setLightboxState({
      images,
      index,
      title: `${entry.projectName} · ${entry.taskTitle}`,
      subtitle: `${formatDate(entry.date)} · ${entry.loggedByName}`,
    });
  };

  const isManager = currentUser?.role === 'manager';

  return (
    <AppShell>
      {/* Top Header */}
      <div className="bg-white border-b border-slate-200 px-6 py-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-[17px] font-bold text-slate-900">
            {isManager
              ? 'Manager Project Work Progress & Site Photo Review'
              : 'Daily Work Progress & Site Photo Log'}
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            {isManager
              ? 'Inspect daily field execution updates, completion % and uploaded site photos across projects by date.'
              : 'Select a project & date, record work completed today, and upload multiple site photos for Manager review.'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="inline-flex items-center bg-slate-100 rounded-md p-0.5 text-xs">
            <button
              type="button"
              onClick={() => setViewMode('timeline')}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded font-medium cursor-pointer transition ${
                viewMode === 'timeline' ? 'bg-white text-slate-900 shadow-2xs' : 'text-slate-600'
              }`}
            >
              <LayoutList className="w-3.5 h-3.5" /> Timeline View
            </button>
            <button
              type="button"
              onClick={() => setViewMode('table')}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded font-medium cursor-pointer transition ${
                viewMode === 'table' ? 'bg-white text-slate-900 shadow-2xs' : 'text-slate-600'
              }`}
            >
              <Table2 className="w-3.5 h-3.5" /> Table View
            </button>
          </div>

          {currentUser?.role !== 'customer' && (
            <button
              type="button"
              onClick={() => setAddOpen(true)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md bg-[#18b277] hover:bg-[#139b66] text-white text-xs font-semibold shadow-xs cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5 stroke-[2.5]" /> Log Work Progress
            </button>
          )}
        </div>
      </div>

      <div className="p-5 md:p-6 space-y-5 max-w-[1380px] mx-auto">
        {/* KPI Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <button
            type="button"
            onClick={() => setStatusFilter('all')}
            className={`text-left p-4 rounded-xl border transition cursor-pointer ${
              statusFilter === 'all'
                ? 'bg-slate-50 border-slate-400 shadow-xs'
                : 'bg-white border-slate-200 hover:border-slate-300'
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold uppercase text-slate-500">Total Progress Logs</span>
              <Calendar className="w-4 h-4 text-slate-500" />
            </div>
            <p className="text-2xl font-bold text-slate-900 mt-1">{stats.total}</p>
            <p className="text-xs text-slate-500 mt-0.5">
              {stats.todayCount} update(s) logged for today
            </p>
          </button>

          <div className="bg-white border border-slate-200 rounded-xl p-4">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold uppercase text-blue-700">Projects Tracked</span>
              <FolderKanban className="w-4 h-4 text-blue-600" />
            </div>
            <p className="text-2xl font-bold text-slate-900 mt-1">{stats.uniqueProjects}</p>
            <p className="text-xs text-slate-500 mt-0.5">
              Out of {projects.length} active engineering projects
            </p>
          </div>

          <div className="bg-white border border-slate-200 rounded-xl p-4">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold uppercase text-cyan-700">Site Photos Uploaded</span>
              <Camera className="w-4 h-4 text-cyan-600" />
            </div>
            <p className="text-2xl font-bold text-slate-900 mt-1">{stats.totalPhotos}</p>
            <p className="text-xs text-slate-500 mt-0.5">
              Multi-image visual proof stored per project date
            </p>
          </div>

          <button
            type="button"
            onClick={() => setStatusFilter('Submitted')}
            className={`text-left p-4 rounded-xl border transition cursor-pointer ${
              statusFilter === 'Submitted'
                ? 'bg-sky-50 border-sky-400 shadow-xs'
                : 'bg-white border-slate-200 hover:border-sky-300'
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold uppercase text-sky-700">Pending Manager Review</span>
              <ClipboardCheck className="w-4 h-4 text-sky-600" />
            </div>
            <p className="text-2xl font-bold text-slate-900 mt-1">{stats.pendingReview}</p>
            <p className="text-xs text-slate-500 mt-0.5">
              Awaiting Manager acknowledgment &amp; remarks
            </p>
          </button>
        </div>

        {/* Filter & Search Toolbar */}
        <div className="bg-white border border-slate-200 rounded-xl p-4 space-y-3 shadow-2xs">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-center">
            <div className="md:col-span-4 relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search project, task, engineer, or work notes..."
                className="w-full h-9 pl-8 pr-3 text-xs border border-slate-200 rounded-md focus:outline-none focus:border-[#18b277]"
              />
            </div>

            <div className="md:col-span-4">
              <select
                value={projectFilter}
                onChange={(e) => setProjectFilter(e.target.value)}
                className="w-full h-9 px-3 text-xs border border-slate-200 rounded-md bg-white focus:outline-none focus:border-[#18b277]"
              >
                <option value="all">All Projects ({projects.length})</option>
                {projects.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name} — {p.customerName}
                  </option>
                ))}
              </select>
            </div>

            <div className="md:col-span-4 flex items-center gap-2">
              <input
                type="date"
                value={dateFilter}
                onChange={(e) => setDateFilter(e.target.value)}
                className="flex-1 h-9 px-3 text-xs border border-slate-200 rounded-md bg-white focus:outline-none focus:border-[#18b277]"
              />
              <button
                type="button"
                onClick={() => setDateFilter(dateFilter === todayStr ? '' : todayStr)}
                className={`h-9 px-3 rounded-md text-xs font-medium border cursor-pointer whitespace-nowrap ${
                  dateFilter === todayStr
                    ? 'bg-[#1e233a] text-white border-[#1e233a]'
                    : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                }`}
              >
                Today
              </button>
              {dateFilter && (
                <button
                  type="button"
                  onClick={() => setDateFilter('')}
                  title="Clear date filter"
                  className="h-9 px-2.5 rounded-md border border-slate-200 text-slate-500 hover:bg-slate-100 cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>

          {/* Status Pills */}
          <div className="flex flex-wrap items-center gap-1.5 text-xs pt-1 border-t border-slate-100">
            {(
              [
                { key: 'all', label: `All (${workProgress.length})` },
                {
                  key: 'Submitted',
                  label: `Submitted (${workProgress.filter((w) => w.status === 'Submitted').length})`,
                },
                {
                  key: 'Reviewed',
                  label: `Reviewed (${workProgress.filter((w) => w.status === 'Reviewed').length})`,
                },
                {
                  key: 'Needs Attention',
                  label: `Needs Attention (${
                    workProgress.filter((w) => w.status === 'Needs Attention').length
                  })`,
                },
              ] as const
            ).map((pill) => (
              <button
                key={pill.key}
                type="button"
                onClick={() => setStatusFilter(pill.key)}
                className={`px-3 py-1 rounded-full font-medium transition cursor-pointer ${
                  statusFilter === pill.key
                    ? 'bg-[#1e233a] text-white'
                    : 'bg-slate-50 border border-slate-200 text-slate-600 hover:bg-slate-100'
                }`}
              >
                {pill.label}
              </button>
            ))}
          </div>
        </div>

        {/* Empty State */}
        {filteredEntries.length === 0 ? (
          <div className="bg-white border border-slate-200 rounded-xl p-12 text-center space-y-2.5">
            <Camera className="w-10 h-10 text-slate-300 mx-auto" />
            <p className="text-sm font-semibold text-slate-700">No Work Progress entries found</p>
            <p className="text-xs text-slate-500">
              Adjust your filters or click &ldquo;Log Work Progress&rdquo; to add today&apos;s project update with site photos.
            </p>
            {currentUser?.role !== 'customer' && (
              <button
                type="button"
                onClick={() => setAddOpen(true)}
                className="mt-2 inline-flex items-center gap-1.5 px-4 py-2 rounded-md bg-[#18b277] hover:bg-[#139b66] text-white text-xs font-semibold cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" /> Log Work Progress
              </button>
            )}
          </div>
        ) : viewMode === 'timeline' ? (
          /* VISUAL TIMELINE FEED GROUPED BY DATE */
          <div className="space-y-6">
            {groupedByDate.map(([dateKey, entries]) => (
              <div key={dateKey} className="space-y-3">
                <div className="flex items-center gap-3">
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#1e233a] text-white text-xs font-semibold shadow-2xs">
                    <Calendar className="w-3.5 h-3.5 text-[#18b277]" />
                    {dateKey === todayStr ? `Today · ${formatDate(dateKey)}` : formatDate(dateKey)}
                  </span>
                  <span className="text-xs text-slate-500 font-medium">
                    {entries.length} update{entries.length === 1 ? '' : 's'}
                  </span>
                  <div className="flex-1 h-px bg-slate-200" />
                </div>

                <div className="space-y-4 pl-2 sm:pl-4 border-l-2 border-slate-200 ml-3">
                  {entries.map((entry) => (
                    <WorkProgressTimelineCard
                      key={entry.id}
                      entry={entry}
                      onOpenLightbox={openLightbox}
                    />
                  ))}
                </div>
              </div>
            ))}
          </div>
        ) : (
          /* SUMMARY TABLE VIEW */
          <div className="bg-white border border-slate-200 rounded-xl overflow-x-auto shadow-2xs">
            <table className="w-full text-[13px]">
              <thead className="bg-[#f9fafb] border-b border-slate-200 text-[11px] font-semibold uppercase text-slate-500">
                <tr>
                  <th className="text-left px-4 py-3">Date</th>
                  <th className="text-left px-4 py-3">Project &amp; Customer</th>
                  <th className="text-left px-4 py-3">Work Completed</th>
                  <th className="text-left px-4 py-3">Engineer</th>
                  <th className="text-center px-4 py-3">Progress</th>
                  <th className="text-center px-4 py-3">Photos</th>
                  <th className="text-right px-4 py-3">Status</th>
                  {isManager && <th className="text-right px-4 py-3">Manager Action</th>}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredEntries.map((entry) => (
                  <tr key={entry.id} className="hover:bg-slate-50/80 align-top">
                    <td className="px-4 py-3 text-slate-600 whitespace-nowrap font-medium">
                      {formatDate(entry.date)}
                    </td>
                    <td className="px-4 py-3">
                      <Link
                        href={`/time-tracking/projects/${entry.projectId}`}
                        className="font-semibold text-blue-600 hover:underline"
                      >
                        {entry.projectName}
                      </Link>
                      <p className="text-[11px] text-slate-500">{entry.customerName}</p>
                    </td>
                    <td className="px-4 py-3 max-w-md">
                      <p className="font-semibold text-slate-800">{entry.taskTitle}</p>
                      <p className="text-xs text-slate-600 line-clamp-2 mt-0.5">{entry.workCompleted}</p>
                    </td>
                    <td className="px-4 py-3 text-slate-700 whitespace-nowrap">{entry.loggedByName}</td>
                    <td className="px-4 py-3 text-center">
                      <span className="inline-block px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 font-bold text-xs">
                        {entry.completionPercent}%
                      </span>
                    </td>
                    <td className="px-4 py-3 text-center">
                      {entry.images.length > 0 ? (
                        <button
                          type="button"
                          onClick={() => openLightbox(entry.images, 0, entry)}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-cyan-50 text-cyan-700 border border-cyan-200 text-xs font-semibold hover:bg-cyan-100 cursor-pointer"
                        >
                          <Camera className="w-3.5 h-3.5" /> {entry.images.length}
                        </button>
                      ) : (
                        <span className="text-xs text-slate-400">—</span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <StatusBadge status={entry.status} />
                    </td>
                    {isManager && (
                      <td className="px-4 py-3 text-right whitespace-nowrap">
                        {entry.status !== 'Reviewed' ? (
                          <button
                            type="button"
                            onClick={() =>
                              reviewWorkProgress(entry.id, 'Reviewed', 'Verified via Work Progress table.')
                            }
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-[#18b277] hover:bg-[#139b66] text-white text-xs font-semibold cursor-pointer"
                          >
                            <CheckCircle2 className="w-3.5 h-3.5" /> Mark Reviewed
                          </button>
                        ) : (
                          <span className="text-[11px] text-emerald-700 font-medium">Reviewed</span>
                        )}
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <AddWorkProgressModal
        open={addOpen}
        onClose={() => setAddOpen(false)}
        defaultProjectId={projectFilter !== 'all' ? projectFilter : undefined}
      />

      <WorkProgressLightbox
        images={lightboxState.images}
        activeIndex={lightboxState.index}
        title={lightboxState.title}
        subtitle={lightboxState.subtitle}
        onChangeIndex={(idx) => setLightboxState((prev) => ({ ...prev, index: idx }))}
        onClose={() => setLightboxState({ images: [], index: null })}
      />
    </AppShell>
  );
}
