'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  Camera,
  CheckCircle2,
  Clock,
  ExternalLink,
  FileText,
  Hammer,
  LayoutGrid,
  List,
  MapPin,
  MoreHorizontal,
  Play,
  Plus,
  Search,
  Send,
  SlidersHorizontal,
  User,
  X,
} from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';
import { useAppStore } from '@/context/AppStoreContext';
import { formatDate, formatDateTime, formatINR } from '@/lib/format';
import { ExtraWorkStatusBadge, StatusBadge } from '@/components/ui/StatusBadge';
import { MasterDetailShell } from '@/components/ui/MasterDetailShell';
import { AddExtraWorkModal } from '@/components/extra-work/AddExtraWorkModal';
import { ExtraWorkDetailModal } from '@/components/extra-work/ExtraWorkDetailModal';
import { ExtraWorkInvoiceModal } from '@/components/extra-work/ExtraWorkInvoiceModal';
import { InvoicePreviewModal } from '@/components/invoices/InvoicePreviewModal';
import { AddWorkProgressModal } from '@/components/work-progress/AddWorkProgressModal';
import { WorkProgressTimelineCard } from '@/components/work-progress/WorkProgressTimelineCard';
import { WorkProgressLightbox } from '@/components/work-progress/WorkProgressLightbox';
import { ExtraWorkRequest, Project, WorkProgressImage } from '@/types';

