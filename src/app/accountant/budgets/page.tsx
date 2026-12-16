'use client';

import React, { useMemo, useState } from 'react';
import { AppShell } from '@/components/layout/AppShell';
import { PageHeader } from '@/components/ui/PageHeader';
import { MasterDetailShell } from '@/components/ui/MasterDetailShell';
import { formatINR } from '@/lib/format';

export default function BudgetsPage() {
  const [selectedAccount, setSelectedAccount] = useState<string | null>(null);
  const budgets = useMemo(
    () => [
    { account: 'Project Engineering Revenue', budgeted: 10000000, actual: 8420000, variance: -1580000 },
    { account: 'Extra Work & Change Order Revenue', budgeted: 100000, actual: 125400, variance: 25400 },
    { account: 'Cost of Goods & Subcontracts', budgeted: 4500000, actual: 3980000, variance: 520000 },
    { account: 'Field Operations & Travel Expense', budgeted: 300000, actual: 246500, variance: 53500 },
  ],
    []
  );

  const selected = useMemo(
    () => budgets.find((b) => b.account === selectedAccount) || null,
    [budgets, selectedAccount]
  );

  const listView = (
    <>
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
                <tr
                  key={b.account}
                  onClick={() => setSelectedAccount(b.account)}
                  className="hover:bg-slate-50 cursor-pointer"
                >
                  <td className="px-4 py-3 font-semibold text-blue-600 hover:underline">{b.account}</td>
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
    </>
  );

  return (
    <AppShell>
      <MasterDetailShell
        listView={listView}
        selectedItem={selected}
        onSelectItem={(b) => setSelectedAccount(b.account)}
        onCloseDetail={() => setSelectedAccount(null)}
        items={budgets}
        getId={(b) => b.account}
        listTitle="Annual Budgets"
        mapItem={(b) => ({
          id: b.account,
          title: b.account,
          rightPrimary: formatINR(b.actual),
          statusText: b.variance >= 0 ? 'ON TRACK' : 'UNDER BUDGET',
          statusTone: b.variance >= 0 ? 'emerald' : 'amber',
          rightSecondary: `Budget ${formatINR(b.budgeted)}`,
        })}
        detailTitle={(b) => b.account}
        renderDetail={(b) => (
          <div className="max-w-3xl bg-white border border-slate-200 rounded-xl p-6 space-y-4 text-xs shadow-2xs">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="p-3 rounded-lg bg-slate-50 border border-slate-200">
                <span className="text-slate-500 block">Budgeted (FY 26-27)</span>
                <strong className="text-base text-slate-900">{formatINR(b.budgeted)}</strong>
              </div>
              <div className="p-3 rounded-lg bg-slate-50 border border-slate-200">
                <span className="text-slate-500 block">Actuals (YTD)</span>
                <strong className="text-base text-slate-900">{formatINR(b.actual)}</strong>
              </div>
              <div className="p-3 rounded-lg bg-slate-50 border border-slate-200">
                <span className="text-slate-500 block">Variance</span>
                <strong className={`text-base ${b.variance >= 0 ? 'text-[#18b277]' : 'text-amber-700'}`}>
                  {formatINR(b.variance)}
                </strong>
              </div>
            </div>
          </div>
        )}
      />
    </AppShell>
  );
}
