'use client';

import React, { Suspense, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { X } from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';
import { PageHeader } from '@/components/ui/PageHeader';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { useAppStore } from '@/context/AppStoreContext';
import { formatDate, formatINR } from '@/lib/format';

function AccountantContent() {
  const searchParams = useSearchParams();
  const initialTab = searchParams.get('tab') === 'coa' ? 'coa' : 'journals';

  const { journals, accounts, addJournal } = useAppStore();
  const [userTab, setUserTab] = useState<'journals' | 'coa' | null>(null);
  const tab = userTab ?? initialTab;

  const [newOpen, setNewOpen] = useState(false);
  const [notes, setNotes] = useState('');
  const [debitAcc, setDebitAcc] = useState(accounts[0]?.name || 'HDFC Bank — Current A/c');
  const [creditAcc, setCreditAcc] = useState(accounts[7]?.name || 'Extra Work & Change Order Revenue');
  const [amount, setAmount] = useState('15000');

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const amt = Number(amount) || 0;
    addJournal({
      journalNumber: `MJ-2026-0${23 + journals.length}`,
      date: new Date().toISOString().slice(0, 10),
      reference: `REF-${Date.now().toString().slice(-4)}`,
      notes: notes || 'Manual accrual adjustment',
      status: 'Published',
      amount: amt,
      lines: [
        { account: debitAcc, debit: amt, credit: 0 },
        { account: creditAcc, debit: 0, credit: amt },
      ],
    });
    setNotes('');
    setNewOpen(false);
  };

  return (
    <AppShell>
      <PageHeader
        title="Accountant"
        subtitle="Manual Journals, Chart of Accounts & General Ledger Balances"
        primaryActionLabel="New Journal"
        onPrimaryAction={() => setNewOpen(true)}
      />

      <div className="bg-white border-b border-slate-200 px-6 flex items-center gap-6 text-xs font-medium">
        <button
          type="button"
          onClick={() => setUserTab('journals')}
          className={`py-2.5 border-b-2 cursor-pointer ${
            tab === 'journals' ? 'border-[#18b277] text-slate-900 font-semibold' : 'border-transparent text-slate-500'
          }`}
        >
          Manual Journals ({journals.length})
        </button>
        <button
          type="button"
          onClick={() => setUserTab('coa')}
          className={`py-2.5 border-b-2 cursor-pointer ${
            tab === 'coa' ? 'border-[#18b277] text-slate-900 font-semibold' : 'border-transparent text-slate-500'
          }`}
        >
          Chart of Accounts ({accounts.length})
        </button>
      </div>

      <div className="p-5">
        {tab === 'journals' ? (
          <div className="bg-white border border-slate-200 rounded-xl overflow-x-auto shadow-2xs">
            <table className="w-full text-[13px]">
              <thead className="bg-[#f9fafb] border-b border-slate-200 text-[11px] font-semibold uppercase text-slate-500">
                <tr>
                  <th className="text-left px-4 py-3">Date</th>
                  <th className="text-left px-4 py-3">Journal #</th>
                  <th className="text-left px-4 py-3">Reference</th>
                  <th className="text-left px-4 py-3">Notes</th>
                  <th className="text-left px-4 py-3">Status</th>
                  <th className="text-right px-4 py-3">Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {journals.map((j) => (
                  <tr key={j.id} className="hover:bg-slate-50">
                    <td className="px-4 py-3 text-slate-600">{formatDate(j.date)}</td>
                    <td className="px-4 py-3 font-semibold text-blue-600">{j.journalNumber}</td>
                    <td className="px-4 py-3 font-mono text-xs text-slate-600">{j.reference}</td>
                    <td className="px-4 py-3 text-slate-800">{j.notes}</td>
                    <td className="px-4 py-3">
                      <StatusBadge status={j.status} />
                    </td>
                    <td className="px-4 py-3 text-right font-semibold">{formatINR(j.amount)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="bg-white border border-slate-200 rounded-xl overflow-x-auto shadow-2xs">
            <table className="w-full text-[13px]">
              <thead className="bg-[#f9fafb] border-b border-slate-200 text-[11px] font-semibold uppercase text-slate-500">
                <tr>
                  <th className="text-left px-4 py-3">Account Code</th>
                  <th className="text-left px-4 py-3">Account Name</th>
                  <th className="text-left px-4 py-3">Account Type</th>
                  <th className="text-right px-4 py-3">Closing Balance</th>
                  <th className="text-right px-4 py-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {accounts.map((a) => (
                  <tr key={a.id} className="hover:bg-slate-50">
                    <td className="px-4 py-3 font-mono text-xs text-slate-500">{a.code}</td>
                    <td className="px-4 py-3 font-semibold text-blue-600">{a.name}</td>
                    <td className="px-4 py-3 text-slate-700">{a.type}</td>
                    <td className="px-4 py-3 text-right font-bold text-slate-900">{formatINR(a.balance)}</td>
                    <td className="px-4 py-3 text-right">
                      <StatusBadge status={a.status} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {newOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl max-w-md w-full shadow-2xl border border-slate-200 overflow-hidden">
            <div className="px-5 py-3.5 bg-[#1e233a] text-white flex items-center justify-between">
              <h3 className="text-sm font-semibold">New Manual Journal</h3>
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
                <label className="block font-semibold text-slate-700 mb-1">Debit Account</label>
                <select
                  value={debitAcc}
                  onChange={(e) => setDebitAcc(e.target.value)}
                  className="w-full h-9 px-2.5 border border-slate-200 rounded-md bg-white"
                >
                  {accounts.map((a) => (
                    <option key={a.id} value={a.name}>
                      {a.code} · {a.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Credit Account</label>
                <select
                  value={creditAcc}
                  onChange={(e) => setCreditAcc(e.target.value)}
                  className="w-full h-9 px-2.5 border border-slate-200 rounded-md bg-white"
                >
                  {accounts.map((a) => (
                    <option key={a.id} value={a.name}>
                      {a.code} · {a.name}
                    </option>
                  ))}
                </select>
              </div>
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
                  onClick={() => setNewOpen(false)}
                  className="px-4 py-1.5 rounded border border-slate-200 text-slate-600 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 rounded bg-[#18b277] text-white font-semibold hover:bg-[#139b66] cursor-pointer"
                >
                  Publish Journal
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </AppShell>
  );
}

export default function AccountantPage() {
  return (
    <Suspense fallback={<div className="p-8 text-xs text-slate-500">Loading Accountant module...</div>}>
      <AccountantContent />
    </Suspense>
  );
}
