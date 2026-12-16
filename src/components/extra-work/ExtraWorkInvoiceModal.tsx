'use client';

import React, { useMemo, useState } from 'react';
import { FileText, Send, X } from 'lucide-react';
import { useAppStore } from '@/context/AppStoreContext';
import { ExtraWorkRequest, InvoiceLineItem } from '@/types';
import { calculateGstTotals, formatINR } from '@/lib/format';

interface ExtraWorkInvoiceModalProps {
  request: ExtraWorkRequest | null;
  onClose: () => void;
  onInvoiceCreated?: (invoiceId: string) => void;
}

export function ExtraWorkInvoiceModal({
  request,
  onClose,
  onInvoiceCreated,
}: ExtraWorkInvoiceModalProps) {
  if (!request) return null;
  return (
    <ExtraWorkInvoiceForm
      key={request.id}
      request={request}
      onClose={onClose}
      onInvoiceCreated={onInvoiceCreated}
    />
  );
}

function ExtraWorkInvoiceForm({
  request,
  onClose,
  onInvoiceCreated,
}: {
  request: ExtraWorkRequest;
  onClose: () => void;
  onInvoiceCreated?: (invoiceId: string) => void;
}) {
  const { invoices, generateAndSendExtraWorkInvoice } = useAppStore();

  const [invoiceNumber, setInvoiceNumber] = useState(
    () => `INV-EW-2026-00${42 + invoices.length}`
  );
  const [workCategory, setWorkCategory] = useState<'Extra Work' | 'New Delivery'>(() =>
    request.workType === 'New Delivery' ? 'New Delivery' : 'Extra Work'
  );
  const [paymentTerms, setPaymentTerms] = useState('Net 30');
  const [dueDate, setDueDate] = useState(() =>
    new Date(Date.now() + 30 * 86400000).toISOString().slice(0, 10)
  );
  const [createDeliveryChallan, setCreateDeliveryChallan] = useState(
    () => request.workType === 'New Delivery'
  );
  const [notes, setNotes] = useState(
    () =>
      `Supplementary Tax Invoice for Customer-Approved Extra Work Request ${request.requestNumber} (Project: ${request.projectName}).`
  );
  const [items, setItems] = useState<InvoiceLineItem[]>(() =>
    request.items.map((it) => ({
      id: it.id,
      name: it.name,
      description: it.description,
      hsnSac: it.hsnSac,
      quantity: it.quantity,
      unit: it.unit,
      rate: it.rate,
      gstPercent: it.gstPercent,
      amount: Math.round(it.quantity * it.rate * 100) / 100,
    }))
  );

  const totals = useMemo(() => calculateGstTotals(items), [items]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const created = generateAndSendExtraWorkInvoice({
      requestId: request.id,
      invoiceNumber,
      dueDate,
      paymentTerms,
      workCategory,
      notes,
      items,
      createDeliveryChallan,
    });
    onClose();
    if (created && onInvoiceCreated) {
      onInvoiceCreated(created.id);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-[1px] flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white rounded-xl max-w-3xl w-full shadow-2xl border border-slate-200 overflow-hidden my-6">
        <div className="px-6 py-4 bg-[#1e233a] text-white flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-[#18b277]/20 text-[#18b277] flex items-center justify-center">
              <FileText className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-sm font-semibold">Generate &amp; Send Extra Work Tax Invoice</h2>
              <p className="text-[11px] text-slate-300">
                Linked to {request.requestNumber} · Approved by {request.customerDecisionBy || request.customerName}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg hover:bg-white/10 text-slate-300 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4 max-h-[82vh] overflow-y-auto">
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Invoice #</label>
              <input
                type="text"
                required
                value={invoiceNumber}
                onChange={(e) => setInvoiceNumber(e.target.value)}
                className="w-full h-9 px-2.5 text-xs font-mono border border-slate-200 rounded-md"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Billing Category</label>
              <select
                value={workCategory}
                onChange={(e) => setWorkCategory(e.target.value as 'Extra Work' | 'New Delivery')}
                className="w-full h-9 px-2.5 text-xs border border-slate-200 rounded-md bg-white"
              >
                <option value="Extra Work">New Work (Extra Work)</option>
                <option value="New Delivery">New Delivery</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Payment Terms</label>
              <select
                value={paymentTerms}
                onChange={(e) => setPaymentTerms(e.target.value)}
                className="w-full h-9 px-2.5 text-xs border border-slate-200 rounded-md bg-white"
              >
                <option value="Due on Receipt">Due on Receipt</option>
                <option value="Net 15">Net 15</option>
                <option value="Net 30">Net 30</option>
                <option value="Net 45">Net 45</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Due Date</label>
              <input
                type="date"
                required
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className="w-full h-9 px-2.5 text-xs border border-slate-200 rounded-md"
              />
            </div>
          </div>

          <div className="border border-slate-200 rounded-lg overflow-x-auto">
            <table className="w-full text-xs">
              <thead className="bg-slate-50 border-b border-slate-200 text-[11px] text-slate-500 uppercase">
                <tr>
                  <th className="text-left px-3 py-2">Item</th>
                  <th className="text-right px-3 py-2 w-20">Qty</th>
                  <th className="text-right px-3 py-2 w-28">Rate (₹)</th>
                  <th className="text-right px-3 py-2 w-20">GST %</th>
                  <th className="text-right px-3 py-2 w-28">Line Total</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {items.map((it, idx) => (
                  <tr key={it.id}>
                    <td className="p-2.5">
                      <p className="font-semibold text-slate-800">{it.name}</p>
                      <p className="text-[11px] text-slate-500">{it.description}</p>
                    </td>
                    <td className="p-2">
                      <input
                        type="number"
                        min={1}
                        step="any"
                        value={it.quantity}
                        onChange={(e) =>
                          setItems((prev) =>
                            prev.map((row, i) =>
                              i === idx ? { ...row, quantity: Number(e.target.value) || 0 } : row
                            )
                          )
                        }
                        className="w-full h-8 px-2 text-xs text-right border border-slate-200 rounded"
                      />
                    </td>
                    <td className="p-2">
                      <input
                        type="number"
                        min={0}
                        step="any"
                        value={it.rate}
                        onChange={(e) =>
                          setItems((prev) =>
                            prev.map((row, i) =>
                              i === idx ? { ...row, rate: Number(e.target.value) || 0 } : row
                            )
                          )
                        }
                        className="w-full h-8 px-2 text-xs text-right border border-slate-200 rounded"
                      />
                    </td>
                    <td className="p-2 text-right">{it.gstPercent}%</td>
                    <td className="p-2.5 text-right font-semibold">{formatINR(it.quantity * it.rate)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="flex flex-col sm:flex-row justify-between gap-4 bg-slate-50 border border-slate-200 rounded-lg p-4">
            <div className="space-y-2 flex-1">
              <label className="flex items-center gap-2 text-xs font-medium text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={createDeliveryChallan}
                  onChange={(e) => setCreateDeliveryChallan(e.target.checked)}
                  className="rounded border-slate-300 text-[#18b277]"
                />
                Also auto-generate Delivery Challan for New Delivery dispatch
              </label>
              <textarea
                rows={2}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="w-full p-2 text-xs bg-white border border-slate-200 rounded-md"
              />
            </div>

            <div className="min-w-[230px] text-xs space-y-1">
              <div className="flex justify-between text-slate-600">
                <span>Subtotal</span>
                <span>{formatINR(totals.subtotal)}</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>CGST</span>
                <span>{formatINR(totals.cgst)}</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>SGST</span>
                <span>{formatINR(totals.sgst)}</span>
              </div>
              <div className="flex justify-between text-sm font-bold text-slate-900 pt-1.5 border-t border-slate-200">
                <span>Invoice Total</span>
                <span className="text-[#18b277]">{formatINR(totals.total)}</span>
              </div>
            </div>
          </div>

          <div className="flex items-center justify-end gap-2.5 pt-2 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-medium text-slate-600 border border-slate-200 rounded-md hover:bg-slate-50 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 px-5 py-2 text-xs font-semibold text-white bg-[#18b277] hover:bg-[#139b66] rounded-md shadow-xs cursor-pointer"
            >
              <Send className="w-3.5 h-3.5" /> Save &amp; Send Invoice to Customer
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
