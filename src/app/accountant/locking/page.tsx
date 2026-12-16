'use client';

import React, { useState } from 'react';
import { Lock, Unlock } from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';
import { PageHeader } from '@/components/ui/PageHeader';
import { useAppStore } from '@/context/AppStoreContext';

export default function TransactionLockingPage() {
  const { pushToast } = useAppStore();
  const [modules, setModules] = useState([
    { name: 'Sales (Invoices, Credit Notes, Payments)', lockDate: '31 Oct 2026', locked: true },
    { name: 'Purchases (Bills, Expenses, Vendor Credits)', lockDate: '31 Oct 2026', locked: true },
    { name: 'Banking & Accountant Journals', lockDate: '30 Nov 2026', locked: false },
  ]);

  return (
    <AppShell>
      <PageHeader title="Transaction Locking" subtitle="Prevent edits to closed GST periods & audited books" />
      <div className="p-5 grid grid-cols-1 md:grid-cols-3 gap-4">
        {modules.map((m, idx) => (
          <div key={m.name} className="bg-white border border-slate-200 rounded-xl p-5 space-y-3 shadow-2xs">
            <div className="flex items-center justify-between">
              <div
                className={`w-9 h-9 rounded-lg flex items-center justify-center ${
                  m.locked ? 'bg-amber-50 text-amber-600' : 'bg-emerald-50 text-[#18b277]'
                }`}
              >
                {m.locked ? <Lock className="w-4 h-4" /> : <Unlock className="w-4 h-4" />}
              </div>
              <span className="text-xs font-semibold text-slate-500">Lock Date: {m.lockDate}</span>
            </div>
            <p className="text-sm font-bold text-slate-800">{m.name}</p>
            <button
              type="button"
              onClick={() => {
                setModules((prev) =>
                  prev.map((row, i) => (i === idx ? { ...row, locked: !row.locked } : row))
                );
                pushToast({
                  title: `${m.locked ? 'Unlocked' : 'Locked'}: ${m.name}`,
                  variant: 'info',
                });
              }}
              className="w-full py-1.5 rounded-md border border-slate-200 hover:bg-slate-50 text-xs font-semibold text-slate-700 cursor-pointer"
            >
              {m.locked ? 'Unlock Period' : 'Lock Period'}
            </button>
          </div>
        ))}
      </div>
    </AppShell>
  );
}
