'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import {
  ArrowLeft,
  Camera,
  CheckCircle2,
  FileText,
  Hammer,
  MapPin,
  Play,
  Plus,
  Send,
  User,
} from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';
import { useAppStore } from '@/context/AppStoreContext';
import { formatDate, formatDateTime, formatINR } from '@/lib/format';
import { ExtraWorkStatusBadge, StatusBadge } from '@/components/ui/StatusBadge';
import { AddExtraWorkModal } from '@/components/extra-work/AddExtraWorkModal';
import { ExtraWorkDetailModal } from '@/components/extra-work/ExtraWorkDetailModal';
import { ExtraWorkInvoiceModal } from '@/components/extra-work/ExtraWorkInvoiceModal';
import { InvoicePreviewModal } from '@/components/invoices/InvoicePreviewModal';
import { AddWorkProgressModal } from '@/components/work-progress/AddWorkProgressModal';
import { WorkProgressTimelineCard } from '@/components/work-progress/WorkProgressTimelineCard';
import { WorkProgressLightbox } from '@/components/work-progress/WorkProgressLightbox';
import { ExtraWorkRequest, WorkProgressImage } from '@/types';

export default function ProjectDetailPage() {
  const params = useParams<{ id: string }>();
  const {
    projects,
    extraWorkRequests,
    workProgress,
    invoices,
    timesheets,
    currentUser,
    startTimer,
    addProjectTask,
    toggleProjectTaskStatus,
    addTimesheet,
  } = useAppStore();

  const project = projects.find((p) => p.id === params.id);
  const [activeTab, setActiveTab] = useState<'overview' | 'extra_work' | 'work_progress' | 'timesheet' | 'invoices'>('extra_work');
  const [addExtraOpen, setAddExtraOpen] = useState(false);
  const [addProgressOpen, setAddProgressOpen] = useState(false);
  const [selectedExtraWork, setSelectedExtraWork] = useState<ExtraWorkRequest | null>(null);
  const [invoiceGenReq, setInvoiceGenReq] = useState<ExtraWorkRequest | null>(null);
  const [previewInvoiceId, setPreviewInvoiceId] = useState<string | null>(null);
  const [lightboxState, setLightboxState] = useState<{
    images: WorkProgressImage[];
    index: number | null;
    title?: string;
    subtitle?: string;
  }>({ images: [], index: null });

  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [newTaskHours, setNewTaskHours] = useState('16');
  const [logHours, setLogHours] = useState('4');
  const [logNotes, setLogNotes] = useState('');

  const projectExtraWork = useMemo(
    () => extraWorkRequests.filter((e) => e.projectId === params.id),
    [extraWorkRequests, params.id]
  );

  const projectWorkProgress = useMemo(
    () =>
      workProgress
        .filter((w) => w.projectId === params.id)
        .sort((a, b) => b.date.localeCompare(a.date) || b.createdAt.localeCompare(a.createdAt)),
    [workProgress, params.id]
  );

  const projectInvoices = useMemo(
    () => invoices.filter((i) => i.projectId === params.id),
    [invoices, params.id]
  );

  const projectTimesheets = useMemo(
    () => timesheets.filter((t) => t.projectId === params.id),
    [timesheets, params.id]
  );

  const previewInvoice = useMemo(
    () => invoices.find((i) => i.id === previewInvoiceId) || null,
    [invoices, previewInvoiceId]
  );

  if (!project) {
    return (
      <AppShell>
        <div className="p-8 text-center space-y-3">
          <p className="text-sm font-semibold text-slate-700">Project not found</p>
          <Link href="/time-tracking/projects" className="text-xs text-blue-600 hover:underline">
            &larr; Back to All Projects
          </Link>
        </div>
      </AppShell>
    );
  }

  const isFieldEngineer = currentUser?.role === 'field_engineer';
  const approvedExtraValue = projectExtraWork
    .filter((e) => e.status === 'customer_approved' || e.status === 'invoiced_sent')
    .reduce((s, e) => s + e.totalAmount, 0);

  return (
    <AppShell>
      {/* Top Project Header */}
      <div className="bg-white border-b border-slate-200 px-6 pt-4">
        <div className="flex flex-wrap items-start justify-between gap-4 pb-4">
          <div>
            <Link
              href="/time-tracking/projects"
              className="inline-flex items-center gap-1 text-xs text-slate-500 hover:text-slate-800 mb-1.5"
            >
              <ArrowLeft className="w-3.5 h-3.5" /> All Projects
            </Link>
            <div className="flex flex-wrap items-center gap-2.5">
              <h1 className="text-lg font-bold text-slate-900">{project.name}</h1>
              <StatusBadge status={project.status} />
            </div>
            <p className="text-xs text-slate-600 mt-1">
              Customer: <strong>{project.customerName}</strong> ·{' '}
              <MapPin className="w-3 h-3 inline text-slate-400" /> {project.siteAddress}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {currentUser?.role !== 'customer' && (
              <>
                <button
                  type="button"
                  onClick={() => startTimer(project.id)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-slate-200 bg-white hover:bg-slate-50 text-xs font-medium text-slate-700 cursor-pointer"
                >
                  <Play className="w-3.5 h-3.5 text-[#18b277]" /> Start Timer
                </button>
                <button
                  type="button"
                  onClick={() => setAddProgressOpen(true)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-cyan-300 bg-cyan-50 hover:bg-cyan-100 text-xs font-semibold text-cyan-800 cursor-pointer"
                >
                  <Camera className="w-3.5 h-3.5" /> + Log Work Progress
                </button>
                <button
                  type="button"
                  onClick={() => setAddExtraOpen(true)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-md bg-[#18b277] hover:bg-[#139b66] text-white text-xs font-semibold shadow-xs cursor-pointer"
                >
                  <Hammer className="w-3.5 h-3.5" /> + Add Extra Work / Change Item
                </button>
              </>
            )}
          </div>
        </div>

        {/* Summary Metric Strip */}
        <div className={`grid grid-cols-2 ${isFieldEngineer ? 'sm:grid-cols-2' : 'sm:grid-cols-4'} gap-3 pb-4`}>
          {!isFieldEngineer && (
            <>
              <div className="bg-slate-50 border border-slate-200 rounded-lg p-3">
                <p className="text-[11px] text-slate-500">Original Project Value</p>
                <p className="text-sm font-bold text-slate-900 mt-0.5">{formatINR(project.rate)}</p>
              </div>
              <div className="bg-amber-50/60 border border-amber-200 rounded-lg p-3">
                <p className="text-[11px] text-amber-800">Approved Extra Work</p>
                <p className="text-sm font-bold text-amber-900 mt-0.5">{formatINR(approvedExtraValue)}</p>
              </div>
              <div className="bg-emerald-50/60 border border-emerald-200 rounded-lg p-3">
                <p className="text-[11px] text-emerald-800">Revised Total Value</p>
                <p className="text-sm font-bold text-emerald-900 mt-0.5">
                  {formatINR(project.rate + approvedExtraValue)}
                </p>
              </div>
            </>
          )}
          {isFieldEngineer && (
            <div className="bg-sky-50/60 border border-sky-200 rounded-lg p-3">
              <p className="text-[11px] text-sky-800">Extra Work Requests</p>
              <p className="text-sm font-bold text-sky-900 mt-0.5">
                {projectExtraWork.length} Request(s) ·{' '}
                {projectExtraWork.reduce((s, r) => s + r.items.length, 0)} Item(s)
              </p>
            </div>
          )}
          <div className="bg-slate-50 border border-slate-200 rounded-lg p-3">
            <p className="text-[11px] text-slate-500">Logged Hours</p>
            <p className="text-sm font-bold text-slate-900 mt-0.5">
              {project.loggedHours} / {project.budgetHours} hrs
            </p>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex items-center gap-6 text-xs font-medium overflow-x-auto">
          {[
            { id: 'extra_work', label: `Extra Work & Change Requests (${projectExtraWork.length})` },
            { id: 'work_progress', label: `Work Progress (${projectWorkProgress.length})` },
            { id: 'overview', label: `Overview & Tasks (${project.tasks.length})` },
            { id: 'timesheet', label: `Timesheets (${projectTimesheets.length})` },
            ...(!isFieldEngineer ? [{ id: 'invoices', label: `Invoices (${projectInvoices.length})` }] : []),
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id as typeof activeTab)}
              className={`pb-2.5 border-b-2 whitespace-nowrap cursor-pointer ${
                activeTab === tab.id
                  ? 'border-[#18b277] text-slate-900 font-semibold'
                  : 'border-transparent text-slate-500 hover:text-slate-800'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Tab Body */}
      <div className="p-6 max-w-6xl mx-auto">
        {activeTab === 'extra_work' && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-sm font-bold text-slate-800">
                  Field Extra Work &amp; Customer-Requested Scope Changes
                </h2>
                <p className="text-xs text-slate-500">
                  Items added by the field engineer on-site go to the Manager for approval, then Sales Team for pricing, and Customer acceptance before Finance invoices.
                </p>
              </div>
              {currentUser?.role !== 'customer' && (
                <button
                  type="button"
                  onClick={() => setAddExtraOpen(true)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md bg-[#18b277] hover:bg-[#139b66] text-white text-xs font-semibold cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" /> Add Extra Work Item
                </button>
              )}
            </div>

            {projectExtraWork.length === 0 ? (
              <div className="bg-white border border-slate-200 rounded-xl p-10 text-center space-y-2">
                <Hammer className="w-8 h-8 text-slate-300 mx-auto" />
                <p className="text-sm font-semibold text-slate-700">No extra work requests on this project yet</p>
                <p className="text-xs text-slate-500">
                  If the customer requests additional work or deliveries on-site, click &ldquo;Add Extra Work Item&rdquo;.
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {projectExtraWork.map((req) => (
                  <div
                    key={req.id}
                    className="bg-white border border-slate-200 rounded-xl p-4 shadow-2xs hover:border-slate-300 transition"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-sm font-bold text-slate-900">{req.requestNumber}</span>
                          <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-700 text-[11px] font-medium">
                            {req.workType}
                          </span>
                          <ExtraWorkStatusBadge status={req.status} />
                        </div>
                        <p className="text-xs text-slate-600">{req.reason}</p>
                        <p className="text-[11px] text-slate-400">
                          Submitted by {req.requestedByName} · {formatDateTime(req.requestedAt)} ·{' '}
                          {req.items.length} item(s)
                        </p>
                      </div>

                      <div className="text-right space-y-2">
                        {!isFieldEngineer && (
                          <p className="text-base font-bold text-slate-900">
                            {req.status === 'pending_manager'
                              ? 'Pending Manager'
                              : req.status === 'manager_rejected'
                              ? 'Declined by Manager'
                              : req.status === 'pending_sales'
                              ? 'Pending Sales Pricing'
                              : formatINR(req.totalAmount)}
                          </p>
                        )}
                        <div className="flex flex-wrap justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => setSelectedExtraWork(req)}
                            className="px-3 py-1.5 rounded-md border border-slate-200 bg-white hover:bg-slate-50 text-xs font-medium text-slate-700 cursor-pointer"
                          >
                            {currentUser?.role === 'manager' && req.status === 'pending_manager'
                              ? 'Review & Approve'
                              : currentUser?.role === 'sales_team' && req.status === 'pending_sales'
                              ? 'Add Pricing & Send'
                              : currentUser?.role === 'customer' && req.status === 'pending_customer'
                              ? 'Review & Accept'
                              : 'Inspect Details'}
                          </button>

                          {currentUser?.role === 'finance' && req.status === 'customer_approved' && (
                            <button
                              type="button"
                              onClick={() => setInvoiceGenReq(req)}
                              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-md bg-[#18b277] hover:bg-[#139b66] text-white text-xs font-semibold cursor-pointer"
                            >
                              <Send className="w-3.5 h-3.5" /> Generate &amp; Send Invoice
                            </button>
                          )}

                          {!isFieldEngineer && req.linkedInvoiceId && (
                            <button
                              type="button"
                              onClick={() => setPreviewInvoiceId(req.linkedInvoiceId!)}
                              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-md bg-blue-50 text-blue-700 border border-blue-200 text-xs font-semibold hover:bg-blue-100 cursor-pointer"
                            >
                              <FileText className="w-3.5 h-3.5" /> {req.linkedInvoiceNumber}
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === 'work_progress' && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-sm font-bold text-slate-800">
                  Daily Work Progress &amp; Site Photos
                </h2>
                <p className="text-xs text-slate-500">
                  Daily field execution logs with completion % and multiple uploaded photos for Manager review.
                </p>
              </div>
              {currentUser?.role !== 'customer' && (
                <button
                  type="button"
                  onClick={() => setAddProgressOpen(true)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md bg-[#18b277] hover:bg-[#139b66] text-white text-xs font-semibold cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" /> Log Today&apos;s Progress
                </button>
              )}
            </div>

            {projectWorkProgress.length === 0 ? (
              <div className="bg-white border border-slate-200 rounded-xl p-10 text-center space-y-2">
                <Camera className="w-8 h-8 text-slate-300 mx-auto" />
                <p className="text-sm font-semibold text-slate-700">No work progress logged on this project yet</p>
                <p className="text-xs text-slate-500">
                  Click &ldquo;Log Today&apos;s Progress&rdquo; to select a date, describe completed work, and upload site photos.
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {projectWorkProgress.map((entry) => (
                  <WorkProgressTimelineCard
                    key={entry.id}
                    entry={entry}
                    showProjectLink={false}
                    onOpenLightbox={(imgs, idx, item) =>
                      setLightboxState({
                        images: imgs,
                        index: idx,
                        title: `${item.projectName} · ${item.taskTitle}`,
                        subtitle: `${formatDate(item.date)} · ${item.loggedByName}`,
                      })
                    }
                  />
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === 'overview' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
            <div className="lg:col-span-2 bg-white border border-slate-200 rounded-xl p-5 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-slate-800">Project Tasks</h3>
                {currentUser?.role !== 'customer' && (
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      if (!newTaskTitle.trim()) return;
                      addProjectTask(project.id, newTaskTitle.trim(), Number(newTaskHours) || 8);
                      setNewTaskTitle('');
                    }}
                    className="flex items-center gap-2"
                  >
                    <input
                      type="text"
                      value={newTaskTitle}
                      onChange={(e) => setNewTaskTitle(e.target.value)}
                      placeholder="New task name..."
                      className="h-8 px-2.5 text-xs border border-slate-200 rounded-md"
                    />
                    <input
                      type="number"
                      value={newTaskHours}
                      onChange={(e) => setNewTaskHours(e.target.value)}
                      className="h-8 w-16 px-2 text-xs border border-slate-200 rounded-md"
                    />
                    <button
                      type="submit"
                      className="h-8 px-3 rounded-md bg-[#18b277] text-white text-xs font-semibold cursor-pointer"
                    >
                      Add
                    </button>
                  </form>
                )}
              </div>
              <div className="divide-y divide-slate-100">
                {project.tasks.map((task) => (
                  <div key={task.id} className="py-3 flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2.5">
                      <button
                        type="button"
                        onClick={() => toggleProjectTaskStatus(project.id, task.id)}
                        className="text-slate-400 hover:text-[#18b277] cursor-pointer"
                      >
                        <CheckCircle2
                          className={`w-4 h-4 ${
                            task.status === 'Completed' ? 'text-[#18b277]' : 'text-slate-300'
                          }`}
                        />
                      </button>
                      <div>
                        <p className="font-semibold text-slate-800">{task.title}</p>
                        <p className="text-[11px] text-slate-500">
                          <User className="w-3 h-3 inline mr-1" />
                          {task.assignee} · {task.loggedHours}/{task.estimatedHours} hrs
                        </p>
                      </div>
                    </div>
                    <StatusBadge status={task.status} />
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-3 text-xs">
              <h3 className="text-sm font-bold text-slate-800">Project Details</h3>
              <p className="text-slate-600">{project.description}</p>
              <div className="pt-2 border-t border-slate-100 space-y-2">
                <div className="flex justify-between">
                  <span className="text-slate-500">Billing Method</span>
                  <span className="font-medium text-slate-800">{project.billingMethod}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Start Date</span>
                  <span className="font-medium text-slate-800">{formatDate(project.startDate)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Target Due Date</span>
                  <span className="font-medium text-slate-800">{formatDate(project.dueDate)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Field Engineer</span>
                  <span className="font-medium text-slate-800">{project.assignedEngineer}</span>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'timesheet' && (
          <div className="bg-white border border-slate-200 rounded-xl p-4 sm:p-5 space-y-4 overflow-x-auto">
            {currentUser?.role !== 'customer' && (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  addTimesheet({
                    date: new Date().toISOString().slice(0, 10),
                    projectId: project.id,
                    projectName: project.name,
                    customerName: project.customerName,
                    taskName: project.tasks[0]?.title || 'Field Work',
                    userName: currentUser?.name || 'Rajesh Kumar',
                    hours: Number(logHours) || 1,
                    billable: true,
                    status: 'Logged',
                    notes: logNotes || 'On-site commissioning & testing',
                  });
                  setLogNotes('');
                }}
                className="flex flex-wrap items-end gap-3 pb-4 border-b border-slate-100 text-xs"
              >
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Hours</label>
                  <input
                    type="number"
                    step="0.5"
                    min="0.5"
                    value={logHours}
                    onChange={(e) => setLogHours(e.target.value)}
                    className="h-8 w-24 px-2.5 border border-slate-200 rounded-md"
                  />
                </div>
                <div className="flex-1 min-w-[200px]">
                  <label className="block font-semibold text-slate-700 mb-1">Work Notes</label>
                  <input
                    type="text"
                    value={logNotes}
                    onChange={(e) => setLogNotes(e.target.value)}
                    placeholder="What did you complete on site?"
                    className="w-full h-8 px-3 border border-slate-200 rounded-md"
                  />
                </div>
                <button
                  type="submit"
                  className="h-8 px-4 rounded-md bg-[#18b277] text-white font-semibold cursor-pointer"
                >
                  Log Time
                </button>
              </form>
            )}
            <table className="w-full text-xs">
              <thead className="bg-slate-50 border-b border-slate-200 text-[11px] uppercase text-slate-500">
                <tr>
                  <th className="text-left px-3 py-2">Date</th>
                  <th className="text-left px-3 py-2">Engineer</th>
                  <th className="text-left px-3 py-2">Task &amp; Notes</th>
                  <th className="text-right px-3 py-2">Hours</th>
                  <th className="text-right px-3 py-2">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {projectTimesheets.map((ts) => (
                  <tr key={ts.id}>
                    <td className="px-3 py-2.5">{formatDate(ts.date)}</td>
                    <td className="px-3 py-2.5 font-medium">{ts.userName}</td>
                    <td className="px-3 py-2.5">
                      <p className="font-semibold text-slate-800">{ts.taskName}</p>
                      <p className="text-[11px] text-slate-500">{ts.notes}</p>
                    </td>
                    <td className="px-3 py-2.5 text-right font-semibold">{ts.hours}h</td>
                    <td className="px-3 py-2.5 text-right">
                      <StatusBadge status={ts.status} />
                    </td>
                  </tr>
                ))}
                {projectTimesheets.length === 0 && (
                  <tr>
                    <td colSpan={5} className="px-3 py-6 text-center text-slate-400">
                      No timesheet entries logged for this project yet.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}

        {activeTab === 'invoices' && (
          <div className="bg-white border border-slate-200 rounded-xl overflow-x-auto">
            <table className="w-full text-xs">
              <thead className="bg-slate-50 border-b border-slate-200 text-[11px] uppercase text-slate-500">
                <tr>
                  <th className="text-left px-4 py-2.5">Invoice #</th>
                  <th className="text-left px-4 py-2.5">Category</th>
                  <th className="text-left px-4 py-2.5">Date</th>
                  <th className="text-left px-4 py-2.5">Status</th>
                  <th className="text-right px-4 py-2.5">Amount</th>
                  <th className="text-right px-4 py-2.5">Balance Due</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {projectInvoices.map((inv) => (
                  <tr key={inv.id} className="hover:bg-slate-50">
                    <td className="px-4 py-3">
                      <button
                        type="button"
                        onClick={() => setPreviewInvoiceId(inv.id)}
                        className="font-semibold text-blue-600 hover:underline cursor-pointer"
                      >
                        {inv.invoiceNumber}
                      </button>
                    </td>
                    <td className="px-4 py-3">
                      {inv.workCategory || 'Standard Project'}
                      {inv.extraWorkNumber && (
                        <span className="ml-1.5 text-[11px] text-indigo-600 font-medium">
                          ({inv.extraWorkNumber})
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3">{formatDate(inv.date)}</td>
                    <td className="px-4 py-3">
                      <StatusBadge status={inv.status} />
                    </td>
                    <td className="px-4 py-3 text-right font-semibold">{formatINR(inv.total)}</td>
                    <td className="px-4 py-3 text-right font-semibold">{formatINR(inv.balanceDue)}</td>
                  </tr>
                ))}
                {projectInvoices.length === 0 && (
                  <tr>
                    <td colSpan={6} className="px-4 py-8 text-center text-slate-400">
                      No invoices generated for this project yet.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <AddExtraWorkModal
        open={addExtraOpen}
        defaultProjectId={project.id}
        onClose={() => setAddExtraOpen(false)}
      />

      <AddWorkProgressModal
        open={addProgressOpen}
        defaultProjectId={project.id}
        onClose={() => setAddProgressOpen(false)}
      />

      <WorkProgressLightbox
        images={lightboxState.images}
        activeIndex={lightboxState.index}
        title={lightboxState.title}
        subtitle={lightboxState.subtitle}
        onChangeIndex={(idx) => setLightboxState((prev) => ({ ...prev, index: idx }))}
        onClose={() => setLightboxState({ images: [], index: null })}
      />

      <ExtraWorkDetailModal
        request={selectedExtraWork}
        onClose={() => setSelectedExtraWork(null)}
        onOpenInvoiceGenerator={(req) => setInvoiceGenReq(req)}
        onOpenInvoicePreview={(invId) => setPreviewInvoiceId(invId)}
      />

      <ExtraWorkInvoiceModal
        request={invoiceGenReq}
        onClose={() => setInvoiceGenReq(null)}
        onInvoiceCreated={(invId) => setPreviewInvoiceId(invId)}
      />

      <InvoicePreviewModal
        invoice={previewInvoice}
        onClose={() => setPreviewInvoiceId(null)}
      />
    </AppShell>
  );
}
