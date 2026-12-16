'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { MoreHorizontal, Plus } from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { MasterDetailShell } from '@/components/ui/MasterDetailShell';
import { useAppStore } from '@/context/AppStoreContext';

export default function MoveOrdersPage() {
  const { moveOrders } = useAppStore();
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const selected = useMemo(() => moveOrders.find((m) => m.id === selectedId) || null, [moveOrders, selectedId]);

  const listView = (
    <>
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
                  <tr
                    key={mo.id}
                    onClick={() => setSelectedId(mo.id)}
                    className="hover:bg-slate-50 cursor-pointer"
                  >
                    <td className="px-4 py-3 text-slate-600">{mo.date}</td>
                    <td className="px-4 py-3 font-semibold text-blue-600 hover:underline">{mo.moveOrderNumber}</td>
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
    </>
  );

  return (
    <AppShell>
      <MasterDetailShell
        listView={listView}
        selectedItem={selected}
        onSelectItem={(m) => setSelectedId(m.id)}
        onCloseDetail={() => setSelectedId(null)}
        items={moveOrders}
        getId={(m) => m.id}
        listTitle="All Move Orders"
        newHref="/inventory/move-orders/new"
        mapItem={(m) => ({
          id: m.id,
          title: m.moveOrderNumber,
          rightPrimary: `${m.quantity} Qty`,
          statusText: m.status.toUpperCase(),
          statusTone: m.status === 'Completed' ? 'emerald' : 'slate',
          rightSecondary: m.date,
          subtitle: `${m.warehouseName} · ${m.assignee}`,
        })}
        detailTitle={(m) => `Move Order · ${m.moveOrderNumber}`}
        detailBadge={(m) => <StatusBadge status={m.status} />}
        renderDetail={(m) => (
          <div className="max-w-3xl bg-white border border-slate-200 rounded-xl p-6 space-y-4 text-xs shadow-2xs">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              <div>
                <span className="text-slate-400 block">Warehouse</span>
                <strong className="text-slate-900">{m.warehouseName}</strong>
              </div>
              <div>
                <span className="text-slate-400 block">Assignee</span>
                <strong className="text-slate-900">{m.assignee}</strong>
              </div>
              <div>
                <span className="text-slate-400 block">Date</span>
                <strong className="text-slate-900">{m.date}</strong>
              </div>
              <div>
                <span className="text-slate-400 block">Quantity</span>
                <strong className="text-[#18b277]">{m.quantity}</strong>
              </div>
            </div>
            {m.notes && (
              <div className="pt-3 border-t border-slate-100">
                <span className="text-slate-400 block mb-1">Notes</span>
                <p className="text-slate-700">{m.notes}</p>
              </div>
            )}
          </div>
        )}
      />
    </AppShell>
  );
}
