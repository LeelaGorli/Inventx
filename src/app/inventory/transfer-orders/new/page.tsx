'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowLeftRight, Plus, Trash2, X } from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';
import { useAppStore } from '@/context/AppStoreContext';

export default function NewTransferOrderPage() {
  const router = useRouter();
  const { items, transferOrders, currentUser, addTransferOrder } = useAppStore();

  const [transferOrderNumber, setTransferOrderNumber] = useState(
    () => `TO-${String(transferOrders.length + 10).padStart(3, '0')}`
  );
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [reason, setReason] = useState('');
  const [sourceWarehouse, setSourceWarehouse] = useState('NexSys Warehouse');
  const [destinationWarehouse, setDestinationWarehouse] = useState('Warehouse01');
  const [rows, setRows] = useState([
    { itemId: items[0]?.id || '', stock: items[0]?.stockOnHand || 0, qty: 1 },
  ]);

  const handleSwap = () => {
    setSourceWarehouse(destinationWarehouse);
    setDestinationWarehouse(sourceWarehouse);
  };

  const handleSave = (status: 'Transferred' | 'Draft') => {
    const nowStr = new Date().toLocaleString('en-GB', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    });
    const actor = currentUser?.name || 'Shireesha';
    addTransferOrder({
      date: date.split('-').reverse().join('/'),
      transferOrderNumber: transferOrderNumber.trim(),
      reason,
      status,
      quantity: rows.reduce((s, r) => s + (r.qty || 0), 0),
      sourceWarehouse,
      destinationWarehouse,
      createdBy: actor,
      createdTime: nowStr,
      lastModifiedBy: actor,
      lastModifiedTime: nowStr,
    });
    router.push('/inventory/transfer-orders');
  };

  return (
    <AppShell>
      <div className="bg-white min-h-full flex flex-col">
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
          <h1 className="text-lg font-semibold text-slate-900">New Transfer Order</h1>
          <button
            type="button"
            onClick={() => router.push('/inventory/transfer-orders')}
            className="p-1.5 rounded-md text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 max-w-4xl space-y-6 text-xs flex-1">
          <div className="max-w-lg space-y-4">
            <div className="grid grid-cols-12 items-center gap-3">
              <label className="col-span-12 sm:col-span-4 text-rose-600 font-medium">Transfer Order#*</label>
              <div className="col-span-12 sm:col-span-8">
                <input
                  type="text"
                  value={transferOrderNumber}
                  onChange={(e) => setTransferOrderNumber(e.target.value)}
                  className="w-full h-9 px-3 border border-blue-400 rounded-md font-mono"
                />
              </div>
            </div>

            <div className="grid grid-cols-12 items-center gap-3">
              <label className="col-span-12 sm:col-span-4 text-slate-700 font-medium">Date</label>
              <div className="col-span-12 sm:col-span-8">
                <input
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="w-full h-9 px-3 border border-slate-200 rounded-md"
                />
              </div>
            </div>

            <div className="grid grid-cols-12 items-start gap-3">
              <label className="col-span-12 sm:col-span-4 text-slate-700 font-medium pt-2">Reason</label>
              <div className="col-span-12 sm:col-span-8">
                <textarea
                  rows={2}
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  className="w-full p-2.5 border border-slate-200 rounded-md"
                />
              </div>
            </div>
          </div>

          <div className="pt-4 border-t border-slate-200 flex flex-wrap items-end gap-3 max-w-2xl">
            <div className="flex-1 min-w-[200px]">
              <label className="block text-rose-600 font-medium mb-1">Source Warehouse*</label>
              <select
                value={sourceWarehouse}
                onChange={(e) => setSourceWarehouse(e.target.value)}
                className="w-full h-9 px-3 border border-slate-200 rounded-md bg-white"
              >
                <option value="NexSys Warehouse">NexSys Warehouse</option>
                <option value="Warehouse01">Warehouse01</option>
                <option value="NEXSYS -A">NEXSYS -A</option>
              </select>
            </div>
            <button
              type="button"
              onClick={handleSwap}
              title="Swap Warehouses"
              className="h-9 w-9 rounded-full border border-slate-200 flex items-center justify-center text-slate-500 hover:bg-slate-50 cursor-pointer"
            >
              <ArrowLeftRight className="w-4 h-4" />
            </button>
            <div className="flex-1 min-w-[200px]">
              <label className="block text-rose-600 font-medium mb-1">Destination Warehouse*</label>
              <select
                value={destinationWarehouse}
                onChange={(e) => setDestinationWarehouse(e.target.value)}
                className="w-full h-9 px-3 border border-slate-200 rounded-md bg-white"
              >
                <option value="Warehouse01">Warehouse01</option>
                <option value="NexSys Warehouse">NexSys Warehouse</option>
                <option value="NEXSYS -A">NEXSYS -A</option>
              </select>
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
                    <th className="text-right px-3 py-2.5">Current Availability</th>
                    <th className="text-right px-3 py-2.5 w-36">Transfer Quantity</th>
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
                            setRows((prev) =>
                              prev.map((row, i) =>
                                i === idx
                                  ? { ...row, itemId: e.target.value, stock: found?.stockOnHand || 0 }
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
                      <td className="p-2.5 text-right text-slate-600">{r.stock}</td>
                      <td className="p-2.5">
                        <input
                          type="number"
                          min={1}
                          value={r.qty}
                          onChange={(e) =>
                            setRows((prev) =>
                              prev.map((row, i) =>
                                i === idx ? { ...row, qty: Number(e.target.value) || 0 } : row
                              )
                            )
                          }
                          className="w-full h-8 px-2 text-right border border-slate-200 rounded"
                        />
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
                  { itemId: items[0]?.id || '', stock: items[0]?.stockOnHand || 0, qty: 1 },
                ])
              }
              className="inline-flex items-center gap-1 text-blue-600 font-semibold hover:underline cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" /> Add New Row
            </button>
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
              onClick={() => handleSave('Transferred')}
              className="px-4 py-2 rounded-md border border-slate-200 bg-white hover:bg-slate-50 text-slate-800 font-medium cursor-pointer"
            >
              Initiate Transfer
            </button>
            <button
              type="button"
              onClick={() => router.push('/inventory/transfer-orders')}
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
