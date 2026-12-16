'use client';

import React, { useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Plus, Trash2, X } from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';
import { useAppStore } from '@/context/AppStoreContext';
import { formatINR } from '@/lib/format';

export default function NewSalesOrderPage() {
  const router = useRouter();
  const { customers, items, salesOrders, addSalesOrder } = useAppStore();

  const [customerId, setCustomerId] = useState(customers[0]?.id || 'cust-1');
  const [orderNumber, setOrderNumber] = useState(
    () => `SO/NPA/26-27/${191 + salesOrders.length}`
  );
  const [referenceNumber, setReferenceNumber] = useState('');
  const [orderDate, setOrderDate] = useState(new Date().toISOString().slice(0, 10));
  const [shipmentDate, setShipmentDate] = useState('');
  const [paymentTerms, setPaymentTerms] = useState('Due on Receipt');
  const [deliveryMethod, setDeliveryMethod] = useState('Road Transport');
  const [salesperson, setSalesperson] = useState('Rajesh Kumar');
  const [warehouse, setWarehouse] = useState('NexSys Warehouse');
  const [rows, setRows] = useState([
    { itemId: items[0]?.id || '', qty: 1, rate: items[0]?.sellingPrice || 0 },
  ]);

  const total = useMemo(() => rows.reduce((s, r) => s + r.qty * r.rate, 0), [rows]);

  const handleSave = (status: 'DRAFT' | 'PENDING APPROVAL') => {
    const cust = customers.find((c) => c.id === customerId) || customers[0];
    if (!cust) return;
    addSalesOrder({
      orderNumber,
      referenceNumber,
      customerName: cust.displayName,
      date: orderDate,
      shipmentDate: shipmentDate || orderDate,
      status,
      total: Math.round(total * 1.18 * 100) / 100,
    });
    router.push('/sales/sales-orders');
  };

  return (
    <AppShell>
      <div className="bg-white min-h-full flex flex-col">
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
          <h1 className="text-lg font-semibold text-slate-900">New Sales Order</h1>
          <button
            type="button"
            onClick={() => router.push('/sales/sales-orders')}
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
              <label className="col-span-12 sm:col-span-4 text-rose-600 font-medium">Sales Order#*</label>
              <div className="col-span-12 sm:col-span-8">
                <input
                  type="text"
                  value={orderNumber}
                  onChange={(e) => setOrderNumber(e.target.value)}
                  className="w-full h-9 px-3 border border-slate-200 rounded-md font-mono"
                />
              </div>
            </div>

            <div className="grid grid-cols-12 items-center gap-3">
              <label className="col-span-12 sm:col-span-4 text-slate-700 font-medium">Reference#</label>
              <div className="col-span-12 sm:col-span-8">
                <input
                  type="text"
                  value={referenceNumber}
                  onChange={(e) => setReferenceNumber(e.target.value)}
                  className="w-full h-9 px-3 border border-slate-200 rounded-md"
                />
              </div>
            </div>

            <div className="grid grid-cols-12 items-center gap-3">
              <label className="col-span-12 sm:col-span-4 text-rose-600 font-medium">Sales Order Date*</label>
              <div className="col-span-12 sm:col-span-8">
                <input
                  type="date"
                  value={orderDate}
                  onChange={(e) => setOrderDate(e.target.value)}
                  className="w-full h-9 px-3 border border-slate-200 rounded-md"
                />
              </div>
            </div>

            <div className="grid grid-cols-12 items-center gap-3">
              <label className="col-span-12 sm:col-span-4 text-slate-700 font-medium">Expected Shipment Date</label>
              <div className="col-span-12 sm:col-span-8">
                <input
                  type="date"
                  value={shipmentDate}
                  onChange={(e) => setShipmentDate(e.target.value)}
                  className="w-full h-9 px-3 border border-slate-200 rounded-md"
                />
              </div>
            </div>

            <div className="grid grid-cols-12 items-center gap-3">
              <label className="col-span-12 sm:col-span-4 text-slate-700 font-medium">Payment Terms</label>
              <div className="col-span-12 sm:col-span-8">
                <select
                  value={paymentTerms}
                  onChange={(e) => setPaymentTerms(e.target.value)}
                  className="w-full h-9 px-3 border border-slate-200 rounded-md bg-white"
                >
                  <option value="Due on Receipt">Due on Receipt</option>
                  <option value="Net 15">Net 15</option>
                  <option value="Net 30">Net 30</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-12 items-center gap-3">
              <label className="col-span-12 sm:col-span-4 text-slate-700 font-medium">Delivery Method</label>
              <div className="col-span-12 sm:col-span-8">
                <input
                  type="text"
                  value={deliveryMethod}
                  onChange={(e) => setDeliveryMethod(e.target.value)}
                  className="w-full h-9 px-3 border border-slate-200 rounded-md"
                />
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
              <label className="col-span-12 sm:col-span-4 text-slate-700 font-medium">Warehouse</label>
              <div className="col-span-12 sm:col-span-8">
                <select
                  value={warehouse}
                  onChange={(e) => setWarehouse(e.target.value)}
                  className="w-full h-9 px-3 border border-slate-200 rounded-md bg-white"
                >
                  <option value="NexSys Warehouse">NexSys Warehouse</option>
                  <option value="Warehouse01">Warehouse01</option>
                </select>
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
                      <td className="p-2.5 text-right font-semibold">{formatINR(r.qty * r.rate)}</td>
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
                    { itemId: items[0]?.id || '', qty: 1, rate: items[0]?.sellingPrice || 0 },
                  ])
                }
                className="inline-flex items-center gap-1 text-blue-600 font-semibold hover:underline cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" /> Add New Row
              </button>
              <div className="text-sm font-bold text-slate-900">
                Total Amount (incl. 18% GST): {formatINR(total * 1.18)}
              </div>
            </div>
          </div>

          <div className="pt-4 border-t border-slate-200 flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => handleSave('DRAFT')}
              className="px-4 py-2 rounded-md bg-[#18b277] hover:bg-[#139b66] text-white font-semibold cursor-pointer"
            >
              Save as Draft
            </button>
            <button
              type="button"
              onClick={() => handleSave('PENDING APPROVAL')}
              className="px-4 py-2 rounded-md border border-slate-200 bg-white hover:bg-slate-50 text-slate-800 font-medium cursor-pointer"
            >
              Save and Submit
            </button>
            <button
              type="button"
              onClick={() => router.push('/sales/sales-orders')}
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
