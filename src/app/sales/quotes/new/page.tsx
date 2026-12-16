'use client';

import React, { useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Plus, Trash2, X } from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';
import { useAppStore } from '@/context/AppStoreContext';
import { formatINR } from '@/lib/format';

export default function NewQuotePage() {
  const router = useRouter();
  const { customers, projects, items, quotes, addQuote } = useAppStore();

  const [customerId, setCustomerId] = useState(customers[0]?.id || 'cust-1');
  const [quoteNumber, setQuoteNumber] = useState(() => `QT-00000${quotes.length + 2}`);
  const [reference, setReference] = useState('');
  const [quoteDate, setQuoteDate] = useState(new Date().toISOString().slice(0, 10));
  const [expiryDate, setExpiryDate] = useState(
    () => new Date(Date.now() + 30 * 86400000).toISOString().slice(0, 10)
  );
  const [salesperson, setSalesperson] = useState('Rajesh Kumar');
  const [projectName, setProjectName] = useState(projects[0]?.name || '');
  const [subject, setSubject] = useState('');
  const [rows, setRows] = useState([
    { itemId: items[0]?.id || '', qty: 1, rate: items[0]?.sellingPrice || 0, discount: 0 },
  ]);

  const total = useMemo(
    () => rows.reduce((s, r) => s + r.qty * r.rate * (1 - (r.discount || 0) / 100), 0),
    [rows]
  );

  const handleSave = (status: 'Draft' | 'Sent') => {
    const cust = customers.find((c) => c.id === customerId) || customers[0];
    if (!cust) return;
    addQuote({
      quoteNumber,
      customerId: cust.id,
      customerName: cust.displayName,
      date: quoteDate,
      expiryDate,
      reference: reference || subject || 'Project Proposal',
      status,
      total: Math.round(total * 1.18 * 100) / 100,
      items: [],
    });
    router.push('/sales/quotes');
  };

  return (
    <AppShell>
      <div className="bg-white min-h-full flex flex-col">
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
          <h1 className="text-lg font-semibold text-slate-900">New Quote</h1>
          <button
            type="button"
            onClick={() => router.push('/sales/quotes')}
            className="p-1.5 rounded-md text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 max-w-5xl space-y-5 text-xs flex-1">
          <div className="max-w-2xl space-y-4">
            <div className="grid grid-cols-12 items-center gap-3">
              <label className="col-span-12 sm:col-span-4 text-rose-600 font-medium">Customer Name*</label>
              <div className="col-span-12 sm:col-span-8">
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
              <label className="col-span-12 sm:col-span-4 text-rose-600 font-medium">Quote#*</label>
              <div className="col-span-12 sm:col-span-8">
                <input
                  type="text"
                  value={quoteNumber}
                  onChange={(e) => setQuoteNumber(e.target.value)}
                  className="w-full h-9 px-3 border border-slate-200 rounded-md font-mono"
                />
              </div>
            </div>

            <div className="grid grid-cols-12 items-center gap-3">
              <label className="col-span-12 sm:col-span-4 text-slate-700 font-medium">Reference#</label>
              <div className="col-span-12 sm:col-span-8">
                <input
                  type="text"
                  value={reference}
                  onChange={(e) => setReference(e.target.value)}
                  className="w-full h-9 px-3 border border-slate-200 rounded-md"
                />
              </div>
            </div>

            <div className="grid grid-cols-12 items-center gap-3">
              <label className="col-span-12 sm:col-span-4 text-rose-600 font-medium">Quote Date*</label>
              <div className="col-span-12 sm:col-span-8 grid grid-cols-2 gap-3">
                <input
                  type="date"
                  value={quoteDate}
                  onChange={(e) => setQuoteDate(e.target.value)}
                  className="h-9 px-3 border border-slate-200 rounded-md"
                />
                <div className="flex items-center gap-2">
                  <span className="text-slate-600 whitespace-nowrap">Expiry Date</span>
                  <input
                    type="date"
                    value={expiryDate}
                    onChange={(e) => setExpiryDate(e.target.value)}
                    className="flex-1 h-9 px-2.5 border border-slate-200 rounded-md"
                  />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-12 items-center gap-3">
              <label className="col-span-12 sm:col-span-4 text-slate-700 font-medium">Salesperson</label>
              <div className="col-span-12 sm:col-span-8">
                <input
                  type="text"
                  value={salesperson}
                  onChange={(e) => setSalesperson(e.target.value)}
                  className="w-full h-9 px-3 border border-slate-200 rounded-md"
                />
              </div>
            </div>

            <div className="grid grid-cols-12 items-center gap-3">
              <label className="col-span-12 sm:col-span-4 text-slate-700 font-medium">Project Name</label>
              <div className="col-span-12 sm:col-span-8">
                <select
                  value={projectName}
                  onChange={(e) => setProjectName(e.target.value)}
                  className="w-full h-9 px-3 border border-slate-200 rounded-md bg-white"
                >
                  {projects.map((p) => (
                    <option key={p.id} value={p.name}>
                      {p.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-12 items-start gap-3">
              <label className="col-span-12 sm:col-span-4 text-slate-700 font-medium pt-2">Subject</label>
              <div className="col-span-12 sm:col-span-8">
                <textarea
                  rows={2}
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  placeholder="Let your customer know what this Quote is for"
                  className="w-full p-2.5 border border-slate-200 rounded-md"
                />
              </div>
            </div>
          </div>

          {/* Item Table */}
          <div className="space-y-2 pt-2">
            <h3 className="text-sm font-semibold text-slate-800">Item Table</h3>
            <div className="border border-slate-200 rounded-lg overflow-x-auto">
              <table className="w-full text-xs">
                <thead className="bg-[#f9fafb] border-b border-slate-200 text-[11px] uppercase text-slate-500">
                  <tr>
                    <th className="text-left px-3 py-2.5">Item Details</th>
                    <th className="text-right px-3 py-2.5 w-24">Quantity</th>
                    <th className="text-right px-3 py-2.5 w-28">Rate</th>
                    <th className="text-right px-3 py-2.5 w-24">Discount %</th>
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
                            setRows((p) =>
                              p.map((row, i) =>
                                i === idx
                                  ? { ...row, itemId: e.target.value, rate: found?.sellingPrice || 0 }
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
                          value={r.qty}
                          onChange={(e) =>
                            setRows((p) =>
                              p.map((row, i) =>
                                i === idx ? { ...row, qty: Number(e.target.value) || 0 } : row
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
                      <td className="p-2.5 text-right font-semibold">
                        {formatINR(r.qty * r.rate * (1 - r.discount / 100))}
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
            <div className="flex items-center justify-between">
              <button
                type="button"
                onClick={() =>
                  setRows((p) => [
                    ...p,
                    { itemId: items[0]?.id || '', qty: 1, rate: items[0]?.sellingPrice || 0, discount: 0 },
                  ])
                }
                className="inline-flex items-center gap-1 text-blue-600 font-semibold hover:underline cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" /> Add New Row
              </button>
              <div className="text-sm font-bold text-slate-900">
                Total (incl. 18% GST): {formatINR(total * 1.18)}
              </div>
            </div>
          </div>

          <div className="pt-4 border-t border-slate-200 flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => handleSave('Draft')}
              className="px-4 py-2 rounded-md bg-[#18b277] hover:bg-[#139b66] text-white font-semibold cursor-pointer"
            >
              Save as Draft
            </button>
            <button
              type="button"
              onClick={() => handleSave('Sent')}
              className="px-4 py-2 rounded-md border border-slate-200 bg-white hover:bg-slate-50 text-slate-800 font-medium cursor-pointer"
            >
              Save and Submit
            </button>
            <button
              type="button"
              onClick={() => router.push('/sales/quotes')}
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
