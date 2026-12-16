'use client';

import React, { useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Plus, Trash2, Upload, X } from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';
import { useAppStore } from '@/context/AppStoreContext';
import { calculateGstTotals, formatINR } from '@/lib/format';

export default function NewInvoicePage() {
  const router = useRouter();
  const { customers, items, invoices, addInvoice } = useAppStore();

  const [customerId, setCustomerId] = useState(customers[0]?.id || 'cust-1');
  const [invoiceNumber, setInvoiceNumber] = useState(
    () => `IN/NPA/26-27/${312 + invoices.length}`
  );
  const [orderNumber, setOrderNumber] = useState('');
  const [invoiceDate, setInvoiceDate] = useState(new Date().toISOString().slice(0, 10));
  const [terms, setTerms] = useState('Due on Receipt');
  const [dueDate, setDueDate] = useState(new Date().toISOString().slice(0, 10));
  const [salesperson, setSalesperson] = useState('Rajesh Kumar');
  const [referenceNumber, setReferenceNumber] = useState('');
  const [subject, setSubject] = useState('');
  const [warehouse, setWarehouse] = useState('NexSys Warehouse');
  const [shippingCharges, setShippingCharges] = useState('0');
  const [tdsMode, setTdsMode] = useState<'TDS' | 'TCS'>('TDS');
  const [adjustment, setAdjustment] = useState('0');
  const [customerNotes, setCustomerNotes] = useState('Thanks for your business.');
  const [termsConditions, setTermsConditions] = useState('');

  const [rows, setRows] = useState([
    {
      itemId: items[0]?.id || '',
      name: items[0]?.name || '',
      hsnSac: items[0]?.hsnSac || '90278090',
      unit: items[0]?.unit || 'Nos',
      quantity: 1,
      rate: items[0]?.sellingPrice || 0,
      discount: 0,
      gstPercent: items[0]?.gstPercent ?? 18,
    },
  ]);

  const totals = useMemo(() => {
    const base = calculateGstTotals(
      rows.map((r) => ({
        quantity: r.quantity,
        rate: r.rate * (1 - (r.discount || 0) / 100),
        gstPercent: r.gstPercent,
      }))
    );
    const ship = Number(shippingCharges) || 0;
    const adj = Number(adjustment) || 0;
    return {
      ...base,
      grandTotal: Math.round((base.total + ship + adj) * 100) / 100,
    };
  }, [adjustment, rows, shippingCharges]);

  const handleSave = (draft: boolean) => {
    const cust = customers.find((c) => c.id === customerId) || customers[0];
    if (!cust) return;
    addInvoice({
      invoiceNumber,
      customerId: cust.id,
      customerName: cust.displayName,
      workCategory: 'Standard Project',
      date: invoiceDate,
      dueDate,
      paymentTerms: terms,
      status: draft ? 'Draft' : 'Sent',
      items: rows.map((r, idx) => ({
        id: `ili-${Date.now()}-${idx}`,
        name: r.name,
        description: subject || r.name,
        hsnSac: r.hsnSac,
        quantity: r.quantity,
        unit: r.unit,
        rate: r.rate,
        gstPercent: r.gstPercent,
        amount: Math.round(r.quantity * r.rate * 100) / 100,
      })),
      subtotal: totals.subtotal,
      cgst: totals.cgst,
      sgst: totals.sgst,
      igst: 0,
      total: totals.grandTotal,
      balanceDue: totals.grandTotal,
      notes: customerNotes,
      sentToCustomer: !draft,
      sentAt: draft ? undefined : new Date().toISOString(),
    });
    router.push('/sales/invoices');
  };

  return (
    <AppShell>
      <div className="bg-white min-h-full flex flex-col">
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
          <h1 className="text-lg font-semibold text-slate-900">New Invoice</h1>
          <button
            type="button"
            onClick={() => router.push('/sales/invoices')}
            className="p-1.5 rounded-md text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 max-w-6xl space-y-6 text-xs flex-1">
          <div className="max-w-3xl space-y-4">
            <div className="grid grid-cols-12 items-center gap-3">
              <label className="col-span-12 sm:col-span-3 text-rose-600 font-medium">Customer Name*</label>
              <div className="col-span-12 sm:col-span-9">
                <select
                  value={customerId}
                  onChange={(e) => setCustomerId(e.target.value)}
                  className="w-full h-9 px-3 border border-slate-200 rounded-md bg-white"
                >
                  {customers.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.displayName}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-12 items-center gap-3">
              <label className="col-span-12 sm:col-span-3 text-rose-600 font-medium">Invoice#*</label>
              <div className="col-span-12 sm:col-span-9">
                <input
                  type="text"
                  value={invoiceNumber}
                  onChange={(e) => setInvoiceNumber(e.target.value)}
                  className="w-full h-9 px-3 border border-slate-200 rounded-md font-mono"
                />
              </div>
            </div>

            <div className="grid grid-cols-12 items-center gap-3">
              <label className="col-span-12 sm:col-span-3 text-slate-700 font-medium">Order Number</label>
              <div className="col-span-12 sm:col-span-9">
                <input
                  type="text"
                  value={orderNumber}
                  onChange={(e) => setOrderNumber(e.target.value)}
                  className="w-full h-9 px-3 border border-slate-200 rounded-md"
                />
              </div>
            </div>

            <div className="grid grid-cols-12 items-center gap-3">
              <label className="col-span-12 sm:col-span-3 text-rose-600 font-medium">Invoice Date*</label>
              <div className="col-span-12 sm:col-span-9 grid grid-cols-1 sm:grid-cols-3 gap-3">
                <input
                  type="date"
                  value={invoiceDate}
                  onChange={(e) => setInvoiceDate(e.target.value)}
                  className="h-9 px-3 border border-slate-200 rounded-md"
                />
                <select
                  value={terms}
                  onChange={(e) => setTerms(e.target.value)}
                  className="h-9 px-2.5 border border-slate-200 rounded-md bg-white"
                >
                  <option value="Due on Receipt">Due on Receipt</option>
                  <option value="Net 15">Net 15</option>
                  <option value="Net 30">Net 30</option>
                  <option value="Net 45">Net 45</option>
                </select>
                <input
                  type="date"
                  value={dueDate}
                  onChange={(e) => setDueDate(e.target.value)}
                  className="h-9 px-3 border border-slate-200 rounded-md"
                />
              </div>
            </div>

            <div className="grid grid-cols-12 items-center gap-3">
              <label className="col-span-12 sm:col-span-3 text-slate-700 font-medium">Salesperson</label>
              <div className="col-span-12 sm:col-span-9">
                <input
                  type="text"
                  value={salesperson}
                  onChange={(e) => setSalesperson(e.target.value)}
                  className="w-full h-9 px-3 border border-slate-200 rounded-md"
                />
              </div>
            </div>

            <div className="grid grid-cols-12 items-center gap-3">
              <label className="col-span-12 sm:col-span-3 text-rose-600 font-medium">Reference Number*</label>
              <div className="col-span-12 sm:col-span-9">
                <input
                  type="text"
                  value={referenceNumber}
                  onChange={(e) => setReferenceNumber(e.target.value)}
                  className="w-full h-9 px-3 border border-slate-200 rounded-md"
                />
              </div>
            </div>

            <div className="grid grid-cols-12 items-start gap-3">
              <label className="col-span-12 sm:col-span-3 text-slate-700 font-medium pt-2">Subject</label>
              <div className="col-span-12 sm:col-span-9">
                <textarea
                  rows={2}
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  placeholder="Let your customer know what this Invoice is for"
                  className="w-full p-2.5 border border-slate-200 rounded-md"
                />
              </div>
            </div>

            <div className="grid grid-cols-12 items-center gap-3">
              <label className="col-span-12 sm:col-span-3 text-slate-700 font-medium">Warehouse</label>
              <div className="col-span-12 sm:col-span-9">
                <select
                  value={warehouse}
                  onChange={(e) => setWarehouse(e.target.value)}
                  className="h-9 px-3 border border-slate-200 rounded-md bg-white"
                >
                  <option value="NexSys Warehouse">NexSys Warehouse</option>
                  <option value="Warehouse01">Warehouse01</option>
                </select>
              </div>
            </div>
          </div>

          {/* Item Table matching Screenshots 13 & 14 */}
          <div className="space-y-2">
            <h3 className="text-sm font-semibold text-slate-800">Item Table</h3>
            <div className="border border-slate-200 rounded-lg overflow-x-auto">
              <table className="w-full text-xs">
                <thead className="bg-[#f9fafb] border-b border-slate-200 text-[11px] uppercase text-slate-500">
                  <tr>
                    <th className="text-left px-3 py-2.5">Item Details</th>
                    <th className="text-right px-3 py-2.5 w-24">Quantity</th>
                    <th className="text-right px-3 py-2.5 w-28">Rate</th>
                    <th className="text-right px-3 py-2.5 w-24">Discount %</th>
                    <th className="text-right px-3 py-2.5 w-24">Tax</th>
                    <th className="text-right px-3 py-2.5 w-28">Amount</th>
                    <th className="w-10" />
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {rows.map((r, idx) => (
                    <tr key={idx}>
                      <td className="p-2.5">
                        <select
                          value={r.itemId}
                          onChange={(e) => {
                            const found = items.find((i) => i.id === e.target.value);
                            if (!found) return;
                            setRows((p) =>
                              p.map((row, i) =>
                                i === idx
                                  ? {
                                      ...row,
                                      itemId: found.id,
                                      name: found.name,
                                      hsnSac: found.hsnSac,
                                      unit: found.unit,
                                      rate: found.sellingPrice,
                                      gstPercent: found.gstPercent,
                                    }
                                  : row
                              )
                            );
                          }}
                          className="w-full h-8 px-2 border border-slate-200 rounded bg-white"
                        >
                          {items.map((it) => (
                            <option key={it.id} value={it.id}>
                              {it.name}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td className="p-2.5">
                        <input
                          type="number"
                          min={1}
                          value={r.quantity}
                          onChange={(e) =>
                            setRows((p) =>
                              p.map((row, i) =>
                                i === idx ? { ...row, quantity: Number(e.target.value) || 0 } : row
                              )
                            )
                          }
                          className="w-full h-8 px-2 text-right border border-slate-200 rounded"
                        />
                      </td>
                      <td className="p-2.5">
                        <input
                          type="number"
                          value={r.rate}
                          onChange={(e) =>
                            setRows((p) =>
                              p.map((row, i) =>
                                i === idx ? { ...row, rate: Number(e.target.value) || 0 } : row
                              )
                            )
                          }
                          className="w-full h-8 px-2 text-right border border-slate-200 rounded"
                        />
                      </td>
                      <td className="p-2.5">
                        <input
                          type="number"
                          value={r.discount}
                          onChange={(e) =>
                            setRows((p) =>
                              p.map((row, i) =>
                                i === idx ? { ...row, discount: Number(e.target.value) || 0 } : row
                              )
                            )
                          }
                          className="w-full h-8 px-2 text-right border border-slate-200 rounded"
                        />
                      </td>
                      <td className="p-2.5 text-right">{r.gstPercent}%</td>
                      <td className="p-2.5 text-right font-semibold">
                        {formatINR(r.quantity * r.rate * (1 - r.discount / 100))}
                      </td>
                      <td className="p-2.5 text-center">
                        <button
                          type="button"
                          onClick={() => rows.length > 1 && setRows((p) => p.filter((_, i) => i !== idx))}
                          className="text-slate-400 hover:text-rose-600 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <button
              type="button"
              onClick={() =>
                setRows((p) => [
                  ...p,
                  {
                    itemId: items[0]?.id || '',
                    name: items[0]?.name || '',
                    hsnSac: items[0]?.hsnSac || '90278090',
                    unit: items[0]?.unit || 'Nos',
                    quantity: 1,
                    rate: items[0]?.sellingPrice || 0,
                    discount: 0,
                    gstPercent: 18,
                  },
                ])
              }
              className="inline-flex items-center gap-1 text-blue-600 font-semibold hover:underline cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" /> Add New Row
            </button>
          </div>

          {/* Bottom Summary & Notes matching Screenshot 14 */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 pt-2">
            <div className="lg:col-span-6 space-y-4">
              <div>
                <label className="block font-medium text-slate-700 mb-1">Customer Notes</label>
                <textarea
                  rows={2}
                  value={customerNotes}
                  onChange={(e) => setCustomerNotes(e.target.value)}
                  className="w-full p-2.5 border border-slate-200 rounded-md"
                />
              </div>
              <div>
                <label className="block font-medium text-slate-700 mb-1">Terms &amp; Conditions</label>
                <textarea
                  rows={2}
                  value={termsConditions}
                  onChange={(e) => setTermsConditions(e.target.value)}
                  placeholder="Enter the terms and conditions of your business..."
                  className="w-full p-2.5 border border-slate-200 rounded-md"
                />
              </div>
              <div>
                <label className="block font-medium text-slate-700 mb-1">Attach File(s) to Invoice</label>
                <label className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-slate-200 rounded-md hover:bg-slate-50 cursor-pointer">
                  <Upload className="w-3.5 h-3.5 text-slate-500" /> Upload File
                  <input type="file" className="hidden" />
                </label>
              </div>
            </div>

            <div className="lg:col-span-6 bg-[#f9fafb] border border-slate-200 rounded-xl p-5 space-y-3">
              <div className="flex justify-between text-slate-700">
                <span>Sub Total</span>
                <span className="font-semibold">{formatINR(totals.subtotal)}</span>
              </div>
              <div className="flex items-center justify-between gap-4">
                <span className="text-slate-600">Shipping Charges</span>
                <input
                  type="number"
                  value={shippingCharges}
                  onChange={(e) => setShippingCharges(e.target.value)}
                  className="w-28 h-8 px-2 text-right bg-white border border-slate-200 rounded"
                />
              </div>
              <div className="flex items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <label className="inline-flex items-center gap-1 cursor-pointer">
                    <input
                      type="radio"
                      checked={tdsMode === 'TDS'}
                      onChange={() => setTdsMode('TDS')}
                    />
                    <span>TDS</span>
                  </label>
                  <label className="inline-flex items-center gap-1 cursor-pointer">
                    <input
                      type="radio"
                      checked={tdsMode === 'TCS'}
                      onChange={() => setTdsMode('TCS')}
                    />
                    <span>TCS</span>
                  </label>
                </div>
                <span className="text-slate-500">0.00</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>GST (CGST + SGST)</span>
                <span>{formatINR(totals.gstAmount)}</span>
              </div>
              <div className="flex items-center justify-between gap-4">
                <span className="text-slate-600">Adjustment</span>
                <input
                  type="number"
                  value={adjustment}
                  onChange={(e) => setAdjustment(e.target.value)}
                  className="w-28 h-8 px-2 text-right bg-white border border-slate-200 rounded"
                />
              </div>
              <div className="flex justify-between text-base font-bold text-slate-900 pt-3 border-t border-slate-200">
                <span>Total ( ₹ )</span>
                <span>{formatINR(totals.grandTotal)}</span>
              </div>
            </div>
          </div>

          <div className="pt-4 border-t border-slate-200 flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => handleSave(true)}
              className="px-4 py-2 rounded-md bg-[#18b277] hover:bg-[#139b66] text-white font-semibold cursor-pointer"
            >
              Save as Draft
            </button>
            <button
              type="button"
              onClick={() => handleSave(false)}
              className="px-4 py-2 rounded-md border border-slate-200 bg-white hover:bg-slate-50 text-slate-800 font-medium cursor-pointer"
            >
              Save and Submit
            </button>
            <button
              type="button"
              onClick={() => router.push('/sales/invoices')}
              className="px-4 py-2 rounded-md border border-slate-200 bg-white hover:bg-slate-50 text-slate-600 cursor-pointer"
            >
              Cancel
            </button>
          </div>
        </div>
      </div>
    </AppShell>
  );
}
