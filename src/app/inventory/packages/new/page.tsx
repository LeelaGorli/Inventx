'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { X } from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';
import { useAppStore } from '@/context/AppStoreContext';

export default function NewPackagePage() {
  const router = useRouter();
  const { customers, salesOrders, packages, addPackage } = useAppStore();

  const [customerName, setCustomerName] = useState(customers[0]?.displayName || '');
  const [salesOrderNumber, setSalesOrderNumber] = useState(salesOrders[0]?.orderNumber || 'SO-2026-041');
  const [packageSlip, setPackageSlip] = useState(() => `PKG-${101 + packages.length}`);
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [packageType, setPackageType] = useState('Standard Box');
  const [netWeight, setNetWeight] = useState('12 kg');
  const [grossWeight, setGrossWeight] = useState('14 kg');
  const [itemCount, setItemCount] = useState('2');
  const [notes, setNotes] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    addPackage({
      packageSlip: packageSlip.trim(),
      date: date.split('-').reverse().join('/'),
      salesOrderNumber,
      customerName,
      itemCount: Number(itemCount) || 1,
      status: 'not_shipped',
      notes,
    });
    router.push('/inventory/packages');
  };

  return (
    <AppShell>
      <div className="bg-white min-h-full flex flex-col">
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
          <h1 className="text-lg font-semibold text-slate-900">New Package</h1>
          <button
            type="button"
            onClick={() => router.push('/inventory/packages')}
            className="p-1.5 rounded-md text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 max-w-4xl space-y-5 text-xs flex-1">
          <div className="max-w-xl space-y-4">
            <div className="grid grid-cols-12 items-center gap-3">
              <label className="col-span-12 sm:col-span-4 text-slate-700 font-medium">Customer Name</label>
              <div className="col-span-12 sm:col-span-8">
                <select
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  className="w-full h-9 px-3 border border-slate-200 rounded-md bg-white"
                >
                  {customers.map((c) => (
                    <option key={c.id} value={c.displayName}>
                      {c.displayName}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-12 items-center gap-3">
              <label className="col-span-12 sm:col-span-4 text-rose-600 font-medium">Sales Order#*</label>
              <div className="col-span-12 sm:col-span-8">
                <select
                  value={salesOrderNumber}
                  onChange={(e) => setSalesOrderNumber(e.target.value)}
                  className="w-full h-9 px-3 border border-slate-200 rounded-md bg-white"
                >
                  {salesOrders.map((so) => (
                    <option key={so.id} value={so.orderNumber}>
                      {so.orderNumber}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          <div className="pt-4 border-t border-slate-200 grid grid-cols-1 sm:grid-cols-2 gap-4 max-w-2xl">
            <div>
              <label className="block text-rose-600 font-medium mb-1">Package Slip*</label>
              <input
                type="text"
                required
                value={packageSlip}
                onChange={(e) => setPackageSlip(e.target.value)}
                className="w-full h-9 px-3 border border-slate-200 rounded-md font-mono"
              />
            </div>
            <div>
              <label className="block text-rose-600 font-medium mb-1">Date*</label>
              <input
                type="date"
                required
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full h-9 px-3 border border-slate-200 rounded-md"
              />
            </div>
            <div>
              <label className="block text-slate-700 font-medium mb-1">Package Type</label>
              <select
                value={packageType}
                onChange={(e) => setPackageType(e.target.value)}
                className="w-full h-9 px-3 border border-slate-200 rounded-md bg-white"
              >
                <option value="Standard Box">Standard Box</option>
                <option value="Wooden Crate (Skid)">Wooden Crate (Skid)</option>
                <option value="Bubble Wrap Parcel">Bubble Wrap Parcel</option>
              </select>
            </div>
            <div>
              <label className="block text-slate-700 font-medium mb-1">Total Items to Pack</label>
              <input
                type="number"
                min={1}
                value={itemCount}
                onChange={(e) => setItemCount(e.target.value)}
                className="w-full h-9 px-3 border border-slate-200 rounded-md"
              />
            </div>
            <div>
              <label className="block text-slate-700 font-medium mb-1">Net Weight</label>
              <input
                type="text"
                value={netWeight}
                onChange={(e) => setNetWeight(e.target.value)}
                className="w-full h-9 px-3 border border-slate-200 rounded-md"
              />
            </div>
            <div>
              <label className="block text-slate-700 font-medium mb-1">Gross Weight</label>
              <input
                type="text"
                value={grossWeight}
                onChange={(e) => setGrossWeight(e.target.value)}
                className="w-full h-9 px-3 border border-slate-200 rounded-md"
              />
            </div>
          </div>

          <div className="max-w-2xl">
            <label className="block text-slate-700 font-medium mb-1">Internal Notes</label>
            <textarea
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full p-2.5 border border-slate-200 rounded-md"
            />
          </div>

          <div className="pt-4 border-t border-slate-200 flex items-center gap-2.5">
            <button
              type="submit"
              className="px-5 py-2 rounded-md bg-[#18b277] hover:bg-[#139b66] text-white font-semibold cursor-pointer"
            >
              Save
            </button>
            <button
              type="button"
              onClick={() => router.push('/inventory/packages')}
              className="px-5 py-2 rounded-md border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 cursor-pointer"
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </AppShell>
  );
}
