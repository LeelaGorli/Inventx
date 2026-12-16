'use client';

import React, { useMemo, useState } from 'react';
import { X } from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';
import { PageHeader } from '@/components/ui/PageHeader';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { MasterDetailShell, ZohoDocumentSheet } from '@/components/ui/MasterDetailShell';
import { useAppStore } from '@/context/AppStoreContext';
import { formatDate, formatINR } from '@/lib/format';

export default function BillsPage() {
  const { bills, vendors, addBill, payBill } = useAppStore();
  const [newOpen, setNewOpen] = useState(false);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const selected = useMemo(() => bills.find((b) => b.id === selectedId) || null, [bills, selectedId]);
  const [vendorName, setVendorName] = useState(vendors[0]?.companyName || '');
  const [billNumber, setBillNumber] = useState('');
  const [amount, setAmount] = useState('45000');

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    const amt = Number(amount) || 0;
    addBill({
      billNumber: billNumber.trim() || `BILL-${Date.now().toString().slice(-4)}`,
      vendorName,
      date: new Date().toISOString().slice(0, 10),
      dueDate: new Date(Date.now() + 30 * 86400000).toISOString().slice(0, 10),
      status: 'Open',
      amount: amt,
      balanceDue: amt,
    });
    setBillNumber('');
    setNewOpen(false);
  };

  const listView = (
    <>
      <PageHeader
        title="Bills"
        subtitle="Vendor bills & accounts payable tracking"
        primaryActionLabel="New Bill"
        onPrimaryAction={() => setNewOpen(true)}
      />
      <div className="p-5">
        <div className="bg-white border border-slate-200 rounded-xl overflow-x-auto shadow-2xs">
          <table className="w-full text-[13px]">
            <thead className="bg-[#f9fafb] border-b border-slate-200 text-[11px] font-semibold uppercase text-slate-500">
              <tr>
                <th className="text-left px-4 py-3">Date</th>
                <th className="text-left px-4 py-3">Bill #</th>
                <th className="text-left px-4 py-3">Vendor Name</th>
                <th className="text-left px-4 py-3">Due Date</th>
                <th className="text-left px-4 py-3">Status</th>
                <th className="text-right px-4 py-3">Amount</th>
                <th className="text-right px-4 py-3">Balance Due</th>
                <th className="text-right px-4 py-3">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {bills.map((b) => (
                <tr
                  key={b.id}
                  onClick={() => setSelectedId(b.id)}
                  className="hover:bg-slate-50 cursor-pointer"
                >
                  <td className="px-4 py-3 text-slate-600">{formatDate(b.date)}</td>
                  <td className="px-4 py-3 font-semibold text-blue-600 hover:underline">{b.billNumber}</td>
                  <td className="px-4 py-3 font-medium text-slate-800">{b.vendorName}</td>
                  <td className="px-4 py-3 text-slate-600">{formatDate(b.dueDate)}</td>
                  <td className="px-4 py-3">
                    <StatusBadge status={b.status} />
                  </td>
                  <td className="px-4 py-3 text-right font-semibold">{formatINR(b.amount)}</td>
                  <td className="px-4 py-3 text-right font-semibold">{formatINR(b.balanceDue)}</td>
                  <td className="px-4 py-3 text-right" onClick={(e) => e.stopPropagation()}>
                    {b.balanceDue > 0 && (
                      <button
                        type="button"
                        onClick={() => payBill(b.id)}
                        className="px-2.5 py-1 rounded bg-[#18b277] text-white text-[11px] font-semibold hover:bg-[#139b66] cursor-pointer"
                      >
                        Mark Paid
                      </button>
                    )}
                  </td>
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
        onSelectItem={(b) => setSelectedId(b.id)}
        onCloseDetail={() => setSelectedId(null)}
        items={bills}
        getId={(b) => b.id}
        listTitle="All Vendor Bills"
        onNewClick={() => setNewOpen(true)}
        supportsPdfToggle
        defaultPdfView
        mapItem={(b) => ({
          id: b.id,
          title: b.billNumber,
          rightPrimary: formatINR(b.amount),
          statusText: b.status.toUpperCase(),
          statusTone: b.status === 'Paid' ? 'emerald' : b.status === 'Overdue' ? 'rose' : 'amber',
          rightSecondary: formatDate(b.date),
          subtitle: b.vendorName,
        })}
        detailTitle={(b) => b.billNumber}
        detailBadge={(b) => <StatusBadge status={b.status} />}
        detailActions={(b) =>
          b.balanceDue > 0 ? (
            <button
              type="button"
              onClick={() => payBill(b.id)}
              className="px-3 py-1.5 rounded bg-[#18b277] text-white font-semibold hover:bg-[#139b66] cursor-pointer"
            >
              Mark Bill Paid
            </button>
          ) : null
        }
        renderDetail={(b, isPdf) =>
          isPdf ? (
            <ZohoDocumentSheet
              ribbonLabel={b.status}
              ribbonTone={b.status === 'Paid' ? 'emerald' : b.status === 'Overdue' ? 'rose' : 'amber'}
              documentTitle="VENDOR BILL"
              documentNumber={`Bill# ${b.billNumber}`}
              metaRows={[
                { label: 'Bill Date', value: formatDate(b.date) },
                { label: 'Due Date', value: formatDate(b.dueDate) },
                { label: 'Balance Due', value: formatINR(b.balanceDue) },
              ]}
              leftBlockTitle="Vendor"
              leftBlockLines={[b.vendorName]}
            >
              <div className="border border-slate-200 rounded p-4 text-xs bg-slate-50 flex justify-between items-center">
                <span>Bill Total Amount</span>
                <strong className="text-base text-slate-900">{formatINR(b.amount)}</strong>
              </div>
            </ZohoDocumentSheet>
          ) : (
            <div className="max-w-3xl bg-white border border-slate-200 rounded-xl p-6 space-y-4 text-xs shadow-2xs">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                <div>
                  <span className="text-slate-400 block">Bill #</span>
                  <strong className="text-slate-900">{b.billNumber}</strong>
                </div>
                <div>
                  <span className="text-slate-400 block">Vendor</span>
                  <strong className="text-slate-900">{b.vendorName}</strong>
                </div>
                <div>
                  <span className="text-slate-400 block">Amount</span>
                  <strong className="text-slate-900">{formatINR(b.amount)}</strong>
                </div>
                <div>
                  <span className="text-slate-400 block">Balance Due</span>
                  <strong className="text-rose-600">{formatINR(b.balanceDue)}</strong>
                </div>
              </div>
            </div>
          )
        }
      />

      {newOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl max-w-md w-full shadow-2xl border border-slate-200 overflow-hidden">
            <div className="px-5 py-3.5 bg-[#1e233a] text-white flex items-center justify-between">
              <h3 className="text-sm font-semibold">Record Vendor Bill</h3>
              <button
                type="button"
                onClick={() => setNewOpen(false)}
                className="p-1 rounded hover:bg-white/10 text-slate-300 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleCreate} className="p-5 space-y-3 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Vendor</label>
                <select
                  value={vendorName}
                  onChange={(e) => setVendorName(e.target.value)}
                  className="w-full h-9 px-2.5 border border-slate-200 rounded-md bg-white"
                >
                  {vendors.map((v) => (
                    <option key={v.id} value={v.companyName}>
                      {v.companyName}
                    </option>
                  ))}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Bill #</label>
                  <input
                    type="text"
                    value={billNumber}
                    onChange={(e) => setBillNumber(e.target.value)}
                    placeholder="BILL-2026-991"
                    className="w-full h-9 px-3 border border-slate-200 rounded-md"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Amount (₹)</label>
                  <input
                    type="number"
                    required
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    className="w-full h-9 px-3 border border-slate-200 rounded-md"
                  />
                </div>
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
                  Save Bill
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </AppShell>
  );
}
