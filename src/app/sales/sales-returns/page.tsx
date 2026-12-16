'use client';

import React, { useMemo, useState } from 'react';
import { X } from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';
import { PageHeader } from '@/components/ui/PageHeader';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { MasterDetailShell } from '@/components/ui/MasterDetailShell';
import { useAppStore } from '@/context/AppStoreContext';
import { formatINR } from '@/lib/format';

export default function SalesReturnsPage() {
  const { salesReturns, customers, salesOrders, addSalesReturn } = useAppStore();
  const [newOpen, setNewOpen] = useState(false);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const selected = useMemo(
    () => salesReturns.find((s) => s.id === selectedId) || null,
    [salesReturns, selectedId]
  );

  const [customerName, setCustomerName] = useState(customers[0]?.displayName || '');
  const [salesOrderNumber, setSalesOrderNumber] = useState(salesOrders[0]?.orderNumber || 'SO/NPA/26-27/190');
  const [reason, setReason] = useState('');
  const [amount, setAmount] = useState('12500');

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    addSalesReturn({
      date: new Date().toLocaleDateString('en-GB'),
      rmaNumber: `RMA-2026-00${salesReturns.length + 5}`,
      salesOrderNumber,
      customerName,
      reason: reason || 'Material return from site',
      status: 'Approved',
      refundStatus: 'Pending',
      amount: Number(amount) || 0,
    });
    setReason('');
    setNewOpen(false);
  };

  const listView = (
    <>
      <PageHeader
        title="Sales Returns"
        subtitle="Return Merchandise Authorizations (RMA) & site material returns"
        primaryActionLabel="New Sales Return"
        onPrimaryAction={() => setNewOpen(true)}
      />

      <div className="p-5">
        <div className="bg-white border border-slate-200 rounded-xl overflow-x-auto shadow-2xs">
          <table className="w-full text-[13px]">
            <thead className="bg-[#f9fafb] border-b border-slate-200 text-[11px] font-semibold uppercase text-slate-500">
              <tr>
                <th className="text-left px-4 py-3">Date</th>
                <th className="text-left px-4 py-3">RMA#</th>
                <th className="text-left px-4 py-3">Sales Order#</th>
                <th className="text-left px-4 py-3">Customer Name</th>
                <th className="text-left px-4 py-3">Reason</th>
                <th className="text-left px-4 py-3">Status</th>
                <th className="text-left px-4 py-3">Refund Status</th>
                <th className="text-right px-4 py-3">Amount</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {salesReturns.map((sr) => (
                <tr
                  key={sr.id}
                  onClick={() => setSelectedId(sr.id)}
                  className="hover:bg-slate-50 cursor-pointer"
                >
                  <td className="px-4 py-3 text-slate-600">{sr.date}</td>
                  <td className="px-4 py-3 font-semibold text-blue-600 hover:underline">{sr.rmaNumber}</td>
                  <td className="px-4 py-3 font-mono text-xs">{sr.salesOrderNumber}</td>
                  <td className="px-4 py-3 font-medium text-slate-800">{sr.customerName}</td>
                  <td className="px-4 py-3 text-xs text-slate-600">{sr.reason}</td>
                  <td className="px-4 py-3">
                    <StatusBadge status={sr.status} />
                  </td>
                  <td className="px-4 py-3">
                    <StatusBadge status={sr.refundStatus === 'Pending' ? 'Open' : 'Paid'} />
                  </td>
                  <td className="px-4 py-3 text-right font-semibold">{formatINR(sr.amount)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );

  return (
    <AppShell>
      <MasterDetailShell
        listView={listView}
        selectedItem={selected}
        onSelectItem={(sr) => setSelectedId(sr.id)}
        onCloseDetail={() => setSelectedId(null)}
        items={salesReturns}
        getId={(sr) => sr.id}
        listTitle="Sales Returns"
        onNewClick={() => setNewOpen(true)}
        mapItem={(sr) => ({
          id: sr.id,
          title: sr.rmaNumber,
          rightPrimary: formatINR(sr.amount),
          statusText: sr.status.toUpperCase(),
          statusTone: sr.status === 'Approved' ? 'indigo' : sr.status === 'Closed' ? 'emerald' : 'amber',
          rightSecondary: sr.date,
          subtitle: sr.customerName,
        })}
        detailTitle={(sr) => sr.rmaNumber}
        detailBadge={(sr) => <StatusBadge status={sr.status} />}
        renderDetail={(sr) => (
          <div className="max-w-3xl bg-white border border-slate-200 rounded-xl p-6 space-y-4 text-xs shadow-2xs">
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
              <div>
                <span className="text-slate-400 block">RMA #</span>
                <strong className="text-slate-900">{sr.rmaNumber}</strong>
              </div>
              <div>
                <span className="text-slate-400 block">Sales Order #</span>
                <strong className="font-mono text-slate-900">{sr.salesOrderNumber}</strong>
              </div>
              <div>
                <span className="text-slate-400 block">Return Amount</span>
                <strong className="text-slate-900">{formatINR(sr.amount)}</strong>
              </div>
              <div className="col-span-2">
                <span className="text-slate-400 block">Customer</span>
                <strong className="text-slate-900">{sr.customerName}</strong>
              </div>
              <div>
                <span className="text-slate-400 block">Refund Status</span>
                <StatusBadge status={sr.refundStatus === 'Pending' ? 'Open' : 'Paid'} />
              </div>
            </div>
            <div className="pt-3 border-t border-slate-100">
              <span className="text-slate-400 block mb-1">Return Reason</span>
              <p className="text-slate-700">{sr.reason}</p>
            </div>
          </div>
        )}
      />

      {newOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl max-w-md w-full shadow-2xl border border-slate-200 overflow-hidden">
            <div className="px-5 py-3.5 bg-[#1e233a] text-white flex items-center justify-between">
              <h3 className="text-sm font-semibold">New Sales Return (RMA)</h3>
              <button
                type="button"
                onClick={() => setNewOpen(false)}
                className="p-1 rounded hover:bg-white/10 text-slate-300 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleSave} className="p-5 space-y-3 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Customer</label>
                <select
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  className="w-full h-9 px-2.5 border border-slate-200 rounded-md bg-white"
                >
                  {customers.map((c) => (
                    <option key={c.id} value={c.displayName}>
                      {c.displayName}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Sales Order#</label>
                <select
                  value={salesOrderNumber}
                  onChange={(e) => setSalesOrderNumber(e.target.value)}
                  className="w-full h-9 px-2.5 border border-slate-200 rounded-md bg-white"
                >
                  {salesOrders.map((so) => (
                    <option key={so.id} value={so.orderNumber}>
                      {so.orderNumber}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Return Amount (₹)</label>
                <input
                  type="number"
                  required
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  className="w-full h-9 px-3 border border-slate-200 rounded-md"
                />
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Reason</label>
                <textarea
                  rows={2}
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  className="w-full p-2.5 border border-slate-200 rounded-md"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setNewOpen(false)}
                  className="px-4 py-1.5 rounded border border-slate-200 text-slate-600 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 rounded bg-[#18b277] text-white font-semibold hover:bg-[#139b66] cursor-pointer"
                >
                  Save Return
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </AppShell>
  );
}
