'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  Clock,
  Hammer,
  LayoutGrid,
  List,
  MoreHorizontal,
  Play,
  Plus,
  Search,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';
import { useAppStore } from '@/context/AppStoreContext';
import { formatINR } from '@/lib/format';
import { ExtraWorkStatusBadge, StatusBadge } from '@/components/ui/StatusBadge';
import { AddExtraWorkModal } from '@/components/extra-work/AddExtraWorkModal';
import { Project } from '@/types';

export default function ProjectsPage() {
  const { projects, customers, extraWorkRequests, startTimer, addProject, currentUser } = useAppStore();

  const [filterBy, setFilterBy] = useState('All Projects');
  const [searchTerm, setSearchTerm] = useState('');
  const [viewMode, setViewMode] = useState<'list' | 'grid'>('list');
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [extraWorkProjectId, setExtraWorkProjectId] = useState<string | null>(null);
  const [newProjectOpen, setNewProjectOpen] = useState(false);

  // New Project Form State
  const [projName, setProjName] = useState('');
  const [projCustomerId, setProjCustomerId] = useState(customers[0]?.id || 'cust-1');
  const [projBilling, setProjBilling] = useState<Project['billingMethod']>('Fixed Cost for Project');
  const [projRate, setProjRate] = useState('250000');
  const [projHours, setProjHours] = useState('160');
  const [projSite, setProjSite] = useState('');
  const [projDesc, setProjDesc] = useState('');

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
      rate: Number(projRate) || 0,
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

  return (
    <AppShell>
      {/* ZOHO BOOKS PROJECTS HEADER BAR (Matches Screenshot) */}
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
          {/* Search Projects */}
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

          {/* List / Grid View Toggle */}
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

          {/* Start Timer Button (Matches Screenshot) */}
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

          {/* Add Extra Work Quick Button */}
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

          {/* + New Green Button (Matches Screenshot) */}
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
      <div className="p-0 md:p-4">
        {viewMode === 'list' ? (
          <div className="bg-white border border-slate-200 md:rounded-lg shadow-2xs overflow-x-auto">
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
                  <th className="py-3 px-3 text-left">Rate</th>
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
                      className="hover:bg-slate-50/80 transition group"
                    >
                      <td className="py-4 pl-4 pr-2 align-top">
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
                        <Link
                          href={`/time-tracking/projects/${project.id}`}
                          className="text-[13px] font-medium text-blue-600 hover:underline"
                        >
                          {project.name}
                        </Link>
                        <div className="flex items-center gap-2 mt-1">
                          <StatusBadge status={project.status} />
                          <span className="text-[11px] text-slate-400">
                            {project.loggedHours}/{project.budgetHours} hrs
                          </span>
                        </div>
                      </td>
                      <td className="py-4 px-3 align-top text-slate-700">{project.billingMethod}</td>
                      <td className="py-4 px-3 align-top font-medium text-slate-900">
                        <p>{formatINR(project.rate)}</p>
                        {extraTotal > 0 && (
                          <p className="text-[11px] text-emerald-700 font-semibold mt-0.5">
                            + {formatINR(extraTotal)} Extra Work
                          </p>
                        )}
                      </td>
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
                      <td className="py-4 px-4 align-top text-right">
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
                          <Link
                            href={`/time-tracking/projects/${project.id}`}
                            className="px-2.5 py-1 rounded border border-slate-200 text-[11px] font-medium text-slate-700 hover:bg-slate-100"
                          >
                            Open
                          </Link>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          /* KANBAN / CARD VIEW */
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 px-4 md:px-0">
            {filteredProjects.map((project) => {
              const ewList = extraWorkRequests.filter((e) => e.projectId === project.id);
              const pct = Math.min(100, Math.round((project.loggedHours / project.budgetHours) * 100));
              return (
                <div
                  key={project.id}
                  className="bg-white border border-slate-200 rounded-xl p-5 shadow-2xs flex flex-col justify-between hover:border-blue-300 transition"
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <Link
                          href={`/time-tracking/projects/${project.id}`}
                          className="text-sm font-bold text-blue-600 hover:underline"
                        >
                          {project.name}
                        </Link>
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

                  <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                    <div>
                      <p className="text-[11px] text-slate-400">{project.billingMethod}</p>
                      <p className="text-sm font-bold text-slate-900">{formatINR(project.rate)}</p>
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

      {/* ADD EXTRA WORK MODAL */}
      <AddExtraWorkModal
        open={Boolean(extraWorkProjectId)}
        defaultProjectId={extraWorkProjectId || undefined}
        onClose={() => setExtraWorkProjectId(null)}
      />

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
              <div className="grid grid-cols-2 gap-3">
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
