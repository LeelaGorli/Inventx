'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { MoreHorizontal, Plus } from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';
import { useAppStore } from '@/context/AppStoreContext';
import { formatDate, formatINR } from '@/lib/format';

export default function SalesOrdersPage() {
  const { salesOrders } = useAppStore();
  const [filter, setFilter] = useState('All Sales Orders');

  const filtered = salesOrders.filter((so) => {
    if (filter === 'Pending Approval' && so.status !== 'PENDING APPROVAL') return false;
    if (filter === 'Approved' && so.status !== 'APPROVED') return false;
    if (filter === 'Draft' && so.status !== 'DRAFT') return false;
    return true;
  });

  return (
    <AppShell>
      {/* Top Bar matching Screenshot 11 */}
      <div className="bg-white border-b border-slate-200 px-5 py-3 flex items-center justify-between gap-3">
        <select
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          className="text-[17px] font-semibold text-slate-900 bg-transparent focus:outline-none cursor-pointer"
        >
          <option value="All Sales Orders">All Sales Orders</option>
          <option value="Pending Approval">Pending Approval</option>
          <option value="Approved">Approved</option>
          <option value="Draft">Draft</option>
        </select>

        <div className="flex items-center gap-2">
          <Link
            href="/sales/sales-orders/new"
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
          <table className="w-full text-[12.5px] min-w-[1060px]">
            <thead className="bg-[#f9fafb] border-b border-slate-200 text-[11px] font-semibold uppercase text-slate-500">
              <tr>
                <th className="py-3 pl-4 pr-2 w-10 text-left">
                  <input type="checkbox" className="rounded border-slate-300" />
                </th>
                <th className="py-3 px-3 text-left">Date</th>
                <th className="py-3 px-3 text-left">Sales Order#</th>
                <th className="py-3 px-3 text-left">Reference#</th>
                <th className="py-3 px-3 text-left">Customer Name</th>
                <th className="py-3 px-3 text-left">Order Status</th>
                <th className="py-3 px-2 text-center">Invoiced</th>
                <th className="py-3 px-2 text-center">Payment</th>
                <th className="py-3 px-2 text-center">Packed</th>
                <th className="py-3 px-2 text-center">Shipped</th>
                <th className="py-3 px-4 text-right">Amount</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((so) => {
                const statusColor =
                  so.status === 'PENDING APPROVAL'
                    ? 'text-orange-600'
                    : so.status === 'APPROVED' || so.status === 'Confirmed'
                    ? 'text-sky-600'
                    : 'text-slate-500';
                return (
                  <tr key={so.id} className="hover:bg-slate-50">
                    <td className="py-3.5 pl-4 pr-2">
                      <input type="checkbox" className="rounded border-slate-300" />
                    </td>
                    <td className="py-3.5 px-3 text-slate-600 whitespace-nowrap">{formatDate(so.date)}</td>
                    <td className="py-3.5 px-3 font-medium text-blue-600">{so.orderNumber}</td>
                    <td className="py-3.5 px-3 text-slate-600 font-mono text-xs">
                      {so.referenceNumber || ''}
                    </td>
                    <td className="py-3.5 px-3 font-medium text-slate-800 max-w-[230px]">
                      {so.customerName}
                    </td>
                    <td className={`py-3.5 px-3 text-[11px] font-semibold ${statusColor}`}>
                      {so.status}
                    </td>
                    <td className="py-3.5 px-2 text-center">
                      <span className="w-2 h-2 rounded-full bg-slate-200 inline-block" />
                    </td>
                    <td className="py-3.5 px-2 text-center">
                      <span className="w-2 h-2 rounded-full bg-slate-200 inline-block" />
                    </td>
                    <td className="py-3.5 px-2 text-center">
                      <span className="w-2 h-2 rounded-full bg-slate-200 inline-block" />
                    </td>
                    <td className="py-3.5 px-2 text-center">
                      <span className="w-2 h-2 rounded-full bg-slate-200 inline-block" />
                    </td>
                    <td className="py-3.5 px-4 text-right font-semibold text-slate-900">
                      {formatINR(so.total)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </AppShell>
  );
}
