'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Plus, Trash2, Upload, X } from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';
import { useAppStore } from '@/context/AppStoreContext';

export default function NewMoveOrderPage() {
  const router = useRouter();
  const { items, moveOrders, addMoveOrder } = useAppStore();

  const [moveOrderNumber, setMoveOrderNumber] = useState(
    () => `MO-${String(moveOrders.length + 1).padStart(5, '0')}`
  );
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [warehouseName, setWarehouseName] = useState('NexSys Warehouse');
  const [assignee, setAssignee] = useState('Rajesh Kumar');
  const [notes, setNotes] = useState('');
  const [rows, setRows] = useState([{ itemId: items[0]?.id || '', qty: 1 }]);

  const handleSave = (status: 'Completed' | 'Draft') => {
    addMoveOrder({
      moveOrderNumber,
      date: date.split('-').reverse().join('/'),
      warehouseName,
      assignee,
      notes,
      quantity: rows.reduce((s, r) => s + (r.qty || 0), 0),
      status,
    });
    router.push('/inventory/move-orders');
  };

  return (
    <AppShell>
      <div className="bg-white min-h-full flex flex-col">
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
          <h1 className="text-lg font-semibold text-slate-900">New Move Order</h1>
          <button
            type="button"
            onClick={() => router.push('/inventory/move-orders')}
            className="p-1.5 rounded-md text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 max-w-4xl space-y-5 text-xs flex-1">
          <div className="max-w-lg space-y-4">
            <div className="grid grid-cols-12 items-center gap-3">
              <label className="col-span-12 sm:col-span-4 text-rose-600 font-medium">Move Order#*</label>
              <div className="col-span-12 sm:col-span-8">
                <input
                  type="text"
                  value={moveOrderNumber}
                  onChange={(e) => setMoveOrderNumber(e.target.value)}
                  className="w-full h-9 px-3 border border-slate-200 rounded-md font-mono"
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

            <div className="grid grid-cols-12 items-center gap-3">
              <label className="col-span-12 sm:col-span-4 text-rose-600 font-medium">Warehouse Name*</label>
              <div className="col-span-12 sm:col-span-8">
                <select
                  value={warehouseName}
                  onChange={(e) => setWarehouseName(e.target.value)}
                  className="w-full h-9 px-3 border border-slate-200 rounded-md bg-white"
                >
                  <option value="NexSys Warehouse">NexSys Warehouse</option>
                  <option value="Warehouse01">Warehouse01</option>
                  <option value="Bengaluru Depot">Bengaluru Depot</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-12 items-center gap-3">
              <label className="col-span-12 sm:col-span-4 text-slate-700 font-medium">Assignee</label>
              <div className="col-span-12 sm:col-span-8">
                <select
                  value={assignee}
                  onChange={(e) => setAssignee(e.target.value)}
                  className="w-full h-9 px-3 border border-slate-200 rounded-md bg-white"
                >
                  <option value="Rajesh Kumar">Rajesh Kumar</option>
                  <option value="Shireesha">Shireesha</option>
                  <option value="Srikanth Yanamala">Srikanth Yanamala</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-12 items-start gap-3">
              <label className="col-span-12 sm:col-span-4 text-slate-700 font-medium pt-2">Internal Notes</label>
              <div className="col-span-12 sm:col-span-8">
                <textarea
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="w-full p-2.5 border border-slate-200 rounded-md"
                />
              </div>
            </div>
          </div>

          <div className="border border-slate-200 rounded-lg overflow-x-auto max-w-2xl">
            <table className="w-full text-xs">
              <thead className="bg-[#f9fafb] border-b border-slate-200 text-[11px] uppercase text-slate-500">
                <tr>
                  <th className="text-left px-3 py-2.5">Item Details</th>
                  <th className="text-right px-3 py-2.5 w-36">Quantity Transferred</th>
                  <th className="w-10" />
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {rows.map((r, idx) => (
                  <tr key={idx}>
                    <td className="p-2.5">
                      <select
                        value={r.itemId}
                        onChange={(e) =>
                          setRows((p) =>
                            p.map((row, i) => (i === idx ? { ...row, itemId: e.target.value } : row))
                          )
                        }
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
            onClick={() => setRows((p) => [...p, { itemId: items[0]?.id || '', qty: 1 }])}
            className="inline-flex items-center gap-1 text-blue-600 font-semibold hover:underline cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" /> Add New Row
          </button>

          <div>
            <p className="text-slate-600 mb-1.5">Attach File(s) to move order</p>
            <label className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-slate-200 rounded-md hover:bg-slate-50 cursor-pointer">
              <Upload className="w-3.5 h-3.5 text-slate-500" /> Upload File
              <input type="file" className="hidden" />
            </label>
          </div>

          <div className="pt-4 border-t border-slate-200 flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => handleSave('Draft')}
              className="px-4 py-2 rounded-md border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 font-medium cursor-pointer"
            >
              Save as Draft
            </button>
            <button
              type="button"
              onClick={() => handleSave('Completed')}
              className="px-5 py-2 rounded-md bg-[#18b277] hover:bg-[#139b66] text-white font-semibold cursor-pointer"
            >
              Save as Completed
            </button>
            <button
              type="button"
              onClick={() => router.push('/inventory/move-orders')}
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