export default function ProjectsPage() {
  const {
    projects,
    customers,
    extraWorkRequests,
    workProgress,
    timesheets,
    invoices,
    startTimer,
    addProject,
    addProjectTask,
    toggleProjectTaskStatus,
    currentUser,
  } = useAppStore();

  const isFieldEngineer = currentUser?.role === 'field_engineer';

  const [filterBy, setFilterBy] = useState('All Projects');
  const [searchTerm, setSearchTerm] = useState('');
  const [viewMode, setViewMode] = useState<'list' | 'grid'>('list');
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [selectedProjectId, setSelectedProjectId] = useState<string | null>(null);
  const [detailTab, setDetailTab] = useState<'extra_work' | 'work_progress' | 'overview' | 'timesheet' | 'invoices'>('extra_work');

  const [extraWorkProjectId, setExtraWorkProjectId] = useState<string | null>(null);
  const [workProgressProjectId, setWorkProgressProjectId] = useState<string | null>(null);
  const [lightboxState, setLightboxState] = useState<{
    images: WorkProgressImage[];
    index: number | null;
    title?: string;
    subtitle?: string;
  }>({ images: [], index: null });
  const [inspectExtraWork, setInspectExtraWork] = useState<ExtraWorkRequest | null>(null);
  const [invoiceGenReq, setInvoiceGenReq] = useState<ExtraWorkRequest | null>(null);
  const [previewInvoiceId, setPreviewInvoiceId] = useState<string | null>(null);
  const [newProjectOpen, setNewProjectOpen] = useState(false);

  // New Project Form State
  const [projName, setProjName] = useState('');
  const [projCustomerId, setProjCustomerId] = useState(customers[0]?.id || 'cust-1');
  const [projBilling, setProjBilling] = useState<Project['billingMethod']>('Fixed Cost for Project');
  const [projRate, setProjRate] = useState('250000');
  const [projHours, setProjHours] = useState('160');
  const [projSite, setProjSite] = useState('');
  const [projDesc, setProjDesc] = useState('');

  // Quick Task input inside split view
  const [newTaskTitle, setNewTaskTitle] = useState('');

  const filteredProjects = useMemo(() => {
    return projects.filter((p) => {
      if (currentUser?.role === 'customer' && currentUser.customerId && filterBy === 'My Organization') {
        if (p.customerId !== currentUser.customerId) return false;
      }
      if (filterBy === 'Active' && p.status !== 'Active') return false;
      if (filterBy === 'In Progress' && p.status !== 'In Progress') return false;
      if (filterBy === 'Completed' && p.status !== 'Completed') return false;
      if (filterBy === 'Has Extra Work') {
        const hasEw = extraWorkRequests.some((e) => e.projectId === p.id);
        if (!hasEw) return false;
      }
      const q = searchTerm.trim().toLowerCase();
      if (q) {
        return (
          p.name.toLowerCase().includes(q) ||
          p.customerName.toLowerCase().includes(q) ||
          p.code.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [currentUser, extraWorkRequests, filterBy, projects, searchTerm]);

  const selectedProject = useMemo(
    () => projects.find((p) => p.id === selectedProjectId) || null,
    [projects, selectedProjectId]
  );

  const previewInvoice = useMemo(
    () => invoices.find((i) => i.id === previewInvoiceId) || null,
    [invoices, previewInvoiceId]
  );

  const toggleSelectAll = () => {
    if (selectedIds.length === filteredProjects.length) {
      setSelectedIds([]);
    } else {
      setSelectedIds(filteredProjects.map((p) => p.id));
    }
  };

  const toggleSelectOne = (id: string) => {
    setSelectedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const handleCreateProject = (e: React.FormEvent) => {
    e.preventDefault();
    const cust = customers.find((c) => c.id === projCustomerId) || customers[0];
    if (!cust || !projName.trim()) return;
    addProject({
      code: `NXP${Math.floor(26100 + Math.random() * 899)}`,
      name: projName.trim(),
      customerId: cust.id,
      customerName: cust.displayName,
      billingMethod: projBilling,
      rate: isFieldEngineer ? 0 : Number(projRate) || 0,
      budgetHours: Number(projHours) || 100,
      status: 'Active',
      startDate: new Date().toISOString().slice(0, 10),
      dueDate: new Date(Date.now() + 45 * 86400000).toISOString().slice(0, 10),
      assignedEngineer: 'Rajesh Kumar',
      siteAddress: projSite.trim() || cust.billingAddress,
      description: projDesc.trim() || 'Process automation & field commissioning package.',
    });
    setProjName('');
    setProjDesc('');
    setNewProjectOpen(false);
  };

  const listView = (
    <>
      {/* ZOHO BOOKS PROJECTS HEADER BAR */}
      <div className="bg-white border-b border-slate-200 px-5 py-3 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <select
            value={filterBy}
            onChange={(e) => setFilterBy(e.target.value)}
            className="text-[17px] font-semibold text-slate-800 bg-transparent pr-2 py-0.5 focus:outline-none cursor-pointer"
          >
            <option value="All Projects">All Projects</option>
            <option value="Active">Active Projects</option>
            <option value="In Progress">In Progress</option>
            <option value="Completed">Completed</option>
            <option value="Has Extra Work">Projects with Extra Work</option>
          </select>
          <span className="text-xs px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 font-medium">
            {filteredProjects.length}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <div className="relative hidden sm:block">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Filter projects..."
              className="h-8 pl-8 pr-3 text-xs border border-slate-200 rounded-md focus:outline-none focus:border-blue-500 w-44"
            />
          </div>

          <div className="inline-flex rounded-md border border-slate-200 bg-slate-50 p-0.5">
            <button
              type="button"
              onClick={() => setViewMode('list')}
              title="List View"
              className={`p-1.5 rounded cursor-pointer ${
                viewMode === 'list' ? 'bg-white text-slate-800 shadow-2xs' : 'text-slate-500'
              }`}
            >
              <List className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => setViewMode('grid')}
              title="Card View"
              className={`p-1.5 rounded cursor-pointer ${
                viewMode === 'grid' ? 'bg-white text-slate-800 shadow-2xs' : 'text-slate-500'
              }`}
            >
              <LayoutGrid className="w-4 h-4" />
            </button>
          </div>

          {currentUser?.role !== 'customer' && (
            <button
              type="button"
              onClick={() => {
                const targetId = selectedIds[0] || filteredProjects[0]?.id;
                if (targetId) startTimer(targetId);
              }}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-slate-200 bg-white hover:bg-slate-50 text-xs font-medium text-slate-700 cursor-pointer"
            >
              <Clock className="w-3.5 h-3.5 text-slate-600" />
              <span>Start</span>
            </button>
          )}

          {currentUser?.role !== 'customer' && (
            <button
              type="button"
              onClick={() => setExtraWorkProjectId(selectedIds[0] || filteredProjects[0]?.id || 'proj-1')}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-amber-300 bg-amber-50 hover:bg-amber-100 text-xs font-semibold text-amber-900 cursor-pointer"
            >
              <Hammer className="w-3.5 h-3.5" />
              <span>Add Extra Work</span>
            </button>
          )}

          {currentUser?.role !== 'customer' && (
            <button
              type="button"
              onClick={() => setNewProjectOpen(true)}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-md bg-[#18b277] hover:bg-[#139b66] text-white text-xs font-semibold shadow-xs cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5 stroke-[2.5]" />
              <span>New</span>
            </button>
          )}

          <button
            type="button"
            className="p-1.5 rounded-md border border-slate-200 text-slate-500 hover:bg-slate-50"
          >
            <MoreHorizontal className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* CONTENT AREA */}
      <div className="p-3 md:p-4">
        {viewMode === 'list' ? (
          <>
            {/* Mobile Card List */}
            <div className="md:hidden space-y-3">
              {filteredProjects.map((project) => {
                const projectExtraRequests = extraWorkRequests.filter((e) => e.projectId === project.id);
                const extraTotal = projectExtraRequests
                  .filter((e) => e.status === 'customer_approved' || e.status === 'invoiced_sent')
                  .reduce((s, e) => s + e.totalAmount, 0);
                const latestEw = projectExtraRequests[0];

                return (
                  <div
                    key={project.id}
                    onClick={() => setSelectedProjectId(project.id)}
                    className="bg-white border border-slate-200 rounded-xl p-4 shadow-2xs space-y-2.5 cursor-pointer active:bg-slate-50"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-blue-600 truncate">{project.name}</p>
                        <p className="text-[11px] font-medium text-slate-600 uppercase truncate">
                          {project.customerName}
                        </p>
                      </div>
                      <StatusBadge status={project.status} />
                    </div>
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                      <span className="text-slate-500">
                        {project.loggedHours}/{project.budgetHours} hrs · {project.billingMethod}
                      </span>
                      {!isFieldEngineer && (
                        <span className="font-bold text-slate-900">
                          {formatINR(project.rate)}
                          {extraTotal > 0 ? ` (+${formatINR(extraTotal)})` : ''}
                        </span>
                      )}
                    </div>
                    <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-100" onClick={(e) => e.stopPropagation()}>
                      <div>
                        {latestEw ? (
                          <ExtraWorkStatusBadge status={latestEw.status} />
                        ) : (
                          <span className="text-[11px] text-slate-400">No extra work</span>
                        )}
                      </div>
                      {currentUser?.role !== 'customer' && (
                        <button
                          type="button"
                          onClick={() => setExtraWorkProjectId(project.id)}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded border border-amber-200 bg-amber-50 text-[11px] font-semibold text-amber-800 cursor-pointer"
                        >
                          <Plus className="w-3 h-3" /> Extra Work
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Desktop Table */}
            <div className="hidden md:block bg-white border border-slate-200 rounded-lg shadow-2xs overflow-x-auto">
            <table className="w-full text-[13px] border-collapse">
              <thead>
                <tr className="bg-[#f9fafb] border-b border-slate-200 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                  <th className="py-3 pl-4 pr-2 w-12 text-left">
                    <div className="flex items-center gap-2">
                      <SlidersHorizontal className="w-3.5 h-3.5 text-blue-500" />
                      <input
                        type="checkbox"
                        checked={
                          filteredProjects.length > 0 && selectedIds.length === filteredProjects.length
                        }
                        onChange={toggleSelectAll}
                        className="rounded border-slate-300 cursor-pointer"
                      />
                    </div>
                  </th>
                  <th className="py-3 px-3 text-left">Customer Name</th>
                  <th className="py-3 px-3 text-left">Project Name</th>
                  <th className="py-3 px-3 text-left">Billing Method</th>
                  {!isFieldEngineer && <th className="py-3 px-3 text-left">Rate</th>}
                  <th className="py-3 px-3 text-left">Extra Work Status</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredProjects.map((project) => {
                  const projectExtraRequests = extraWorkRequests.filter(
                    (e) => e.projectId === project.id
                  );
                  const extraTotal = projectExtraRequests
                    .filter((e) => e.status === 'customer_approved' || e.status === 'invoiced_sent')
                    .reduce((s, e) => s + e.totalAmount, 0);
                  const latestEw = projectExtraRequests[0];

                  return (
                    <tr
                      key={project.id}
                      onClick={() => setSelectedProjectId(project.id)}
                      className="hover:bg-slate-50/90 transition group cursor-pointer"
                    >
                      <td
                        className="py-4 pl-4 pr-2 align-top"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <input
                          type="checkbox"
                          checked={selectedIds.includes(project.id)}
                          onChange={() => toggleSelectOne(project.id)}
                          className="rounded border-slate-300 cursor-pointer ml-5"
                        />
                      </td>
                      <td className="py-4 px-3 align-top max-w-[240px]">
                        <p className="text-[12.5px] font-medium text-slate-800 leading-snug uppercase">
                          {project.customerName}
                        </p>
                        <p className="text-[11px] text-slate-400 mt-0.5">{project.siteAddress}</p>
                      </td>
                      <td className="py-4 px-3 align-top">
                        <span className="text-[13px] font-medium text-blue-600 group-hover:underline">
                          {project.name}
                        </span>
                        <div className="flex items-center gap-2 mt-1">
                          <StatusBadge status={project.status} />
                          <span className="text-[11px] text-slate-400">
                            {project.loggedHours}/{project.budgetHours} hrs
                          </span>
                        </div>
                      </td>
                      <td className="py-4 px-3 align-top text-slate-700">{project.billingMethod}</td>
                      {!isFieldEngineer && (
                        <td className="py-4 px-3 align-top font-medium text-slate-900">
                          <p>{formatINR(project.rate)}</p>
                          {extraTotal > 0 && (
                            <p className="text-[11px] text-emerald-700 font-semibold mt-0.5">
                              + {formatINR(extraTotal)} Extra Work
                            </p>
                          )}
                        </td>
                      )}
                      <td className="py-4 px-3 align-top">
                        {latestEw ? (
                          <div className="space-y-1">
                            <ExtraWorkStatusBadge status={latestEw.status} />
                            <p className="text-[11px] text-slate-500">
                              {projectExtraRequests.length} request(s) · Latest: {latestEw.requestNumber}
                            </p>
                          </div>
                        ) : (
                          <span className="text-xs text-slate-400">No extra work added</span>
                        )}
                      </td>
                      <td
                        className="py-4 px-4 align-top text-right"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <div className="inline-flex items-center gap-1.5">
                          {currentUser?.role !== 'customer' && (
                            <>
                              <button
                                type="button"
                                onClick={() => setExtraWorkProjectId(project.id)}
                                className="inline-flex items-center gap-1 px-2.5 py-1 rounded border border-amber-200 bg-amber-50 hover:bg-amber-100 text-[11px] font-semibold text-amber-800 cursor-pointer"
                              >
                                <Plus className="w-3 h-3" /> Extra Work
                              </button>
                              <button
                                type="button"
                                onClick={() => startTimer(project.id)}
                                title="Start Timer"
                                className="p-1.5 rounded border border-slate-200 text-slate-500 hover:text-[#18b277] hover:border-[#18b277] cursor-pointer"
                              >
                                <Play className="w-3 h-3" />
                              </button>
                            </>
                          )}
                          <button
                            type="button"
                            onClick={() => setSelectedProjectId(project.id)}
                            className="px-2.5 py-1 rounded border border-slate-200 text-[11px] font-medium text-slate-700 hover:bg-slate-100 cursor-pointer"
                          >
                            Open
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
            </div>
          </>
        ) : (
          /* KANBAN / CARD VIEW */
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 px-4 md:px-0">
            {filteredProjects.map((project) => {
              const ewList = extraWorkRequests.filter((e) => e.projectId === project.id);
              const pct = Math.min(100, Math.round((project.loggedHours / project.budgetHours) * 100));
              return (
                <div
                  key={project.id}
                  onClick={() => setSelectedProjectId(project.id)}
                  className="bg-white border border-slate-200 rounded-xl p-5 shadow-2xs flex flex-col justify-between hover:border-blue-300 transition cursor-pointer"
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <span className="text-sm font-bold text-blue-600 hover:underline">
                          {project.name}
                        </span>
                        <p className="text-[11px] font-semibold text-slate-500 uppercase mt-0.5">
                          {project.customerName}
                        </p>
                      </div>
                      <StatusBadge status={project.status} />
                    </div>
                    <p className="text-xs text-slate-600 mt-3 line-clamp-2">{project.description}</p>
                    <div className="mt-4 space-y-1.5">
                      <div className="flex justify-between text-xs">
                        <span className="text-slate-500">Logged Hours</span>
                        <span className="font-semibold text-slate-800">
                          {project.loggedHours} / {project.budgetHours} hrs ({pct}%)
                        </span>
                      </div>
                      <div className="h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
                        <div style={{ width: `${pct}%` }} className="h-full bg-[#18b277]" />
                      </div>
                    </div>
                  </div>

                  <div
                    className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between gap-2"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <div>
                      <p className="text-[11px] text-slate-400">{project.billingMethod}</p>
                      {!isFieldEngineer && (
                        <p className="text-sm font-bold text-slate-900">{formatINR(project.rate)}</p>
                      )}
                    </div>
                    <div className="flex items-center gap-1.5">
                      {ewList.length > 0 && (
                        <span className="px-2 py-0.5 rounded-full bg-amber-50 border border-amber-200 text-amber-800 text-[10px] font-semibold">
                          {ewList.length} Extra Work
                        </span>
                      )}
                      {currentUser?.role !== 'customer' && (
                        <button
                          type="button"
                          onClick={() => setExtraWorkProjectId(project.id)}
                          className="px-2.5 py-1.5 rounded-md bg-[#18b277] text-white text-[11px] font-semibold hover:bg-[#139b66] cursor-pointer"
                        >
                          + Extra Work
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </>
  );

  return (
    <AppShell>
      <MasterDetailShell
        listView={listView}
        selectedItem={selectedProject}
        onSelectItem={(proj) => setSelectedProjectId(proj.id)}
        onCloseDetail={() => setSelectedProjectId(null)}
        items={filteredProjects}
        getId={(p) => p.id}
        listTitle="All Projects"
        filterOptions={['All Projects', 'Active', 'In Progress', 'Completed', 'Has Extra Work']}
        selectedFilter={filterBy}
        onFilterChange={setFilterBy}
        searchValue={searchTerm}
        onSearchChange={setSearchTerm}
        searchPlaceholder="Search projects..."
        onNewClick={currentUser?.role !== 'customer' ? () => setNewProjectOpen(true) : undefined}
        mapItem={(p) => {
          const ewCount = extraWorkRequests.filter((e) => e.projectId === p.id).length;
          return {
            id: p.id,
            title: p.name,
            rightPrimary: isFieldEngineer ? `${p.loggedHours}/${p.budgetHours}h` : formatINR(p.rate),
            statusText: p.status.toUpperCase(),
            statusTone: p.status === 'Completed' ? 'emerald' : p.status === 'In Progress' ? 'sky' : 'indigo',
            rightSecondary: ewCount > 0 ? `${ewCount} Extra` : `${p.loggedHours}h`,
            subtitle: p.customerName,
          };
        }}
        detailTitle={(p) => p.name}
        detailBadge={(p) => <StatusBadge status={p.status} />}
        detailActions={(p) => (
          <>
            {currentUser?.role !== 'customer' && (
              <>
                <button
                  type="button"
                  onClick={() => setExtraWorkProjectId(p.id)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded bg-[#18b277] hover:bg-[#139b66] text-white font-semibold cursor-pointer"
                >
                  <Hammer className="w-3.5 h-3.5" /> + Add Extra Work
                </button>
                <button
                  type="button"
                  onClick={() => setWorkProgressProjectId(p.id)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded border border-cyan-300 bg-cyan-50 hover:bg-cyan-100 text-cyan-800 font-semibold cursor-pointer"
                >
                  <Camera className="w-3.5 h-3.5" /> + Log Progress
                </button>
                <button
                  type="button"
                  onClick={() => startTimer(p.id)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 font-medium cursor-pointer"
                >
                  <Play className="w-3.5 h-3.5 text-[#18b277]" /> Start Timer
                </button>
              </>
            )}
            <Link
              href={`/time-tracking/projects/${p.id}`}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 font-medium"
            >
              <ExternalLink className="w-3.5 h-3.5" /> Open Full Page
            </Link>
          </>
        )}
        detailSubMeta={(p) => (
          <div className="flex flex-wrap items-center gap-4">
            <span>
              Customer: <strong className="text-slate-800">{p.customerName}</strong>
            </span>
            <span>
              <MapPin className="w-3.5 h-3.5 inline text-slate-400 mr-1" />
              {p.siteAddress}
            </span>
            <span>
              Engineer: <strong className="text-slate-800">{p.assignedEngineer}</strong>
            </span>
          </div>
        )}
        renderDetail={(project) => {
          const projectEw = extraWorkRequests.filter((e) => e.projectId === project.id);
          const projectWp = workProgress
            .filter((w) => w.projectId === project.id)
            .sort((a, b) => b.date.localeCompare(a.date) || b.createdAt.localeCompare(a.createdAt));
          const projectTs = timesheets.filter((t) => t.projectId === project.id);
          const projectInv = invoices.filter((i) => i.projectId === project.id);
          const approvedEwTotal = projectEw
            .filter((e) => e.status === 'customer_approved' || e.status === 'invoiced_sent')
            .reduce((s, e) => s + e.totalAmount, 0);

          const effectiveTab = isFieldEngineer && detailTab === 'invoices' ? 'extra_work' : detailTab;

          return (
            <div className="space-y-5 max-w-5xl">
              {/* Summary KPIs */}
              <div className={`grid grid-cols-2 ${isFieldEngineer ? 'sm:grid-cols-2' : 'sm:grid-cols-4'} gap-3`}>
                {!isFieldEngineer && (
                  <>
                    <div className="bg-white border border-slate-200 rounded-lg p-3.5">
                      <p className="text-[11px] text-slate-500">Original Value</p>
                      <p className="text-sm font-bold text-slate-900 mt-0.5">{formatINR(project.rate)}</p>
                    </div>
                    <div className="bg-amber-50/70 border border-amber-200 rounded-lg p-3.5">
                      <p className="text-[11px] text-amber-800">Approved Extra Work</p>
                      <p className="text-sm font-bold text-amber-900 mt-0.5">{formatINR(approvedEwTotal)}</p>
                    </div>
                    <div className="bg-emerald-50/70 border border-emerald-200 rounded-lg p-3.5">
                      <p className="text-[11px] text-emerald-800">Revised Total</p>
                      <p className="text-sm font-bold text-emerald-900 mt-0.5">
                        {formatINR(project.rate + approvedEwTotal)}
                      </p>
                    </div>
                  </>
                )}
                {isFieldEngineer && (
                  <div className="bg-sky-50/70 border border-sky-200 rounded-lg p-3.5">
                    <p className="text-[11px] text-sky-800">Extra Work Requests</p>
                    <p className="text-sm font-bold text-sky-900 mt-0.5">
                      {projectEw.length} Request(s) · {projectEw.reduce((s, r) => s + r.items.length, 0)} Item(s)
                    </p>
                  </div>
                )}
                <div className="bg-white border border-slate-200 rounded-lg p-3.5">
                  <p className="text-[11px] text-slate-500">Logged Hours</p>
                  <p className="text-sm font-bold text-slate-900 mt-0.5">
                    {project.loggedHours} / {project.budgetHours} hrs
                  </p>
                </div>
              </div>

              {/* Detail Tabs */}
              <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-2xs">
                <div className="px-5 border-b border-slate-200 flex items-center gap-6 text-xs font-medium overflow-x-auto">
                  {[
                    { id: 'extra_work', label: `Extra Work (${projectEw.length})` },
                    { id: 'work_progress', label: `Work Progress (${projectWp.length})` },
                    { id: 'overview', label: `Overview & Tasks (${project.tasks.length})` },
                    { id: 'timesheet', label: `Timesheets (${projectTs.length})` },
                    ...(!isFieldEngineer ? [{ id: 'invoices', label: `Invoices (${projectInv.length})` }] : []),
                  ].map((tab) => (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setDetailTab(tab.id as typeof detailTab)}
                      className={`py-3 border-b-2 whitespace-nowrap cursor-pointer ${
                        effectiveTab === tab.id
                          ? 'border-[#18b277] text-slate-900 font-semibold'
                          : 'border-transparent text-slate-500 hover:text-slate-800'
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>

                <div className="p-5">
                  {effectiveTab === 'extra_work' && (
                    <div className="space-y-3">
                      {projectEw.length === 0 ? (
                        <div className="py-8 text-center text-xs text-slate-500">
                          No extra work items added for this project yet.
                        </div>
                      ) : (
                        projectEw.map((req) => (
                          <div
                            key={req.id}
                            className="border border-slate-200 rounded-lg p-4 flex flex-wrap items-start justify-between gap-3 hover:border-slate-300"
                          >
                            <div className="space-y-1 flex-1 min-w-[220px]">
                              <div className="flex flex-wrap items-center gap-2">
                                <span className="text-xs font-bold text-slate-900">{req.requestNumber}</span>
                                <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-700 text-[11px]">
                                  {req.workType}
                                </span>
                                <ExtraWorkStatusBadge status={req.status} />
                              </div>
                              <p className="text-xs text-slate-600">{req.reason}</p>
                              <p className="text-[11px] text-slate-400">
                                {req.items.length} item(s) · Qty:{' '}
                                {req.items.reduce((s, it) => s + it.quantity, 0)} · {formatDateTime(req.requestedAt)}
                              </p>
                            </div>
                            <div className="text-right space-y-1.5">
                              {!isFieldEngineer && (
                                <p className="text-sm font-bold text-slate-900">
                                  {req.status === 'pending_manager'
                                    ? 'Pending Manager'
                                    : req.status === 'manager_rejected'
                                    ? 'Declined'
                                    : req.status === 'pending_sales'
                                    ? 'Pending Sales'
                                    : formatINR(req.totalAmount)}
                                </p>
                              )}
                              <div className="flex flex-wrap justify-end gap-1.5">
                                <button
                                  type="button"
                                  onClick={() => setInspectExtraWork(req)}
                                  className="px-2.5 py-1 rounded border border-slate-200 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
                                >
                                  {currentUser?.role === 'manager' && req.status === 'pending_manager'
                                    ? 'Review & Approve'
                                    : currentUser?.role === 'sales_team' && req.status === 'pending_sales'
                                    ? 'Add Pricing'
                                    : currentUser?.role === 'customer' && req.status === 'pending_customer'
                                    ? 'Review & Accept'
                                    : 'View Items'}
                                </button>
                                {currentUser?.role === 'finance' && req.status === 'customer_approved' && (
                                  <button
                                    type="button"
                                    onClick={() => setInvoiceGenReq(req)}
                                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-[#18b277] text-white text-xs font-semibold cursor-pointer"
                                  >
                                    <Send className="w-3 h-3" /> Invoice
                                  </button>
                                )}
                              </div>
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                  )}

                  {effectiveTab === 'work_progress' && (
                    <div className="space-y-4">
                      {projectWp.length === 0 ? (
                        <div className="py-8 text-center text-xs text-slate-500">
                          No work progress updates logged for this project yet.
                        </div>
                      ) : (
                        projectWp.map((entry) => (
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
                        ))
                      )}
                    </div>
                  )}

                  {effectiveTab === 'overview' && (
                    <div className="space-y-4 text-xs">
                      <p className="text-slate-600">{project.description}</p>
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-slate-50 p-3 rounded-lg border border-slate-100">
                        <div>
                          <span className="text-slate-400 block">Project Code</span>
                          <strong className="font-mono text-slate-800">{project.code}</strong>
                        </div>
                        <div>
                          <span className="text-slate-400 block">Billing Method</span>
                          <strong className="text-slate-800">{project.billingMethod}</strong>
                        </div>
                        <div>
                          <span className="text-slate-400 block">Start Date</span>
                          <strong className="text-slate-800">{formatDate(project.startDate)}</strong>
                        </div>
                        <div>
                          <span className="text-slate-400 block">Due Date</span>
                          <strong className="text-slate-800">{formatDate(project.dueDate)}</strong>
                        </div>
                      </div>

                      <div className="flex items-center justify-between pt-2">
                        <h4 className="font-bold text-slate-800">Project Tasks</h4>
                        {currentUser?.role !== 'customer' && (
                          <form
                            onSubmit={(e) => {
                              e.preventDefault();
                              if (!newTaskTitle.trim()) return;
                              addProjectTask(project.id, newTaskTitle.trim(), 8);
                              setNewTaskTitle('');
                            }}
                            className="flex gap-2"
                          >
                            <input
                              type="text"
                              value={newTaskTitle}
                              onChange={(e) => setNewTaskTitle(e.target.value)}
                              placeholder="Add task..."
                              className="h-7 px-2.5 border border-slate-200 rounded text-xs"
                            />
                            <button
                              type="submit"
                              className="h-7 px-3 rounded bg-[#18b277] text-white font-semibold cursor-pointer"
                            >
                              Add
                            </button>
                          </form>
                        )}
                      </div>
                      <div className="divide-y divide-slate-100">
                        {project.tasks.map((t) => (
                          <div key={t.id} className="py-2.5 flex items-center justify-between">
                            <div className="flex items-center gap-2">
                              <button
                                type="button"
                                onClick={() => toggleProjectTaskStatus(project.id, t.id)}
                                className="cursor-pointer"
                              >
                                <CheckCircle2
                                  className={`w-4 h-4 ${
                                    t.status === 'Completed' ? 'text-[#18b277]' : 'text-slate-300'
                                  }`}
                                />
                              </button>
                              <div>
                                <p className="font-semibold text-slate-800">{t.title}</p>
                                <p className="text-[11px] text-slate-500">
                                  <User className="w-3 h-3 inline mr-1" />
                                  {t.assignee} · {t.loggedHours}/{t.estimatedHours} hrs
                                </p>
                              </div>
                            </div>
                            <StatusBadge status={t.status} />
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {effectiveTab === 'timesheet' && (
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
                        {projectTs.map((ts) => (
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
                        {projectTs.length === 0 && (
                          <tr>
                            <td colSpan={5} className="py-6 text-center text-slate-400">
                              No timesheets logged yet.
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  )}

                  {effectiveTab === 'invoices' && !isFieldEngineer && (
                    <table className="w-full text-xs">
                      <thead className="bg-slate-50 border-b border-slate-200 text-[11px] uppercase text-slate-500">
                        <tr>
                          <th className="text-left px-3 py-2">Invoice #</th>
                          <th className="text-left px-3 py-2">Category</th>
                          <th className="text-left px-3 py-2">Date</th>
                          <th className="text-left px-3 py-2">Status</th>
                          <th className="text-right px-3 py-2">Amount</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {projectInv.map((inv) => (
                          <tr key={inv.id}>
                            <td className="px-3 py-2.5">
                              <button
                                type="button"
                                onClick={() => setPreviewInvoiceId(inv.id)}
                                className="font-semibold text-blue-600 hover:underline cursor-pointer inline-flex items-center gap-1"
                              >
                                <FileText className="w-3.5 h-3.5" /> {inv.invoiceNumber}
                              </button>
                            </td>
                            <td className="px-3 py-2.5">{inv.workCategory || 'Standard'}</td>
                            <td className="px-3 py-2.5">{formatDate(inv.date)}</td>
                            <td className="px-3 py-2.5">
                              <StatusBadge status={inv.status} />
                            </td>
                            <td className="px-3 py-2.5 text-right font-semibold">{formatINR(inv.total)}</td>
                          </tr>
                        ))}
                        {projectInv.length === 0 && (
                          <tr>
                            <td colSpan={5} className="py-6 text-center text-slate-400">
                              No invoices for this project yet.
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  )}
                </div>
              </div>
            </div>
          );
        }}
      />

      {/* ADD EXTRA WORK MODAL */}
      <AddExtraWorkModal
        open={Boolean(extraWorkProjectId)}
        defaultProjectId={extraWorkProjectId || undefined}
        onClose={() => setExtraWorkProjectId(null)}
      />

      <AddWorkProgressModal
        open={Boolean(workProgressProjectId)}
        defaultProjectId={workProgressProjectId || undefined}
        onClose={() => setWorkProgressProjectId(null)}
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
        request={inspectExtraWork}
        onClose={() => setInspectExtraWork(null)}
        onOpenInvoiceGenerator={(req) => setInvoiceGenReq(req)}
        onOpenInvoicePreview={(id) => setPreviewInvoiceId(id)}
      />

      <ExtraWorkInvoiceModal
        request={invoiceGenReq}
        onClose={() => setInvoiceGenReq(null)}
        onInvoiceCreated={(id) => setPreviewInvoiceId(id)}
      />

      <InvoicePreviewModal invoice={previewInvoice} onClose={() => setPreviewInvoiceId(null)} />

      {/* NEW PROJECT MODAL */}
      {newProjectOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl max-w-lg w-full shadow-2xl border border-slate-200 overflow-hidden">
            <div className="px-5 py-3.5 bg-[#1e233a] text-white flex items-center justify-between">
              <h3 className="text-sm font-semibold">New Project</h3>
              <button
                type="button"
                onClick={() => setNewProjectOpen(false)}
                className="p-1 rounded hover:bg-white/10 text-slate-300 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleCreateProject} className="p-5 space-y-3.5 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Project Name *</label>
                <input
                  type="text"
                  required
                  value={projName}
                  onChange={(e) => setProjName(e.target.value)}
                  placeholder="e.g., NXMS26174_HNRSYS_SCADA"
                  className="w-full h-9 px-3 border border-slate-200 rounded-md"
                />
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Customer *</label>
                <select
                  value={projCustomerId}
                  onChange={(e) => setProjCustomerId(e.target.value)}
                  className="w-full h-9 px-3 border border-slate-200 rounded-md bg-white"
                >
                  {customers.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.displayName}
                    </option>
                  ))}
                </select>
              </div>
              <div className={`grid ${isFieldEngineer ? 'grid-cols-1' : 'grid-cols-2'} gap-3`}>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Billing Method</label>
                  <select
                    value={projBilling}
                    onChange={(e) => setProjBilling(e.target.value as Project['billingMethod'])}
                    className="w-full h-9 px-2.5 border border-slate-200 rounded-md bg-white"
                  >
                    <option value="Fixed Cost for Project">Fixed Cost for Project</option>
                    <option value="Based on Project Hours">Based on Project Hours</option>
                    <option value="Based on Task Hours">Based on Task Hours</option>
                  </select>
                </div>
                {!isFieldEngineer && (
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">Total Cost / Rate (₹)</label>
                    <input
                      type="number"
                      required
                      value={projRate}
                      onChange={(e) => setProjRate(e.target.value)}
                      className="w-full h-9 px-3 border border-slate-200 rounded-md"
                    />
                  </div>
                )}
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Budget Hours</label>
                  <input
                    type="number"
                    value={projHours}
                    onChange={(e) => setProjHours(e.target.value)}
                    className="w-full h-9 px-3 border border-slate-200 rounded-md"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Site Location</label>
                  <input
                    type="text"
                    value={projSite}
                    onChange={(e) => setProjSite(e.target.value)}
                    placeholder="Plant / Bay Address"
                    className="w-full h-9 px-3 border border-slate-200 rounded-md"
                  />
                </div>
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Description</label>
                <textarea
                  rows={2}
                  value={projDesc}
                  onChange={(e) => setProjDesc(e.target.value)}
                  className="w-full p-2.5 border border-slate-200 rounded-md"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setNewProjectOpen(false)}
                  className="px-4 py-1.5 rounded border border-slate-200 text-slate-600 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 rounded bg-[#18b277] text-white font-semibold hover:bg-[#139b66] cursor-pointer"
                >
                  Save Project
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </AppShell>
  );
}
