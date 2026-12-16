'use client';

import React from 'react';
import Link from 'next/link';
import { MoreHorizontal, Plus } from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { useAppStore } from '@/context/AppStoreContext';

export default function PutawaysPage() {
  const { putaways } = useAppStore();

  return (
    <AppShell>
      <div className="bg-white border-b border-slate-200 px-5 py-3 flex items-center justify-between">
        <h1 className="text-[17px] font-semibold text-slate-900">All Putaways</h1>
        <div className="flex items-center gap-2">
          <Link
            href="/inventory/putaways/new"
            className="inline-flex items-center gap-1.5 bg-[#18b277] hover:bg-[#139b66] text-white text-xs font-semibold px-3.5 py-1.5 rounded-md shadow-xs"
          >
            <Plus className="w-3.5 h-3.5 stroke-[2.5]" /> New
          </Link>
          <button
            type="button"
            className="p-1.5 rounded-md border border-slate-200 text-slate-500 hover:bg-slate-50"
          >
            <MoreHorizontal className="w-4 h-4" />
          </button>
        </div>
      </div>

      <div className="p-6 max-w-5xl mx-auto space-y-6">
        {putaways.length > 0 && (
          <div className="bg-white border border-slate-200 rounded-xl overflow-x-auto shadow-2xs">
            <table className="w-full text-[13px]">
              <thead className="bg-[#f9fafb] border-b border-slate-200 text-[11px] font-semibold uppercase text-slate-500">
                <tr>
                  <th className="text-left px-4 py-3">Date</th>
                  <th className="text-left px-4 py-3">Putaway#</th>
                  <th className="text-left px-4 py-3">Warehouse</th>
                  <th className="text-left px-4 py-3">Assignee</th>
                  <th className="text-right px-4 py-3">Quantity</th>
                  <th className="text-right px-4 py-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {putaways.map((p) => (
                  <tr key={p.id} className="hover:bg-slate-50">
                    <td className="px-4 py-3 text-slate-600">{p.date}</td>
                    <td className="px-4 py-3 font-semibold text-blue-600">{p.putawayNumber}</td>
                    <td className="px-4 py-3 text-slate-800">{p.warehouseName}</td>
                    <td className="px-4 py-3 text-slate-600">{p.assignee}</td>
                    <td className="px-4 py-3 text-right font-semibold">{p.quantity}</td>
                    <td className="px-4 py-3 text-right">
                      <StatusBadge status={p.status} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Hero View matching Screenshot 5 */}
        <div className="bg-white border border-slate-200 rounded-xl p-16 text-center space-y-3 shadow-2xs">
          <h2 className="text-xl font-semibold text-slate-900">Store Items to the Right Place</h2>
          <p className="text-xs text-slate-500">
            Assign received inventory to the correct storage locations.
          </p>
          <div className="pt-2">
            <Link
              href="/inventory/putaways/new"
              className="inline-flex items-center justify-center px-6 py-2.5 rounded bg-[#18b277] hover:bg-[#139b66] text-white text-xs font-bold uppercase tracking-wide shadow-xs"
            >
              Start Putaway
            </Link>
          </div>
        </div>
      </div>
    </AppShell>
  );
}
