'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { MoreHorizontal, Plus, Search } from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';
import { useAppStore } from '@/context/AppStoreContext';
import { formatINR } from '@/lib/format';

export default function CustomersPage() {
  const { customers } = useAppStore();
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('All Customers');

  const filtered = customers.filter((c) => {
    if (filter === 'Has Receivables' && c.receivables <= 0) return false;
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      c.displayName.toLowerCase().includes(q) ||
      c.email.toLowerCase().includes(q) ||
      c.city.toLowerCase().includes(q)
    );
  });

  return (
    <AppShell>
      {/* Top Bar matching Screenshot 7 */}
      <div className="bg-white border-b border-slate-200 px-5 py-3 flex flex-wrap items-center justify-between gap-3">
        <select
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          className="text-[17px] font-semibold text-slate-900 bg-transparent focus:outline-none cursor-pointer"
        >
          <option value="All Customers">All Customers</option>
          <option value="Has Receivables">With Outstanding Receivables</option>
        </select>

        <div className="flex items-center gap-2">
          <div className="relative hidden sm:block">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search in Customers..."
              className="h-8 pl-8 pr-3 text-xs border border-slate-200 rounded-md w-44"
            />
          </div>
          <Link
            href="/sales/customers/new"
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
          <table className="w-full text-[12.5px] min-w-[980px]">
            <thead className="bg-[#f9fafb] border-b border-slate-200 text-[11px] font-semibold uppercase text-slate-500">
              <tr>
                <th className="py-3 pl-4 pr-2 w-10 text-left">
                  <input type="checkbox" className="rounded border-slate-300" />
                </th>
                <th className="py-3 px-3 text-left">Name</th>
                <th className="py-3 px-3 text-left">Company Name</th>
                <th className="py-3 px-3 text-left">Email</th>
                <th className="py-3 px-3 text-left">Work Phone</th>
                <th className="py-3 px-3 text-left">GST Treatment</th>
                <th className="py-3 px-4 text-right">Receivables (BCY)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((cust) => (
                <tr key={cust.id} className="hover:bg-slate-50">
                  <td className="py-3.5 pl-4 pr-2">
                    <input type="checkbox" className="rounded border-slate-300" />
                  </td>
                  <td className="py-3.5 px-3 font-medium text-blue-600">{cust.displayName}</td>
                  <td className="py-3.5 px-3 text-slate-700">{cust.name}</td>
                  <td className="py-3.5 px-3 text-slate-600">{cust.email}</td>
                  <td className="py-3.5 px-3 text-slate-600">{cust.phone}</td>
                  <td className="py-3.5 px-3 text-slate-700">Registered Business - Regular</td>
                  <td className="py-3.5 px-4 text-right font-medium text-slate-900">
                    {formatINR(cust.receivables)}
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
