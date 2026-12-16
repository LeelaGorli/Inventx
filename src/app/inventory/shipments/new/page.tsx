'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { X } from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';
import { useAppStore } from '@/context/AppStoreContext';

export default function NewShipmentPage() {
  const router = useRouter();
  const { customers, salesOrders, packages, shipments, addShipment } = useAppStore();

  const [customerName, setCustomerName] = useState(customers[0]?.displayName || '');
  const [salesOrderNumber, setSalesOrderNumber] = useState(salesOrders[0]?.orderNumber || 'SO-2026-041');
  const [packageNumber, setPackageNumber] = useState(packages[0]?.packageSlip || 'DC_050');
  const [shipmentOrderNumber, setShipmentOrderNumber] = useState(() => `SHP-${1001 + shipments.length}`);
  const [shipDate, setShipDate] = useState(new Date().toISOString().slice(0, 10));
  const [carrier, setCarrier] = useState('BlueDart Express');
  const [trackingNumber, setTrackingNumber] = useState('');
  const [shippingRate, setShippingRate] = useState('0');
  const [alreadyDelivered, setAlreadyDelivered] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    addShipment({
      date: shipDate.split('-').reverse().join('/'),
      shipmentOrderNumber,
      customerName,
      salesOrderNumber,
      packageNumber,
      carrier,
      trackingNumber,
      status: alreadyDelivered ? 'DELIVERED' : 'IN TRANSIT',
      shippingRate: Number(shippingRate) || 0,
    });
    router.push('/inventory/shipments');
  };

  return (
    <AppShell>
      <div className="bg-white min-h-full flex flex-col">
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
          <h1 className="text-lg font-semibold text-slate-900">New Shipment</h1>
          <div className="flex items-center gap-4">
            <span className="text-xs text-blue-600 font-medium">Switch to carrier shipment</span>
            <button
              type="button"
              onClick={() => router.push('/inventory/shipments')}
              className="p-1.5 rounded-md text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="p-6 max-w-2xl space-y-4 text-xs flex-1">
          <div className="grid grid-cols-12 items-center gap-3">
            <label className="col-span-12 sm:col-span-4 text-slate-700 font-medium">Customer Name</label>
            <div className="col-span-12 sm:col-span-8">
              <select
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                className="w-full h-9 px-3 border border-blue-400 rounded-md bg-white"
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

          <div className="grid grid-cols-12 items-center gap-3">
            <label className="col-span-12 sm:col-span-4 text-rose-600 font-medium">Package#*</label>
            <div className="col-span-12 sm:col-span-8">
              <select
                value={packageNumber}
                onChange={(e) => setPackageNumber(e.target.value)}
                className="w-full h-9 px-3 border border-slate-200 rounded-md bg-white"
              >
                {packages.map((p) => (
                  <option key={p.id} value={p.packageSlip}>
                    {p.packageSlip}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-12 items-center gap-3">
            <label className="col-span-12 sm:col-span-4 text-rose-600 font-medium">Shipment Order#*</label>
            <div className="col-span-12 sm:col-span-8">
              <input
                type="text"
                required
                value={shipmentOrderNumber}
                onChange={(e) => setShipmentOrderNumber(e.target.value)}
                className="w-full h-9 px-3 border border-slate-200 rounded-md font-mono"
              />
            </div>
          </div>

          <div className="grid grid-cols-12 items-center gap-3">
            <label className="col-span-12 sm:col-span-4 text-rose-600 font-medium">Ship Date*</label>
            <div className="col-span-12 sm:col-span-8">
              <input
                type="date"
                required
                value={shipDate}
                onChange={(e) => setShipDate(e.target.value)}
                className="w-full h-9 px-3 border border-slate-200 rounded-md"
              />
            </div>
          </div>

          <div className="grid grid-cols-12 items-center gap-3">
            <label className="col-span-12 sm:col-span-4 text-rose-600 font-medium">Carrier*</label>
            <div className="col-span-12 sm:col-span-8">
              <input
                type="text"
                required
                value={carrier}
                onChange={(e) => setCarrier(e.target.value)}
                className="w-full h-9 px-3 border border-slate-200 rounded-md"
              />
            </div>
          </div>

          <div className="grid grid-cols-12 items-center gap-3">
            <label className="col-span-12 sm:col-span-4 text-slate-700 font-medium">Tracking#</label>
            <div className="col-span-12 sm:col-span-8">
              <input
                type="text"
                value={trackingNumber}
                onChange={(e) => setTrackingNumber(e.target.value)}
                placeholder="AWB / Tracking ID"
                className="w-full h-9 px-3 border border-slate-200 rounded-md"
              />
            </div>
          </div>

          <div className="grid grid-cols-12 items-center gap-3">
            <label className="col-span-12 sm:col-span-4 text-slate-700 font-medium">Shipping Charges (₹)</label>
            <div className="col-span-12 sm:col-span-8">
              <input
                type="number"
                value={shippingRate}
                onChange={(e) => setShippingRate(e.target.value)}
                className="w-full h-9 px-3 border border-slate-200 rounded-md"
              />
            </div>
          </div>

          <label className="flex items-center gap-2 text-slate-700 pt-2 cursor-pointer">
            <input
              type="checkbox"
              checked={alreadyDelivered}
              onChange={(e) => setAlreadyDelivered(e.target.checked)}
            />
            <span>Shipment already delivered</span>
          </label>

          <div className="pt-4 border-t border-slate-200 flex items-center gap-2.5">
            <button
              type="submit"
              className="px-5 py-2 rounded-md bg-[#18b277] hover:bg-[#139b66] text-white font-semibold cursor-pointer"
            >
              Save
            </button>
            <button
              type="button"
              onClick={() => router.push('/inventory/shipments')}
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
