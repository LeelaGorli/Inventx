'use client';

import React, { useMemo, useState } from 'react';
import { AppShell } from '@/components/layout/AppShell';
import { PageHeader } from '@/components/ui/PageHeader';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { MasterDetailShell } from '@/components/ui/MasterDetailShell';
import { formatINR } from '@/lib/format';

export default function VendorCreditsPage() {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const credits = useMemo(
    () => [
    {
      id: 'vc-1',
      date: '29 Nov 2026',
      creditNumber: 'VC-2026-004',
      vendorName: 'Swagelok Fluid System Technologies',
      status: 'Open',
      amount: 5000,
      balance: 5000,
    },
  ],
    []
  );

  const selected = useMemo(() => credits.find((c) => c.id === selectedId) || null, [credits, selectedId]);

  const listView = (
    <>
      <PageHeader title="Vendor Credits" subtitle="Debit notes & supplier credit balances" />
      <div className="p-5">
        <div className="bg-white border border-slate-200 rounded-xl overflow-x-auto shadow-2xs">
          <table className="w-full text-[13px]">
            <thead className="bg-[#f9fafb] border-b border-slate-200 text-[11px] font-semibold uppercase text-slate-500">
              <tr>
                <th className="text-left px-4 py-3">Date</th>
                <th className="text-left px-4 py-3">Credit Note #</th>
                <th className="text-left px-4 py-3">Vendor Name</th>
                <th className="text-left px-4 py-3">Status</th>
                <th className="text-right px-4 py-3">Amount</th>
                <th className="text-right px-4 py-3">Balance</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {credits.map((c) => (
                <tr
                  key={c.id}
                  onClick={() => setSelectedId(c.id)}
                  className="hover:bg-slate-50 cursor-pointer"
                >
                  <td className="px-4 py-3 text-slate-600">{c.date}</td>
                  <td className="px-4 py-3 font-semibold text-blue-600 hover:underline">{c.creditNumber}</td>
                  <td className="px-4 py-3 font-medium text-slate-800">{c.vendorName}</td>
                  <td className="px-4 py-3">
                    <StatusBadge status={c.status} />
                  </td>
                  <td className="px-4 py-3 text-right font-semibold">{formatINR(c.amount)}</td>
                  <td className="px-4 py-3 text-right font-semibold">{formatINR(c.balance)}</td>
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
        onSelectItem={(c) => setSelectedId(c.id)}
        onCloseDetail={() => setSelectedId(null)}
        items={credits}
        getId={(c) => c.id}
        listTitle="Vendor Credits"
        mapItem={(c) => ({
          id: c.id,
          title: c.creditNumber,
          rightPrimary: formatINR(c.amount),
          statusText: c.status.toUpperCase(),
          statusTone: 'amber',
          rightSecondary: c.date,
          subtitle: c.vendorName,
        })}
        detailTitle={(c) => c.creditNumber}
        detailBadge={(c) => <StatusBadge status={c.status} />}
        renderDetail={(c) => (
          <div className="max-w-3xl bg-white border border-slate-200 rounded-xl p-6 space-y-4 text-xs shadow-2xs">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              <div>
                <span className="text-slate-400 block">Credit #</span>
                <strong className="text-slate-900">{c.creditNumber}</strong>
              </div>
              <div>
                <span className="text-slate-400 block">Vendor</span>
                <strong className="text-slate-900">{c.vendorName}</strong>
              </div>
              <div>
                <span className="text-slate-400 block">Credit Amount</span>
                <strong className="text-slate-900">{formatINR(c.amount)}</strong>
              </div>
              <div>
                <span className="text-slate-400 block">Available Balance</span>
                <strong className="text-[#18b277]">{formatINR(c.balance)}</strong>
              </div>
            </div>
          </div>
        )}
      />
    </AppShell>
  );
}
