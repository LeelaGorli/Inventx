'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { Mail, MapPin, MoreHorizontal, Phone, Plus, Search } from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';
import { MasterDetailShell } from '@/components/ui/MasterDetailShell';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { useAppStore } from '@/context/AppStoreContext';
import { formatDate, formatINR } from '@/lib/format';

export default function CustomersPage() {
  const { customers, projects, invoices } = useAppStore();
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('All Customers');
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const filtered = useMemo(
    () =>
      customers.filter((c) => {
        if (filter === 'Has Receivables' && c.receivables <= 0) return false;
        const q = search.trim().toLowerCase();
        if (!q) return true;
        return (
          c.displayName.toLowerCase().includes(q) ||
          c.email.toLowerCase().includes(q) ||
          c.city.toLowerCase().includes(q)
        );
      }),
    [customers, filter, search]
  );

  const selected = useMemo(
    () => customers.find((c) => c.id === selectedId) || null,
    [customers, selectedId]
  );

  const listView = (
    <>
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

      <div className="p-3 md:p-4">
        {/* Mobile Card List */}
        <div className="md:hidden space-y-2.5">
          {filtered.map((cust) => (
            <div
              key={cust.id}
              onClick={() => setSelectedId(cust.id)}
              className="bg-white border border-slate-200 rounded-xl p-4 shadow-2xs space-y-1.5 cursor-pointer active:bg-slate-50"
            >
              <div className="flex items-start justify-between gap-2">
                <p className="text-xs font-bold text-blue-600">{cust.displayName}</p>
                <span className="text-xs font-bold text-slate-900 shrink-0">
                  {formatINR(cust.receivables)}
                </span>
              </div>
              <p className="text-[11px] text-slate-500 truncate">{cust.email}</p>
              <p className="text-[11px] text-slate-400">
                {cust.phone} · {cust.city}
              </p>
            </div>
          ))}
        </div>

        {/* Desktop Table */}
        <div className="hidden md:block bg-white border border-slate-200 rounded-lg shadow-2xs overflow-x-auto">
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
                <tr
                  key={cust.id}
                  onClick={() => setSelectedId(cust.id)}
                  className="hover:bg-slate-50 cursor-pointer"
                >
                  <td className="py-3.5 pl-4 pr-2" onClick={(e) => e.stopPropagation()}>
                    <input type="checkbox" className="rounded border-slate-300" />
                  </td>
                  <td className="py-3.5 px-3 font-medium text-blue-600 hover:underline">
                    {cust.displayName}
                  </td>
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
    </>
  );

  return (
    <AppShell>
      <MasterDetailShell
        listView={listView}
        selectedItem={selected}
        onSelectItem={(c) => setSelectedId(c.id)}
        onCloseDetail={() => setSelectedId(null)}
        items={filtered}
        getId={(c) => c.id}
        listTitle="All Customers"
        filterOptions={['All Customers', 'Has Receivables']}
        selectedFilter={filter}
        onFilterChange={setFilter}
        searchValue={search}
        onSearchChange={setSearch}
        searchPlaceholder="Search customers..."
        newHref="/sales/customers/new"
        mapItem={(c) => ({
          id: c.id,
          title: c.displayName,
          rightPrimary: formatINR(c.receivables),
          statusText: c.status.toUpperCase(),
          statusTone: c.status === 'Active' ? 'emerald' : 'slate',
          rightSecondary: c.city,
          subtitle: c.email,
        })}
        detailTitle={(c) => c.displayName}
        detailBadge={(c) => <StatusBadge status={c.status} />}
        detailActions={() => (
          <Link
            href="/sales/invoices/new"
            className="px-3 py-1.5 rounded bg-[#18b277] text-white font-semibold hover:bg-[#139b66]"
          >
            + New Invoice
          </Link>
        )}
        renderDetail={(c) => {
          const custProjects = projects.filter((p) => p.customerId === c.id);
          const custInvoices = invoices.filter((i) => i.customerId === c.id);
          return (
            <div className="max-w-4xl space-y-5 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-2xs">
                  <p className="text-slate-500">Outstanding Receivables</p>
                  <p className="text-lg font-bold text-slate-900 mt-1">{formatINR(c.receivables)}</p>
                </div>
                <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-2xs">
                  <p className="text-slate-500">Unused Credits</p>
                  <p className="text-lg font-bold text-[#18b277] mt-1">{formatINR(c.unusedCredits)}</p>
                </div>
                <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-2xs">
                  <p className="text-slate-500">Payment Terms</p>
                  <p className="text-lg font-bold text-slate-900 mt-1">{c.paymentTerms}</p>
                </div>
              </div>

              <div className="bg-white border border-slate-200 rounded-xl p-5 grid grid-cols-1 md:grid-cols-2 gap-4 shadow-2xs">
                <div className="space-y-2">
                  <h4 className="font-bold uppercase text-[11px] text-slate-400">Contact &amp; Tax Details</h4>
                  <p className="text-slate-700">
                    <Mail className="w-3.5 h-3.5 inline mr-1.5 text-slate-400" />
                    {c.email}
                  </p>
                  <p className="text-slate-700">
                    <Phone className="w-3.5 h-3.5 inline mr-1.5 text-slate-400" />
                    {c.phone}
                  </p>
                  <p className="text-slate-700">
                    GSTIN: <strong className="font-mono">{c.gstin}</strong> · PAN:{' '}
                    <strong className="font-mono">{c.pan}</strong>
                  </p>
                </div>
                <div className="space-y-2">
                  <h4 className="font-bold uppercase text-[11px] text-slate-400">Billing Address</h4>
                  <p className="text-slate-700">
                    <MapPin className="w-3.5 h-3.5 inline mr-1.5 text-slate-400" />
                    {c.billingAddress}, {c.city}, {c.state}
                  </p>
                </div>
              </div>

              <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-2xs">
                <div className="px-4 py-3 border-b border-slate-200 font-bold uppercase text-[11px] text-slate-500">
                  Projects ({custProjects.length}) &amp; Invoices ({custInvoices.length})
                </div>
                <div className="divide-y divide-slate-100">
                  {custInvoices.map((inv) => (
                    <div key={inv.id} className="px-4 py-3 flex items-center justify-between">
                      <div>
                        <p className="font-semibold text-blue-600">{inv.invoiceNumber}</p>
                        <p className="text-[11px] text-slate-500">{formatDate(inv.date)}</p>
                      </div>
                      <div className="flex items-center gap-3">
                        <StatusBadge status={inv.status} />
                        <strong className="text-slate-900">{formatINR(inv.total)}</strong>
                      </div>
                    </div>
                  ))}
                  {custInvoices.length === 0 && (
                    <p className="px-4 py-6 text-center text-slate-400">No invoices yet for this customer.</p>
                  )}
                </div>
              </div>
            </div>
          );
        }}
      />
    </AppShell>
  );
}
