'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { X } from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';
import { useAppStore } from '@/context/AppStoreContext';

export default function NewRecurringInvoicePage() {
  const router = useRouter();
  const { customers, pushToast } = useAppStore();

  const [customerId, setCustomerId] = useState(customers[0]?.id || 'cust-1');
  const [profileName, setProfileName] = useState('');
  const [repeatEvery, setRepeatEvery] = useState('Month');
  const [startDate, setStartDate] = useState(new Date().toISOString().slice(0, 10));
  const [paymentTerms, setPaymentTerms] = useState('Net 30');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    pushToast({
      title: `Recurring Profile Created: ${profileName || 'Monthly Retainer'}`,
      variant: 'success',
    });
    router.push('/sales/recurring-invoices');
  };

  return (
    <AppShell>
      <div className="bg-white min-h-full flex flex-col">
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
          <h1 className="text-lg font-semibold text-slate-900">New Recurring Invoice</h1>
          <button
            type="button"
            onClick={() => router.push('/sales/recurring-invoices')}
            className="p-1.5 rounded-md text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 max-w-2xl space-y-4 text-xs flex-1">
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
            <label className="col-span-12 sm:col-span-4 text-rose-600 font-medium">Profile Name*</label>
            <div className="col-span-12 sm:col-span-8">
              <input
                type="text"
                required
                value={profileName}
                onChange={(e) => setProfileName(e.target.value)}
                placeholder="e.g., Annual SCADA Maintenance"
                className="w-full h-9 px-3 border border-slate-200 rounded-md"
              />
            </div>
          </div>

          <div className="grid grid-cols-12 items-center gap-3">
            <label className="col-span-12 sm:col-span-4 text-rose-600 font-medium">Repeat Every*</label>
            <div className="col-span-12 sm:col-span-8">
              <select
                value={repeatEvery}
                onChange={(e) => setRepeatEvery(e.target.value)}
                className="w-full h-9 px-3 border border-slate-200 rounded-md bg-white"
              >
                <option value="Week">Week</option>
                <option value="Month">Month</option>
                <option value="Quarter">Quarter</option>
                <option value="Year">Year</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-12 items-center gap-3">
            <label className="col-span-12 sm:col-span-4 text-slate-700 font-medium">Start On</label>
            <div className="col-span-12 sm:col-span-8">
              <input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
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

          <div className="pt-4 border-t border-slate-200 flex items-center gap-2.5">
            <button
              type="submit"
              className="px-5 py-2 rounded-md bg-[#18b277] hover:bg-[#139b66] text-white font-semibold cursor-pointer"
            >
              Save
            </button>
            <button
              type="button"
              onClick={() => router.push('/sales/recurring-invoices')}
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
