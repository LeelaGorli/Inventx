'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Plus, Trash2, X } from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';
import { useAppStore } from '@/context/AppStoreContext';

export default function NewInventoryAdjustmentPage() {
  const router = useRouter();
  const { items, currentUser, addAdjustment } = useAppStore();

  const [mode, setMode] = useState<'Quantity Adjustment' | 'Value Adjustment'>('Quantity Adjustment');
  const [referenceNumber, setReferenceNumber] = useState('');
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [reason, setReason] = useState('Physical Stock Adjustments');
  const [warehouseName, setWarehouseName] = useState('NexSys Warehouse');
  const [description, setDescription] = useState('');
  const [account, setAccount] = useState('Cost of Goods Sold');

  const [rows, setRows] = useState([
    { itemId: items[0]?.id || '', itemName: items[0]?.name || '', available: items[0]?.stockOnHand || 0, adjusted: 0 },
  ]);

  const handleItemChange = (idx: number, id: string) => {
    const found = items.find((i) => i.id === id);
    if (!found) return;
    setRows((prev) =>
      prev.map((r, i) => (i === idx ? { ...r, itemId: found.id, itemName: found.name, available: found.stockOnHand } : r))
    );
  };

  const handleSave = (status: 'ADJUSTED' | 'DRAFT') => {
    const nowStr = new Date().toLocaleString('en-GB', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    });
    const actor = currentUser?.name || 'Shireesha';
    addAdjustment({
      date,
      mode,
      reason,
      description,
      status,
      referenceNumber: referenceNumber.trim() || `ADJ-${Date.now().toString().slice(-4)}`,
      type: mode === 'Quantity Adjustment' ? 'Quantity' : 'Value',
      createdBy: actor,
      createdTime: nowStr,
      lastModifiedBy: actor,
      lastModifiedTime: nowStr,
      warehouseName,
      itemsCount: rows.length,
    });
    router.push('/inventory/adjustments');
  };

  return (
    <AppShell>
      <div className="bg-white min-h-full flex flex-col">
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
          <h1 className="text-lg font-semibold text-slate-900">New Adjustment</h1>
          <button
            type="button"
            onClick={() => router.push('/inventory/adjustments')}
            className="p-1.5 rounded-md text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 max-w-5xl space-y-5 text-xs flex-1">
          <div className="max-w-xl space-y-4">
            <div className="grid grid-cols-12 items-center gap-3">
              <label className="col-span-12 sm:col-span-4 text-slate-700 font-medium">Mode of adjustment</label>
              <div className="col-span-12 sm:col-span-8 flex flex-col gap-1.5">
                <label className="inline-flex items-center gap-2 cursor-pointer">
                  <input
                    type="radio"
                    checked={mode === 'Quantity Adjustment'}
                    onChange={() => setMode('Quantity Adjustment')}
                  />
                  <span>Quantity Adjustment</span>
                </label>
                <label className="inline-flex items-center gap-2 cursor-pointer">
                  <input
                    type="radio"
                    checked={mode === 'Value Adjustment'}
                    onChange={() => setMode('Value Adjustment')}
                  />
                  <span>Value Adjustment</span>
                </label>
              </div>
            </div>

            <div className="grid grid-cols-12 items-center gap-3">
              <label className="col-span-12 sm:col-span-4 text-slate-700 font-medium">Reference Number</label>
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
              <label className="col-span-12 sm:col-span-4 text-rose-600 font-medium">Date*</label>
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
              <label className="col-span-12 sm:col-span-4 text-rose-600 font-medium">Reason*</label>
              <div className="col-span-12 sm:col-span-8">
                <select
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  className="w-full h-9 px-3 border border-slate-200 rounded-md bg-white"
                >
                  <option value="Physical Stock Adjustments">Physical Stock Adjustments</option>
                  <option value="Internal IPDS adjustment">Internal IPDS adjustment</option>
                  <option value="Damaged Goods">Damaged Goods</option>
                  <option value="Field Return Reconciliation">Field Return Reconciliation</option>
                </select>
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
                  <option value="Hyderabad Main Hub">Hyderabad Main Hub</option>
                  <option value="Bengaluru Depot">Bengaluru Depot</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-12 items-start gap-3">
              <label className="col-span-12 sm:col-span-4 text-slate-700 font-medium pt-2">Description</label>
              <div className="col-span-12 sm:col-span-8">
                <textarea
                  rows={3}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Max. 500 characters"
                  className="w-full p-2.5 border border-slate-200 rounded-md"
                />
              </div>
            </div>

            <div className="grid grid-cols-12 items-center gap-3">
              <label className="col-span-12 sm:col-span-4 text-slate-700 font-medium">Account</label>
              <div className="col-span-12 sm:col-span-8">
                <select
                  value={account}
                  onChange={(e) => setAccount(e.target.value)}
                  className="w-full h-9 px-3 border border-slate-200 rounded-md bg-white"
                >
                  <option value="Cost of Goods Sold">Cost of Goods Sold</option>
                  <option value="Inventory Asset">Inventory Asset</option>
                  <option value="Inventory Shrinkage">Inventory Shrinkage</option>
                </select>
              </div>
            </div>
          </div>

          {/* Item Table matching Screenshot 11 */}
          <div className="pt-4 border-t border-slate-200 space-y-2">
            <h3 className="text-sm font-semibold text-slate-800">Item Table</h3>
            <div className="border border-slate-200 rounded-lg overflow-x-auto">
              <table className="w-full text-xs">
                <thead className="bg-[#f9fafb] border-b border-slate-200 text-[11px] uppercase text-slate-500">
                  <tr>
                    <th className="text-left px-3 py-2.5">Item Details</th>
                    <th className="text-left px-3 py-2.5">Account</th>
                    <th className="text-right px-3 py-2.5">Quantity Available</th>
                    <th className="text-right px-3 py-2.5">New Quantity on Hand</th>
                    <th className="text-right px-3 py-2.5">Quantity Adjusted</th>
                    <th className="w-10" />
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {rows.map((r, idx) => (
                    <tr key={idx}>
                      <td className="p-2.5">
                        <select
                          value={r.itemId}
                          onChange={(e) => handleItemChange(idx, e.target.value)}
                          className="w-full h-8 px-2 border border-slate-200 rounded bg-white"
                        >
                          {items.map((it) => (
                            <option key={it.id} value={it.id}>
                              {it.name}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td className="p-2.5 text-slate-600">{account}</td>
                      <td className="p-2.5 text-right">{r.available.toFixed(2)}</td>
                      <td className="p-2.5 text-right font-semibold">{(r.available + r.adjusted).toFixed(2)}</td>
                      <td className="p-2.5">
                        <input
                          type="number"
                          value={r.adjusted}
                          onChange={(e) =>
                            setRows((prev) =>
                              prev.map((row, i) =>
                                i === idx ? { ...row, adjusted: Number(e.target.value) || 0 } : row
                              )
                            )
                          }
                          placeholder="Eg. +10, -10"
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
                  {
                    itemId: items[0]?.id || '',
                    itemName: items[0]?.name || '',
                    available: items[0]?.stockOnHand || 0,
                    adjusted: 0,
                  },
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
              onClick={() => handleSave('DRAFT')}
              className="px-4 py-2 rounded-md bg-[#18b277] hover:bg-[#139b66] text-white font-semibold cursor-pointer"
            >
              Save as Draft
            </button>
            <button
              type="button"
              onClick={() => handleSave('ADJUSTED')}
              className="px-4 py-2 rounded-md border border-slate-200 bg-white hover:bg-slate-50 text-slate-800 font-medium cursor-pointer"
            >
              Approve and Adjust
            </button>
            <button
              type="button"
              onClick={() => router.push('/inventory/adjustments')}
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
