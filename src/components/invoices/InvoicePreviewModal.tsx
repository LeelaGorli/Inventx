'use client';

import React, { useState } from 'react';
import { CheckCircle2, CreditCard, Printer, Send, X } from 'lucide-react';
import { useAppStore } from '@/context/AppStoreContext';
import { Invoice, PaymentReceived } from '@/types';
import { formatDate, formatINR } from '@/lib/format';
import { StatusBadge } from '@/components/ui/StatusBadge';

export function InvoicePreviewModal({
  invoice,
  onClose,
}: {
  invoice: Invoice | null;
  onClose: () => void;
}) {
  const { customers, currentUser, sendInvoiceToCustomer, recordInvoicePayment } = useAppStore();
  const [showPayBox, setShowPayBox] = useState(false);
  const [payAmount, setPayAmount] = useState('');
  const [payMode, setPayMode] = useState<PaymentReceived['mode']>('NEFT');
  const [payRef, setPayRef] = useState('');

  if (!invoice) return null;
  const customer = customers.find((c) => c.id === invoice.customerId);

  const handlePay = (e: React.FormEvent) => {
    e.preventDefault();
    const amt = Number(payAmount) || invoice.balanceDue;
    recordInvoicePayment(invoice.id, amt, payMode, payRef);
    setShowPayBox(false);
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-[1px] flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white rounded-xl max-w-3xl w-full shadow-2xl border border-slate-200 overflow-hidden my-6">
        {/* Toolbar */}
        <div className="px-5 py-3 bg-[#f7f8fa] border-b border-slate-200 flex flex-wrap items-center justify-between gap-2 no-print">
          <div className="flex items-center gap-2.5">
            <span className="text-sm font-bold text-slate-800">{invoice.invoiceNumber}</span>
            <StatusBadge status={invoice.status} />
            {invoice.extraWorkNumber && (
              <span className="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-indigo-50 text-indigo-700 border border-indigo-200">
                {invoice.workCategory} · {invoice.extraWorkNumber}
              </span>
            )}
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-md border border-slate-200 bg-white text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5" /> Print / PDF
            </button>
            {currentUser?.role === 'finance' && !invoice.sentToCustomer && (
              <button
                type="button"
                onClick={() => sendInvoiceToCustomer(invoice.id)}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-md bg-blue-600 text-white text-xs font-semibold hover:bg-blue-700 cursor-pointer"
              >
                <Send className="w-3.5 h-3.5" /> Send to Customer
              </button>
            )}
            {invoice.balanceDue > 0 && (
              <button
                type="button"
                onClick={() => {
                  setPayAmount(String(invoice.balanceDue));
                  setShowPayBox((s) => !s);
                }}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-md bg-[#18b277] text-white text-xs font-semibold hover:bg-[#139b66] cursor-pointer"
              >
                <CreditCard className="w-3.5 h-3.5" /> Record Payment
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-md text-slate-400 hover:text-slate-700 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Inline Payment Form */}
        {showPayBox && (
          <form
            onSubmit={handlePay}
            className="px-6 py-3 bg-emerald-50 border-b border-emerald-200 flex flex-wrap items-end gap-3 text-xs no-print"
          >
            <div>
              <label className="block font-semibold text-emerald-900 mb-1">Amount Received (₹)</label>
              <input
                type="number"
                step="any"
                max={invoice.balanceDue}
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

        {/* Tax Invoice Paper */}
        <div className="p-8 space-y-6 max-h-[76vh] overflow-y-auto bg-white">
          <div className="flex flex-wrap justify-between gap-4 border-b border-slate-200 pb-5">
            <div>
              <h2 className="text-base font-bold text-slate-900">NEXSYS PROCESS SYSTEMS PRIVATE LIMITED</h2>
              <p className="text-xs text-slate-600 mt-1">
                Plot 14, Technocrat Industrial Estate, Balanagar, Hyderabad, Telangana 500037
              </p>
              <p className="text-xs text-slate-600">GSTIN: 36AABCN8841L1Z4 · Email: finance@nexsys.in</p>
            </div>
            <div className="text-right">
              <h1 className="text-2xl font-bold tracking-tight text-slate-900">TAX INVOICE</h1>
              <p className="text-xs font-semibold text-slate-700 mt-1"># {invoice.invoiceNumber}</p>
              {invoice.sentToCustomer && (
                <p className="text-[11px] text-emerald-700 inline-flex items-center gap-1 mt-1">
                  <CheckCircle2 className="w-3 h-3" /> Sent to Customer Portal
                </p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 text-xs">
            <div>
              <p className="text-[11px] uppercase font-bold text-slate-400">Bill To</p>
              <p className="text-sm font-bold text-slate-900 mt-1">{invoice.customerName}</p>
              {customer && (
                <>
                  <p className="text-slate-600 mt-0.5">{customer.billingAddress}</p>
                  <p className="text-slate-600">
                    {customer.city}, {customer.state}
                  </p>
                  <p className="text-slate-600 mt-0.5">GSTIN: {customer.gstin}</p>
                </>
              )}
            </div>
            <div className="sm:text-right space-y-1">
              <p>
                <span className="text-slate-500">Invoice Date:</span>{' '}
                <strong className="text-slate-800">{formatDate(invoice.date)}</strong>
              </p>
              <p>
                <span className="text-slate-500">Due Date:</span>{' '}
                <strong className="text-slate-800">{formatDate(invoice.dueDate)}</strong>
              </p>
              <p>
                <span className="text-slate-500">Terms:</span>{' '}
                <strong className="text-slate-800">{invoice.paymentTerms}</strong>
              </p>
              {invoice.projectName && (
                <p>
                  <span className="text-slate-500">Project:</span>{' '}
                  <strong className="text-blue-700">{invoice.projectName}</strong>
                </p>
              )}
              {invoice.extraWorkNumber && (
                <p>
                  <span className="text-slate-500">Extra Work Ref:</span>{' '}
                  <strong className="text-indigo-700">{invoice.extraWorkNumber}</strong>
                </p>
              )}
            </div>
          </div>

          <div className="border border-slate-200 rounded-lg overflow-hidden">
            <table className="w-full text-xs">
              <thead className="bg-[#1e233a] text-white text-[11px]">
                <tr>
                  <th className="text-left px-3 py-2.5">#</th>
                  <th className="text-left px-3 py-2.5">Item &amp; Description</th>
                  <th className="text-left px-3 py-2.5">HSN/SAC</th>
                  <th className="text-right px-3 py-2.5">Qty</th>
                  <th className="text-right px-3 py-2.5">Rate</th>
                  <th className="text-right px-3 py-2.5">GST</th>
                  <th className="text-right px-3 py-2.5">Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {invoice.items.map((item, idx) => (
                  <tr key={item.id}>
                    <td className="px-3 py-3 text-slate-500">{idx + 1}</td>
                    <td className="px-3 py-3">
                      <p className="font-semibold text-slate-800">{item.name}</p>
                      <p className="text-[11px] text-slate-500">{item.description}</p>
                    </td>
                    <td className="px-3 py-3 font-mono text-slate-600">{item.hsnSac}</td>
                    <td className="px-3 py-3 text-right">
                      {item.quantity} {item.unit}
                    </td>
                    <td className="px-3 py-3 text-right">{formatINR(item.rate)}</td>
                    <td className="px-3 py-3 text-right">{item.gstPercent}%</td>
                    <td className="px-3 py-3 text-right font-semibold">{formatINR(item.amount)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="flex flex-col sm:flex-row justify-between gap-6">
            <div className="text-xs text-slate-600 max-w-sm space-y-1">
              <p className="font-semibold text-slate-800">Notes</p>
              <p>{invoice.notes || 'Thank you for your business.'}</p>
            </div>
            <div className="w-64 space-y-1.5 text-xs">
              <div className="flex justify-between text-slate-600">
                <span>Sub Total</span>
                <span>{formatINR(invoice.subtotal)}</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>CGST (9%)</span>
                <span>{formatINR(invoice.cgst)}</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>SGST (9%)</span>
                <span>{formatINR(invoice.sgst)}</span>
              </div>
              <div className="flex justify-between text-sm font-bold text-slate-900 pt-2 border-t border-slate-200">
                <span>Total</span>
                <span>{formatINR(invoice.total)}</span>
              </div>
              <div className="flex justify-between text-xs font-bold text-rose-600 bg-rose-50 px-2 py-1.5 rounded">
                <span>Balance Due</span>
                <span>{formatINR(invoice.balanceDue)}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
