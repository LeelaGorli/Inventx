'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { CreditCard, FileText, Plus, Printer, Send, Sparkles } from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';
import { PageHeader } from '@/components/ui/PageHeader';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { MasterDetailShell, ZohoDocumentSheet } from '@/components/ui/MasterDetailShell';
import { useAppStore } from '@/context/AppStoreContext';
import { formatDate, formatINR } from '@/lib/format';
import { ExtraWorkRequest, PaymentReceived } from '@/types';
import { ExtraWorkInvoiceModal } from '@/components/extra-work/ExtraWorkInvoiceModal';

export default function InvoicesPage() {
  const {
    invoices,
    customers,
    extraWorkRequests,
    currentUser,
    customerDemoScope,
    sendInvoiceToCustomer,
    recordInvoicePayment,
  } = useAppStore();

  const [filterBy, setFilterBy] = useState('All Invoices');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [invoiceGenReq, setInvoiceGenReq] = useState<ExtraWorkRequest | null>(null);
  const [showPayBox, setShowPayBox] = useState(false);
  const [payAmount, setPayAmount] = useState('');
  const [payMode, setPayMode] = useState<PaymentReceived['mode']>('NEFT');
  const [payRef, setPayRef] = useState('');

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

  const selectedInvoice = useMemo(
    () => invoices.find((i) => i.id === selectedId) || null,
    [invoices, selectedId]
  );

  const listView = (
    <>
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

        {/* Mobile Card List */}
        <div className="md:hidden space-y-2.5">
          {filtered.map((inv) => (
            <div
              key={inv.id}
              onClick={() => {
                setSelectedId(inv.id);
                setShowPayBox(false);
              }}
              className="bg-white border border-slate-200 rounded-xl p-4 shadow-2xs space-y-2 cursor-pointer active:bg-slate-50"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="text-xs font-bold text-blue-600">{inv.invoiceNumber}</p>
                  <p className="text-xs font-semibold text-slate-800 truncate mt-0.5">{inv.customerName}</p>
                </div>
                <StatusBadge status={inv.status} />
              </div>
              <div className="flex items-center justify-between text-xs pt-1 border-t border-slate-100">
                <span className="text-slate-500">{formatDate(inv.date)}</span>
                <div className="text-right">
                  <span className="font-bold text-slate-900">{formatINR(inv.total)}</span>
                  {inv.balanceDue > 0 && (
                    <span className="block text-[11px] text-rose-600">Due: {formatINR(inv.balanceDue)}</span>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Desktop Table */}
        <div className="hidden md:block bg-white border border-slate-200 rounded-xl overflow-x-auto shadow-2xs">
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
                <tr
                  key={inv.id}
                  onClick={() => {
                    setSelectedId(inv.id);
                    setShowPayBox(false);
                  }}
                  className="hover:bg-slate-50 cursor-pointer"
                >
                  <td className="px-4 py-3.5 text-slate-600 whitespace-nowrap">{formatDate(inv.date)}</td>
                  <td className="px-4 py-3.5">
                    <span className="font-semibold text-blue-600 hover:underline inline-flex items-center gap-1">
                      <FileText className="w-3.5 h-3.5" /> {inv.invoiceNumber}
                    </span>
                  </td>
                  <td className="px-4 py-3.5">
                    <p className="font-medium text-slate-800">{inv.customerName}</p>
                    {inv.projectName && <p className="text-[11px] text-slate-500">{inv.projectName}</p>}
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
                  <td
                    className="px-4 py-3.5 text-right whitespace-nowrap"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <div className="inline-flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => setSelectedId(inv.id)}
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
    </>
  );

  return (
    <AppShell>
      <MasterDetailShell
        listView={listView}
        selectedItem={selectedInvoice}
        onSelectItem={(inv) => {
          setSelectedId(inv.id);
          setShowPayBox(false);
        }}
        onCloseDetail={() => {
          setSelectedId(null);
          setShowPayBox(false);
        }}
        items={filtered}
        getId={(inv) => inv.id}
        listTitle="All Invoices"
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
        newHref={currentUser?.role !== 'customer' ? '/sales/invoices/new' : undefined}
        supportsPdfToggle
        defaultPdfView
        mapItem={(inv) => ({
          id: inv.id,
          title: inv.invoiceNumber,
          rightPrimary: formatINR(inv.total),
          statusText: inv.status.toUpperCase(),
          statusTone:
            inv.status === 'Paid'
              ? 'emerald'
              : inv.status === 'Overdue'
              ? 'rose'
              : inv.status === 'Sent' || inv.status === 'Viewed'
              ? 'sky'
              : 'amber',
          rightSecondary: formatDate(inv.date),
          subtitle: inv.customerName,
        })}
        detailTitle={(inv) => inv.invoiceNumber}
        detailBadge={(inv) => <StatusBadge status={inv.status} />}
        detailActions={(inv) => (
          <>
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 font-medium cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5" /> PDF/Print
            </button>
            {currentUser?.role === 'finance' && !inv.sentToCustomer && (
              <button
                type="button"
                onClick={() => sendInvoiceToCustomer(inv.id)}
                className="inline-flex items-center gap-1 px-3 py-1 rounded bg-blue-600 text-white font-semibold hover:bg-blue-700 cursor-pointer"
              >
                <Send className="w-3.5 h-3.5" /> Send to Customer
              </button>
            )}
            {inv.balanceDue > 0 && currentUser?.role !== 'field_engineer' && (
              <button
                type="button"
                onClick={() => {
                  setPayAmount(String(inv.balanceDue));
                  setShowPayBox((s) => !s);
                }}
                className="inline-flex items-center gap-1 px-3 py-1 rounded bg-[#18b277] text-white font-semibold hover:bg-[#139b66] cursor-pointer"
              >
                <CreditCard className="w-3.5 h-3.5" /> Record Payment
              </button>
            )}
          </>
        )}
        renderDetail={(inv, isPdf) => {
          const customer = customers.find((c) => c.id === inv.customerId);
          return (
            <div className="space-y-4">
              {showPayBox && (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    const amt = Number(payAmount) || inv.balanceDue;
                    recordInvoicePayment(inv.id, amt, payMode, payRef);
                    setShowPayBox(false);
                  }}
                  className="max-w-4xl mx-auto p-4 bg-emerald-50 border border-emerald-200 rounded-lg flex flex-wrap items-end gap-3 text-xs"
                >
                  <div>
                    <label className="block font-semibold text-emerald-900 mb-1">Amount Received (₹)</label>
                    <input
                      type="number"
                      step="any"
                      max={inv.balanceDue}
                      required
                      value={payAmount}
                      onChange={(e) => setPayAmount(e.target.value)}
                      className="h-8 px-2.5 bg-white border border-emerald-300 rounded w-36"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold text-emerald-900 mb-1">Mode</label>
                    <select
                      value={payMode}
                      onChange={(e) => setPayMode(e.target.value as PaymentReceived['mode'])}
                      className="h-8 px-2 bg-white border border-emerald-300 rounded"
                    >
                      <option value="NEFT">NEFT</option>
                      <option value="RTGS">RTGS</option>
                      <option value="UPI">UPI</option>
                      <option value="Bank Transfer">Bank Transfer</option>
                      <option value="Cheque">Cheque</option>
                    </select>
                  </div>
                  <div className="flex-1 min-w-[140px]">
                    <label className="block font-semibold text-emerald-900 mb-1">UTR / Reference</label>
                    <input
                      type="text"
                      value={payRef}
                      onChange={(e) => setPayRef(e.target.value)}
                      placeholder="HDFCN26349911"
                      className="w-full h-8 px-2.5 bg-white border border-emerald-300 rounded"
                    />
                  </div>
                  <button
                    type="submit"
                    className="h-8 px-4 rounded bg-[#18b277] text-white font-semibold hover:bg-[#139b66] cursor-pointer"
                  >
                    Apply Payment
                  </button>
                </form>
              )}

              {isPdf ? (
                <ZohoDocumentSheet
                  ribbonLabel={inv.status}
                  ribbonTone={
                    inv.status === 'Paid' ? 'emerald' : inv.status === 'Overdue' ? 'rose' : 'sky'
                  }
                  documentTitle="TAX INVOICE"
                  documentNumber={`# ${inv.invoiceNumber}`}
                  metaRows={[
                    { label: 'Invoice Date', value: formatDate(inv.date) },
                    { label: 'Due Date', value: formatDate(inv.dueDate) },
                    { label: 'Terms', value: inv.paymentTerms },
                    ...(inv.projectName ? [{ label: 'Project', value: inv.projectName }] : []),
                    ...(inv.extraWorkNumber ? [{ label: 'Extra Work Ref', value: inv.extraWorkNumber }] : []),
                  ]}
                  leftBlockTitle="Bill To"
                  leftBlockLines={[
                    <strong key="n" className="text-slate-900">{inv.customerName}</strong>,
                    ...(customer
                      ? [
                          customer.billingAddress,
                          `${customer.city}, ${customer.state}`,
                          `GSTIN: ${customer.gstin}`,
                        ]
                      : []),
                  ]}
                >
                  <div className="border border-slate-200 rounded overflow-hidden">
                    <table className="w-full text-xs">
                      <thead className="bg-[#1e233a] text-white text-[11px]">
                        <tr>
                          <th className="text-left px-3 py-2">#</th>
                          <th className="text-left px-3 py-2">Item &amp; Description</th>
                          <th className="text-left px-3 py-2">HSN/SAC</th>
                          <th className="text-right px-3 py-2">Qty</th>
                          <th className="text-right px-3 py-2">Rate</th>
                          <th className="text-right px-3 py-2">GST</th>
                          <th className="text-right px-3 py-2">Amount</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {inv.items.map((item, idx) => (
                          <tr key={item.id}>
                            <td className="px-3 py-2.5 text-slate-500">{idx + 1}</td>
                            <td className="px-3 py-2.5">
                              <p className="font-semibold text-slate-800">{item.name}</p>
                              <p className="text-[11px] text-slate-500">{item.description}</p>
                            </td>
                            <td className="px-3 py-2.5 font-mono text-slate-600">{item.hsnSac}</td>
                            <td className="px-3 py-2.5 text-right">
                              {item.quantity} {item.unit}
                            </td>
                            <td className="px-3 py-2.5 text-right">{formatINR(item.rate)}</td>
                            <td className="px-3 py-2.5 text-right">{item.gstPercent}%</td>
                            <td className="px-3 py-2.5 text-right font-semibold">{formatINR(item.amount)}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  <div className="flex flex-col sm:flex-row justify-between gap-6 mt-5 text-xs">
                    <div className="text-slate-600 max-w-sm">
                      <p className="font-semibold text-slate-800 mb-1">Notes</p>
                      <p>{inv.notes || 'Thank you for your business.'}</p>
                    </div>
                    <div className="w-64 space-y-1.5">
                      <div className="flex justify-between text-slate-600">
                        <span>Sub Total</span>
                        <span>{formatINR(inv.subtotal)}</span>
                      </div>
                      <div className="flex justify-between text-slate-600">
                        <span>CGST (9%)</span>
                        <span>{formatINR(inv.cgst)}</span>
                      </div>
                      <div className="flex justify-between text-slate-600">
                        <span>SGST (9%)</span>
                        <span>{formatINR(inv.sgst)}</span>
                      </div>
                      <div className="flex justify-between text-sm font-bold text-slate-900 pt-2 border-t border-slate-200">
                        <span>Total</span>
                        <span>{formatINR(inv.total)}</span>
                      </div>
                      <div className="flex justify-between text-xs font-bold text-rose-600 bg-rose-50 px-2 py-1.5 rounded">
                        <span>Balance Due</span>
                        <span>{formatINR(inv.balanceDue)}</span>
                      </div>
                    </div>
                  </div>
                </ZohoDocumentSheet>
              ) : (
                <div className="max-w-4xl mx-auto bg-white border border-slate-200 rounded-xl p-6 space-y-4 text-xs shadow-2xs">
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                    <div>
                      <span className="text-slate-400 block">Customer</span>
                      <strong className="text-slate-900">{inv.customerName}</strong>
                    </div>
                    <div>
                      <span className="text-slate-400 block">Total</span>
                      <strong className="text-slate-900">{formatINR(inv.total)}</strong>
                    </div>
                    <div>
                      <span className="text-slate-400 block">Balance Due</span>
                      <strong className="text-rose-600">{formatINR(inv.balanceDue)}</strong>
                    </div>
                    <div>
                      <span className="text-slate-400 block">Due Date</span>
                      <strong className="text-slate-900">{formatDate(inv.dueDate)}</strong>
                    </div>
                  </div>
                </div>
              )}
            </div>
          );
        }}
      />

      <ExtraWorkInvoiceModal
        request={invoiceGenReq}
        onClose={() => setInvoiceGenReq(null)}
        onInvoiceCreated={(id) => setSelectedId(id)}
      />
    </AppShell>
  );
}
