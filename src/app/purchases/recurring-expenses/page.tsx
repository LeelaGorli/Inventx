'use client';

import React from 'react';
import { AppShell } from '@/components/layout/AppShell';
import { PageHeader } from '@/components/ui/PageHeader';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { formatINR } from '@/lib/format';

export default function RecurringExpensesPage() {
  const rows = [
    {
      id: 're-1',
      profileName: 'Calibration Gas Cylinder Monthly Refill',
      category: 'Site Consumables',
      vendor: 'Linde Industrial Gases',
      frequency: 'Monthly',
      nextDate: '01 Jan 2027',
      amount: 14500,
      status: 'Active',
    },
    {
      id: 're-2',
      profileName: 'Field Van Fleet GPS & Telemetry',
      category: 'Field Operations',
      vendor: 'LocoNav India',
      frequency: 'Monthly',
      nextDate: '05 Jan 2027',
      amount: 4200,
      status: 'Active',
    },
  ];

  return (
    <AppShell>
      <PageHeader title="Recurring Expenses" subtitle="Automated monthly field & facility expense profiles" />
      <div className="p-5">
        <div className="bg-white border border-slate-200 rounded-xl overflow-x-auto shadow-2xs">
          <table className="w-full text-[13px]">
            <thead className="bg-[#f9fafb] border-b border-slate-200 text-[11px] font-semibold uppercase text-slate-500">
              <tr>
                <th className="text-left px-4 py-3">Profile Name</th>
                <th className="text-left px-4 py-3">Expense Account</th>
                <th className="text-left px-4 py-3">Vendor</th>
                <th className="text-left px-4 py-3">Frequency</th>
                <th className="text-left px-4 py-3">Next Expense</th>
                <th className="text-right px-4 py-3">Amount</th>
                <th className="text-right px-4 py-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {rows.map((r) => (
                <tr key={r.id} className="hover:bg-slate-50">
                  <td className="px-4 py-3 font-semibold text-blue-600">{r.profileName}</td>
                  <td className="px-4 py-3 text-slate-700">{r.category}</td>
                  <td className="px-4 py-3 text-slate-700">{r.vendor}</td>
                  <td className="px-4 py-3 text-slate-600">{r.frequency}</td>
                  <td className="px-4 py-3 text-slate-600">{r.nextDate}</td>
                  <td className="px-4 py-3 text-right font-semibold">{formatINR(r.amount)}</td>
                  <td className="px-4 py-3 text-right">
                    <StatusBadge status={r.status} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </AppShell>
  );
}
