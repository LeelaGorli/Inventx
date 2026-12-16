'use client';

import React from 'react';
import Link from 'next/link';
import { MoreHorizontal, Plus } from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { useAppStore } from '@/context/AppStoreContext';

export default function MoveOrdersPage() {
  const { moveOrders } = useAppStore();

  return (
    <AppShell>
      <div className="bg-white border-b border-slate-200 px-5 py-3 flex items-center justify-between">
        <h1 className="text-[17px] font-semibold text-slate-900">All Move Orders</h1>
        <div className="flex items-center gap-2">
          <Link
            href="/inventory/move-orders/new"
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
        {moveOrders.length > 0 && (
          <div className="bg-white border border-slate-200 rounded-xl overflow-x-auto shadow-2xs">
            <table className="w-full text-[13px]">
              <thead className="bg-[#f9fafb] border-b border-slate-200 text-[11px] font-semibold uppercase text-slate-500">
                <tr>
                  <th className="text-left px-4 py-3">Date</th>
                  <th className="text-left px-4 py-3">Move Order#</th>
                  <th className="text-left px-4 py-3">Warehouse</th>
                  <th className="text-left px-4 py-3">Assignee</th>
                  <th className="text-right px-4 py-3">Quantity</th>
                  <th className="text-right px-4 py-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {moveOrders.map((mo) => (
                  <tr key={mo.id} className="hover:bg-slate-50">
                    <td className="px-4 py-3 text-slate-600">{mo.date}</td>
                    <td className="px-4 py-3 font-semibold text-blue-600">{mo.moveOrderNumber}</td>
                    <td className="px-4 py-3 text-slate-800">{mo.warehouseName}</td>
                    <td className="px-4 py-3 text-slate-600">{mo.assignee}</td>
                    <td className="px-4 py-3 text-right font-semibold">{mo.quantity}</td>
                    <td className="px-4 py-3 text-right">
                      <StatusBadge status={mo.status} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Zoho Empty/Hero View matching Screenshot 3 */}
        <div className="bg-white border border-slate-200 rounded-xl p-16 text-center space-y-3 shadow-2xs">
          <h2 className="text-xl font-semibold text-slate-900">Organize Your Inventory Efficiently</h2>
          <p className="text-xs text-slate-500">
            Create move orders to relocate item within the same warehouse.
          </p>
          <div className="pt-2">
            <Link
              href="/inventory/move-orders/new"
              className="inline-flex items-center justify-center px-6 py-2.5 rounded bg-[#18b277] hover:bg-[#139b66] text-white text-xs font-bold uppercase tracking-wide shadow-xs"
            >
              Create Move Order
            </Link>
          </div>
        </div>
      </div>
    </AppShell>
  );
}
