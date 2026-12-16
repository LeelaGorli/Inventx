'use client';

import React from 'react';
import Link from 'next/link';
import { MoreHorizontal, Play, Plus, RefreshCw } from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { formatINR } from '@/lib/format';

export default function RecurringInvoicesPage() {
  const profiles = [
    {
      id: 'ri-1',
      profileName: 'AMC — Annual SCADA & Calibration Retainer',
      customerName: 'HONOUR SYNTHESIS PRIVATE LIMITED',
      frequency: 'Quarterly',
      nextDate: '01 Jan 2027',
      status: 'Active',
      amount: 42480,
    },
    {
      id: 'ri-2',
      profileName: 'Monthly UMS Historian Cloud & Support',
      customerName: 'APITORIA PHARMA PRIVATE LIMITED',
      frequency: 'Monthly',
      nextDate: '01 Jan 2027',
      status: 'Active',
      amount: 29500,
    },
  ];

  return (
    <AppShell>
      <div className="bg-white border-b border-slate-200 px-5 py-3 flex items-center justify-between gap-3">
        <h1 className="text-[17px] font-semibold text-slate-900">All Recurring Invoices</h1>
        <div className="flex items-center gap-2">
          <Link
            href="/sales/recurring-invoices/new"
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
        {/* Hero Card matching Screenshot 15 */}
        <div className="bg-white border border-slate-200 rounded-xl p-10 text-center space-y-4 shadow-2xs">
          <div className="w-64 h-28 mx-auto rounded-xl border border-slate-200 bg-slate-50 flex items-center justify-center gap-3 px-4">
            <div className="w-9 h-9 rounded-full bg-[#18b277] text-white flex items-center justify-center shrink-0">
              <Play className="w-4 h-4 fill-current ml-0.5" />
            </div>
            <div className="text-left">
              <p className="text-xs font-bold text-slate-800">Zoho Books</p>
              <p className="text-[11px] text-slate-500">How to autocharge your customer</p>
            </div>
          </div>

          <h2 className="text-xl font-semibold text-slate-900">Create. Set. Repeat.</h2>
          <p className="text-xs text-slate-500 max-w-md mx-auto">
            Set up a profile to periodically create and send invoices to your customers.
          </p>
          <div className="pt-1">
            <Link
              href="/sales/recurring-invoices/new"
              className="inline-flex items-center justify-center px-6 py-2.5 rounded bg-[#18b277] hover:bg-[#139b66] text-white text-xs font-bold uppercase tracking-wide shadow-xs"
            >
              Create New Recurring Invoice
            </Link>
          </div>
          <p className="text-xs text-blue-600 font-medium">Import Recurring Invoices</p>
        </div>

        {/* Life cycle */}
        <div className="bg-white border border-slate-200 rounded-xl p-6 text-center space-y-4 shadow-2xs">
          <h3 className="text-sm font-semibold text-slate-700">Life cycle of a Recurring Invoice</h3>
          <div className="flex flex-wrap items-center justify-center gap-4 text-xs">
            <div className="px-4 py-2 rounded-md border border-blue-200 bg-blue-50 text-blue-800 font-semibold inline-flex items-center gap-1.5">
              <RefreshCw className="w-3.5 h-3.5" /> RECURRING PROFILE
            </div>
            <span className="text-slate-400">&rarr;</span>
            <div className="px-4 py-2 rounded-md border border-slate-200 bg-slate-50 text-slate-800 font-medium">
              Auto-Generate GST Invoice
            </div>
            <span className="text-slate-400">&rarr;</span>
            <div className="px-4 py-2 rounded-md border border-emerald-200 bg-emerald-50 text-emerald-800 font-semibold">
              Send &amp; Autocharge Customer
            </div>
          </div>
        </div>

        {/* Active Profiles Table */}
        <div className="bg-white border border-slate-200 rounded-xl overflow-x-auto shadow-2xs">
          <table className="w-full text-[13px]">
            <thead className="bg-[#f9fafb] border-b border-slate-200 text-[11px] font-semibold uppercase text-slate-500">
              <tr>
                <th className="text-left px-4 py-3">Customer Name</th>
                <th className="text-left px-4 py-3">Profile Name</th>
                <th className="text-left px-4 py-3">Frequency</th>
                <th className="text-left px-4 py-3">Next Invoice Date</th>
                <th className="text-left px-4 py-3">Status</th>
                <th className="text-right px-4 py-3">Amount</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {profiles.map((p) => (
                <tr key={p.id} className="hover:bg-slate-50">
                  <td className="px-4 py-3 font-medium text-slate-800">{p.customerName}</td>
                  <td className="px-4 py-3 font-semibold text-blue-600">{p.profileName}</td>
                  <td className="px-4 py-3 text-slate-600">{p.frequency}</td>
                  <td className="px-4 py-3 text-slate-600">{p.nextDate}</td>
                  <td className="px-4 py-3">
                    <StatusBadge status={p.status} />
                  </td>
                  <td className="px-4 py-3 text-right font-semibold">{formatINR(p.amount)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </AppShell>
  );
}
