'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { MoreHorizontal, Plus } from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { useAppStore } from '@/context/AppStoreContext';
import { formatDate, formatINR } from '@/lib/format';

export default function QuotesPage() {
  const { quotes, convertQuoteToInvoice, currentUser } = useAppStore();
  const [filter, setFilter] = useState('All Quotes');

  const filtered = quotes.filter((q) => {
    if (filter === 'Accepted' && q.status !== 'Accepted') return false;
    if (filter === 'Draft' && q.status !== 'Draft') return false;
    return true;
  });

  return (
    <AppShell>
      {/* Top Bar matching Screenshot 9 */}
      <div className="bg-white border-b border-slate-200 px-5 py-3 flex items-center justify-between gap-3">
        <select
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          className="text-[17px] font-semibold text-slate-900 bg-transparent focus:outline-none cursor-pointer"
        >
          <option value="All Quotes">All Quotes</option>
          <option value="Accepted">Accepted</option>
          <option value="Draft">Draft</option>
        </select>

        <div className="flex items-center gap-2">
          {currentUser?.role !== 'customer' && (
            <Link
              href="/sales/quotes/new"
              className="inline-flex items-center gap-1.5 bg-[#18b277] hover:bg-[#139b66] text-white text-xs font-semibold px-3.5 py-1.5 rounded-md shadow-xs"
            >
              <Plus className="w-3.5 h-3.5 stroke-[2.5]" /> New
            </Link>
          )}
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
          <table className="w-full text-[12.5px] min-w-[820px]">
            <thead className="bg-[#f9fafb] border-b border-slate-200 text-[11px] font-semibold uppercase text-slate-500">
              <tr>
                <th className="py-3 pl-4 pr-2 w-10 text-left">
                  <input type="checkbox" className="rounded border-slate-300" />
                </th>
                <th className="py-3 px-3 text-left">Date</th>
                <th className="py-3 px-3 text-left">Quote Number</th>
                <th className="py-3 px-3 text-left">Reference Number</th>
                <th className="py-3 px-3 text-left">Customer Name</th>
                <th className="py-3 px-3 text-left">Status</th>
                <th className="py-3 px-3 text-right">Amount</th>
                <th className="py-3 px-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((q) => (
                <tr key={q.id} className="hover:bg-slate-50">
                  <td className="py-3.5 pl-4 pr-2">
                    <input type="checkbox" className="rounded border-slate-300" />
                  </td>
                  <td className="py-3.5 px-3 text-slate-600">{formatDate(q.date)}</td>
                  <td className="py-3.5 px-3 font-medium text-blue-600">{q.quoteNumber}</td>
                  <td className="py-3.5 px-3 text-slate-600">{q.reference}</td>
                  <td className="py-3.5 px-3 font-medium text-slate-800">{q.customerName}</td>
                  <td className="py-3.5 px-3">
                    <StatusBadge status={q.status} />
                  </td>
                  <td className="py-3.5 px-3 text-right font-semibold text-slate-900">
                    {formatINR(q.total)}
                  </td>
                  <td className="py-3.5 px-4 text-right">
                    {q.status !== 'Invoiced' && currentUser?.role === 'finance' && (
                      <button
                        type="button"
                        onClick={() => convertQuoteToInvoice(q.id)}
                        className="px-2.5 py-1 rounded bg-[#18b277] text-white text-[11px] font-semibold hover:bg-[#139b66] cursor-pointer"
                      >
                        Convert to Invoice
                      </button>
                    )}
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
