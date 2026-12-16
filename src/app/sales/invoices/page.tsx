'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { FileText, Plus, Send, Sparkles } from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';
import { PageHeader } from '@/components/ui/PageHeader';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { useAppStore } from '@/context/AppStoreContext';
import { formatDate, formatINR } from '@/lib/format';
import { ExtraWorkRequest } from '@/types';
import { InvoicePreviewModal } from '@/components/invoices/InvoicePreviewModal';
import { ExtraWorkInvoiceModal } from '@/components/extra-work/ExtraWorkInvoiceModal';

export default function InvoicesPage() {
  const {
    invoices,
    extraWorkRequests,
    currentUser,
    customerDemoScope,
    sendInvoiceToCustomer,
  } = useAppStore();

  const [filterBy, setFilterBy] = useState('All Invoices');
  const [previewId, setPreviewId] = useState<string | null>(null);
  const [invoiceGenReq, setInvoiceGenReq] = useState<ExtraWorkRequest | null>(null);

  const readyExtraWork = useMemo(
    () => extraWorkRequests.filter((r) => r.status === 'customer_approved'),
    [extraWorkRequests]
  );

  const filtered = useMemo(() => {
    return invoices.filter((inv) => {
      if (currentUser?.role === 'customer' && customerDemoScope === 'own' && currentUser.customerId) {
        if (inv.customerId !== currentUser.customerId) return false;
      }
      if (filterBy === 'Extra Work & New Delivery') {
        return inv.workCategory === 'Extra Work' || inv.workCategory === 'New Delivery';
      }
      if (filterBy === 'Sent' && inv.status !== 'Sent') return false;
      if (filterBy === 'Overdue' && inv.status !== 'Overdue') return false;
      if (filterBy === 'Paid' && inv.status !== 'Paid') return false;
      if (filterBy === 'Unpaid' && inv.balanceDue <= 0) return false;
      return true;
    });
  }, [currentUser, customerDemoScope, filterBy, invoices]);

  const previewInvoice = useMemo(
    () => invoices.find((i) => i.id === previewId) || null,
    [invoices, previewId]
  );

  return (
    <AppShell>
      <PageHeader
        title="Invoices"
        filterOptions={[
          'All Invoices',
          'Extra Work & New Delivery',
          'Unpaid',
          'Sent',
          'Overdue',
          'Paid',
        ]}
        selectedFilter={filterBy}
        onFilterChange={setFilterBy}
        extraButtons={
          currentUser?.role !== 'customer' ? (
            <Link
              href="/sales/invoices/new"
              className="inline-flex items-center gap-1.5 bg-[#18b277] hover:bg-[#139b66] text-white text-xs font-semibold px-3.5 py-2 rounded-md shadow-xs"
            >
              <Plus className="w-3.5 h-3.5 stroke-[2.5]" />
              <span>New</span>
            </Link>
          ) : undefined
        }
      />

      <div className="p-5 space-y-4">
        {/* Finance Notification Banner for Approved Extra Work */}
        {currentUser?.role === 'finance' && readyExtraWork.length > 0 && (
          <div className="bg-indigo-50 border border-indigo-200 rounded-xl p-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-start gap-3">
              <div className="w-9 h-9 rounded-lg bg-indigo-100 text-indigo-700 flex items-center justify-center shrink-0">
                <Sparkles className="w-5 h-5" />
              </div>
              <div>
                <p className="text-xs font-bold text-indigo-950">
                  {readyExtraWork.length} Customer-Approved Extra Work Request(s) Waiting for Invoice
                </p>
                <p className="text-xs text-indigo-800 mt-0.5">
                  Latest: <strong>{readyExtraWork[0].requestNumber}</strong> ({readyExtraWork[0].customerName}) —{' '}
                  {formatINR(readyExtraWork[0].totalAmount)}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setInvoiceGenReq(readyExtraWork[0])}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md bg-[#18b277] hover:bg-[#139b66] text-white text-xs font-semibold cursor-pointer"
            >
              <Send className="w-3.5 h-3.5" /> Generate &amp; Send Invoice Now
            </button>
          </div>
        )}

        <div className="bg-white border border-slate-200 rounded-xl overflow-x-auto shadow-2xs">
          <table className="w-full text-[13px]">
            <thead className="bg-[#f9fafb] border-b border-slate-200 text-[11px] font-semibold uppercase text-slate-500">
              <tr>
                <th className="text-left px-4 py-3">Date</th>
                <th className="text-left px-4 py-3">Invoice #</th>
                <th className="text-left px-4 py-3">Customer &amp; Project</th>
                <th className="text-left px-4 py-3">Category</th>
                <th className="text-left px-4 py-3">Status</th>
                <th className="text-left px-4 py-3">Due Date</th>
                <th className="text-right px-4 py-3">Amount</th>
                <th className="text-right px-4 py-3">Balance Due</th>
                <th className="text-right px-4 py-3">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((inv) => (
                <tr key={inv.id} className="hover:bg-slate-50">
                  <td className="px-4 py-3.5 text-slate-600 whitespace-nowrap">{formatDate(inv.date)}</td>
                  <td className="px-4 py-3.5">
                    <button
                      type="button"
                      onClick={() => setPreviewId(inv.id)}
                      className="font-semibold text-blue-600 hover:underline cursor-pointer inline-flex items-center gap-1"
                    >
                      <FileText className="w-3.5 h-3.5" /> {inv.invoiceNumber}
                    </button>
                  </td>
                  <td className="px-4 py-3.5">
                    <p className="font-medium text-slate-800">{inv.customerName}</p>
                    {inv.projectName && (
                      <p className="text-[11px] text-slate-500">{inv.projectName}</p>
                    )}
                  </td>
                  <td className="px-4 py-3.5">
                    <span
                      className={`px-2 py-0.5 rounded text-[11px] font-medium ${
                        inv.workCategory === 'Extra Work' || inv.workCategory === 'New Delivery'
                          ? 'bg-indigo-50 text-indigo-700 border border-indigo-200'
                          : 'bg-slate-100 text-slate-600'
                      }`}
                    >
                      {inv.workCategory || 'Standard'}
                    </span>
                    {inv.extraWorkNumber && (
                      <p className="text-[10px] text-indigo-600 mt-0.5">{inv.extraWorkNumber}</p>
                    )}
                  </td>
                  <td className="px-4 py-3.5">
                    <StatusBadge status={inv.status} />
                  </td>
                  <td className="px-4 py-3.5 text-slate-600 whitespace-nowrap">{formatDate(inv.dueDate)}</td>
                  <td className="px-4 py-3.5 text-right font-semibold text-slate-900">
                    {formatINR(inv.total)}
                  </td>
                  <td className="px-4 py-3.5 text-right font-semibold text-slate-900">
                    {formatINR(inv.balanceDue)}
                  </td>
                  <td className="px-4 py-3.5 text-right whitespace-nowrap">
                    <div className="inline-flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => setPreviewId(inv.id)}
                        className="px-2.5 py-1 rounded border border-slate-200 text-[11px] font-medium text-slate-700 hover:bg-slate-100 cursor-pointer"
                      >
                        View
                      </button>
                      {currentUser?.role === 'finance' && !inv.sentToCustomer && (
                        <button
                          type="button"
                          onClick={() => sendInvoiceToCustomer(inv.id)}
                          className="px-2.5 py-1 rounded bg-blue-600 text-white text-[11px] font-medium hover:bg-blue-700 cursor-pointer"
                        >
                          Send
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <ExtraWorkInvoiceModal
        request={invoiceGenReq}
        onClose={() => setInvoiceGenReq(null)}
        onInvoiceCreated={(id) => setPreviewId(id)}
      />

      <InvoicePreviewModal invoice={previewInvoice} onClose={() => setPreviewId(null)} />
    </AppShell>
  );
}
