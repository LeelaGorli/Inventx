'use client';

import React, { useMemo, useState } from 'react';
import { X } from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';
import { PageHeader } from '@/components/ui/PageHeader';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { MasterDetailShell } from '@/components/ui/MasterDetailShell';
import { useAppStore } from '@/context/AppStoreContext';
import { formatDate, formatINR } from '@/lib/format';
import { Expense } from '@/types';

export default function ExpensesPage() {
  const { expenses, projects, addExpense } = useAppStore();
  const [newOpen, setNewOpen] = useState(false);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const selected = useMemo(
    () => expenses.find((e) => e.id === selectedId) || null,
    [expenses, selectedId]
  );

  const [category, setCategory] = useState('Field Travel & Lodging');
  const [vendorName, setVendorName] = useState('Rajesh Kumar (Reimbursement)');
  const [projectName, setProjectName] = useState(projects[0]?.name || '');
  const [amount, setAmount] = useState('2500');
  const [status, setStatus] = useState<Expense['status']>('Billable');

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const amt = Number(amount) || 0;
    addExpense({
      date: new Date().toISOString().slice(0, 10),
      category,
      vendorName,
      projectName,
      reference: `EXP-${Date.now().toString().slice(-4)}`,
      amount: amt,
      gstAmount: Math.round(amt * 0.18 * 100) / 100,
      status,
      paidThrough: 'Petty Cash',
    });
    setNewOpen(false);
  };

  const listView = (
    <>
      <PageHeader
        title="Expenses"
        subtitle="Field site expenses, travel reimbursements & project cost tracking"
        primaryActionLabel="Record Expense"
        onPrimaryAction={() => setNewOpen(true)}
      />
      <div className="p-5">
        <div className="bg-white border border-slate-200 rounded-xl overflow-x-auto shadow-2xs">
          <table className="w-full text-[13px]">
            <thead className="bg-[#f9fafb] border-b border-slate-200 text-[11px] font-semibold uppercase text-slate-500">
              <tr>
                <th className="text-left px-4 py-3">Date</th>
                <th className="text-left px-4 py-3">Category</th>
                <th className="text-left px-4 py-3">Vendor / Employee</th>
                <th className="text-left px-4 py-3">Project</th>
                <th className="text-left px-4 py-3">Paid Through</th>
                <th className="text-left px-4 py-3">Status</th>
                <th className="text-right px-4 py-3">Amount</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {expenses.map((exp) => (
                <tr
                  key={exp.id}
                  onClick={() => setSelectedId(exp.id)}
                  className="hover:bg-slate-50 cursor-pointer"
                >
                  <td className="px-4 py-3 text-slate-600">{formatDate(exp.date)}</td>
                  <td className="px-4 py-3 font-semibold text-blue-600 hover:underline">{exp.category}</td>
                  <td className="px-4 py-3 text-slate-800">{exp.vendorName}</td>
                  <td className="px-4 py-3 text-xs text-slate-600">{exp.projectName || '—'}</td>
                  <td className="px-4 py-3 text-slate-600">{exp.paidThrough}</td>
                  <td className="px-4 py-3">
                    <StatusBadge status={exp.status} />
                  </td>
                  <td className="px-4 py-3 text-right font-semibold text-slate-900">
                    {formatINR(exp.amount)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );

  return (
    <AppShell>
      <MasterDetailShell
        listView={listView}
        selectedItem={selected}
        onSelectItem={(e) => setSelectedId(e.id)}
        onCloseDetail={() => setSelectedId(null)}
        items={expenses}
        getId={(e) => e.id}
        listTitle="All Expenses"
        onNewClick={() => setNewOpen(true)}
        mapItem={(e) => ({
          id: e.id,
          title: e.category,
          rightPrimary: formatINR(e.amount),
          statusText: e.status.toUpperCase(),
          statusTone: e.status === 'Billable' ? 'indigo' : 'slate',
          rightSecondary: formatDate(e.date),
          subtitle: e.vendorName,
        })}
        detailTitle={(e) => `${e.category} (${e.reference})`}
        detailBadge={(e) => <StatusBadge status={e.status} />}
        renderDetail={(e) => (
          <div className="max-w-3xl bg-white border border-slate-200 rounded-xl p-6 space-y-4 text-xs shadow-2xs">
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
              <div>
                <span className="text-slate-400 block">Expense Amount</span>
                <strong className="text-lg text-slate-900">{formatINR(e.amount)}</strong>
              </div>
              <div>
                <span className="text-slate-400 block">GST Component</span>
                <strong className="text-slate-800">{formatINR(e.gstAmount)}</strong>
              </div>
              <div>
                <span className="text-slate-400 block">Paid Through</span>
                <strong className="text-slate-800">{e.paidThrough}</strong>
              </div>
              <div>
                <span className="text-slate-400 block">Vendor / Employee</span>
                <strong className="text-slate-800">{e.vendorName}</strong>
              </div>
              <div>
                <span className="text-slate-400 block">Project</span>
                <strong className="text-blue-600">{e.projectName || 'General Overhead'}</strong>
              </div>
              <div>
                <span className="text-slate-400 block">Reference #</span>
                <strong className="font-mono text-slate-800">{e.reference}</strong>
              </div>
            </div>
          </div>
        )}
      />

      {newOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl max-w-md w-full shadow-2xl border border-slate-200 overflow-hidden">
            <div className="px-5 py-3.5 bg-[#1e233a] text-white flex items-center justify-between">
              <h3 className="text-sm font-semibold">Record Expense</h3>
              <button
                type="button"
                onClick={() => setNewOpen(false)}
                className="p-1 rounded hover:bg-white/10 text-slate-300 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleSave} className="p-5 space-y-3 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Category</label>
                <input
                  type="text"
                  required
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full h-9 px-3 border border-slate-200 rounded-md"
                />
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Vendor / Payee</label>
                <input
                  type="text"
                  required
                  value={vendorName}
                  onChange={(e) => setVendorName(e.target.value)}
                  className="w-full h-9 px-3 border border-slate-200 rounded-md"
                />
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Project</label>
                <select
                  value={projectName}
                  onChange={(e) => setProjectName(e.target.value)}
                  className="w-full h-9 px-2.5 border border-slate-200 rounded-md bg-white"
                >
                  {projects.map((p) => (
                    <option key={p.id} value={p.name}>
                      {p.name}
                    </option>
                  ))}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Amount (₹)</label>
                  <input
                    type="number"
                    required
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    className="w-full h-9 px-3 border border-slate-200 rounded-md"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Billable Status</label>
                  <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value as Expense['status'])}
                    className="w-full h-9 px-2.5 border border-slate-200 rounded-md bg-white"
                  >
                    <option value="Billable">Billable</option>
                    <option value="Non-Billable">Non-Billable</option>
                  </select>
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setNewOpen(false)}
                  className="px-4 py-1.5 rounded border border-slate-200 text-slate-600 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 rounded bg-[#18b277] text-white font-semibold hover:bg-[#139b66] cursor-pointer"
                >
                  Save Expense
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </AppShell>
  );
}
