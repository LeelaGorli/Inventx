'use client';

import React from 'react';
import { AppShell } from '@/components/layout/AppShell';
import { PageHeader } from '@/components/ui/PageHeader';
import { formatINR } from '@/lib/format';

export default function BudgetsPage() {
  const budgets = [
    { account: 'Project Engineering Revenue', budgeted: 10000000, actual: 8420000, variance: -1580000 },
    { account: 'Extra Work & Change Order Revenue', budgeted: 100000, actual: 125400, variance: 25400 },
    { account: 'Cost of Goods & Subcontracts', budgeted: 4500000, actual: 3980000, variance: 520000 },
    { account: 'Field Operations & Travel Expense', budgeted: 300000, actual: 246500, variance: 53500 },
  ];

  return (
    <AppShell>
      <PageHeader title="Budgets" subtitle="FY 2026–27 Annual Operating Budget vs Actuals" />
      <div className="p-5">
        <div className="bg-white border border-slate-200 rounded-xl overflow-x-auto shadow-2xs">
          <table className="w-full text-[13px]">
            <thead className="bg-[#f9fafb] border-b border-slate-200 text-[11px] font-semibold uppercase text-slate-500">
              <tr>
                <th className="text-left px-4 py-3">Account Head</th>
                <th className="text-right px-4 py-3">Budgeted (FY 26-27)</th>
                <th className="text-right px-4 py-3">Actuals (YTD)</th>
                <th className="text-right px-4 py-3">Variance</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {budgets.map((b) => (
                <tr key={b.account} className="hover:bg-slate-50">
                  <td className="px-4 py-3 font-semibold text-blue-600">{b.account}</td>
                  <td className="px-4 py-3 text-right">{formatINR(b.budgeted)}</td>
                  <td className="px-4 py-3 text-right font-semibold text-slate-900">{formatINR(b.actual)}</td>
                  <td
                    className={`px-4 py-3 text-right font-semibold ${
                      b.variance >= 0 ? 'text-[#18b277]' : 'text-amber-700'
                    }`}
                  >
                    {formatINR(b.variance)}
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
