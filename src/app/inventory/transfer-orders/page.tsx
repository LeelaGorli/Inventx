'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { MoreHorizontal, Plus } from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';
import { useAppStore } from '@/context/AppStoreContext';

export default function TransferOrdersPage() {
  const { transferOrders } = useAppStore();
  const [filter, setFilter] = useState('All Transfer Orders');

  const filtered = transferOrders.filter((t) => {
    if (filter === 'Transferred' && t.status !== 'Transferred') return false;
    if (filter === 'Draft' && t.status !== 'Draft') return false;
    return true;
  });

  return (
    <AppShell>
      {/* Top Bar matching Screenshot 1 */}
      <div className="bg-white border-b border-slate-200 px-5 py-3 flex flex-wrap items-center justify-between gap-3">
        <select
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          className="text-[17px] font-semibold text-slate-900 bg-transparent focus:outline-none cursor-pointer"
        >
          <option value="All Transfer Orders">All Transfer Orders</option>
          <option value="Transferred">Transferred</option>
          <option value="Draft">Draft</option>
        </select>
        <div className="flex items-center gap-2">
          <Link
            href="/inventory/transfer-orders/new"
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

      <div className="p-0 md:p-4">
        <div className="bg-white border border-slate-200 md:rounded-lg shadow-2xs overflow-x-auto">
          <table className="w-full text-[12.5px] min-w-[1160px]">
            <thead className="bg-[#f9fafb] border-b border-slate-200 text-[11px] font-semibold uppercase text-slate-500">
              <tr>
                <th className="py-3 pl-4 pr-2 w-10 text-left">
                  <input type="checkbox" className="rounded border-slate-300" />
                </th>
                <th className="py-3 px-3 text-left">Date</th>
                <th className="py-3 px-3 text-left">Transfer Order#</th>
                <th className="py-3 px-3 text-left">Reason</th>
                <th className="py-3 px-3 text-left">Status</th>
                <th className="py-3 px-3 text-right">Quantity</th>
                <th className="py-3 px-3 text-left">Source Warehouse</th>
                <th className="py-3 px-3 text-left">Destination Warehouse</th>
                <th className="py-3 px-3 text-left">Created By</th>
                <th className="py-3 px-3 text-left">Created Time</th>
                <th className="py-3 px-3 text-left">Last Modified By</th>
                <th className="py-3 px-4 text-left">Last Modified Time</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((t) => (
                <tr key={t.id} className="hover:bg-slate-50">
                  <td className="py-3.5 pl-4 pr-2">
                    <input type="checkbox" className="rounded border-slate-300" />
                  </td>
                  <td className="py-3.5 px-3 text-slate-700">{t.date}</td>
                  <td className="py-3.5 px-3 font-medium text-blue-600">{t.transferOrderNumber}</td>
                  <td className="py-3.5 px-3 text-slate-600">{t.reason}</td>
                  <td className="py-3.5 px-3">
                    <span className="text-[11px] font-medium text-emerald-600">{t.status}</span>
                  </td>
                  <td className="py-3.5 px-3 text-right font-medium text-slate-900">
                    {t.quantity.toLocaleString('en-IN')}
                  </td>
                  <td className="py-3.5 px-3 text-slate-700">{t.sourceWarehouse}</td>
                  <td className="py-3.5 px-3 text-slate-700">{t.destinationWarehouse}</td>
                  <td className="py-3.5 px-3 text-slate-700">{t.createdBy}</td>
                  <td className="py-3.5 px-3 text-slate-600 whitespace-nowrap">{t.createdTime}</td>
                  <td className="py-3.5 px-3 text-slate-700">{t.lastModifiedBy}</td>
                  <td className="py-3.5 px-4 text-slate-600 whitespace-nowrap">{t.lastModifiedTime}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </AppShell>
  );
}
