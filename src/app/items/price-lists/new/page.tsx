'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { CheckCircle2, X } from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';
import { useAppStore } from '@/context/AppStoreContext';

export default function NewPriceListPage() {
  const router = useRouter();
  const { addPriceList } = useAppStore();

  const [name, setName] = useState('');
  const [transactionType, setTransactionType] = useState<'Sales' | 'Purchase'>('Sales');
  const [priceListType, setPriceListType] = useState<'All Items' | 'Individual Items'>('All Items');
  const [description, setDescription] = useState('');
  const [adjustmentType, setAdjustmentType] = useState<'Markup' | 'Markdown'>('Markup');
  const [percentage, setPercentage] = useState('5');
  const [roundOffTo, setRoundOffTo] = useState('Never mind');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    addPriceList({
      name: name.trim(),
      transactionType,
      priceListType,
      description,
      adjustmentType,
      percentage: Number(percentage) || 0,
      roundOffTo,
      status: 'Active',
    });
    router.push('/items/price-lists');
  };

  return (
    <AppShell>
      <div className="bg-white min-h-full flex flex-col">
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
          <h1 className="text-lg font-semibold text-slate-900">New Price List</h1>
          <button
            type="button"
            onClick={() => router.push('/items/price-lists')}
            className="p-1.5 rounded-md text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 max-w-3xl space-y-5 text-xs flex-1">
          <div className="grid grid-cols-12 items-center gap-3">
            <label className="col-span-12 sm:col-span-3 text-rose-600 font-medium">Name*</label>
            <div className="col-span-12 sm:col-span-9">
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full h-9 px-3 border border-blue-400 rounded-md focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-12 items-center gap-3">
            <label className="col-span-12 sm:col-span-3 text-slate-700 font-medium">Transaction Type</label>
            <div className="col-span-12 sm:col-span-9 flex items-center gap-6">
              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input
                  type="radio"
                  checked={transactionType === 'Sales'}
                  onChange={() => setTransactionType('Sales')}
                />
                <span>Sales</span>
              </label>
              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input
                  type="radio"
                  checked={transactionType === 'Purchase'}
                  onChange={() => setTransactionType('Purchase')}
                />
                <span>Purchase</span>
              </label>
            </div>
          </div>

          <div className="grid grid-cols-12 items-start gap-3">
            <label className="col-span-12 sm:col-span-3 text-slate-700 font-medium pt-2">Price List Type</label>
            <div className="col-span-12 sm:col-span-9 grid grid-cols-1 sm:grid-cols-2 gap-3">
              {(['All Items', 'Individual Items'] as const).map((mode) => (
                <button
                  key={mode}
                  type="button"
                  onClick={() => setPriceListType(mode)}
                  className={`text-left p-3 rounded-lg border flex items-start gap-2.5 cursor-pointer ${
                    priceListType === mode
                      ? 'border-blue-500 bg-blue-50/40'
                      : 'border-slate-200 hover:border-slate-300'
                  }`}
                >
                  <CheckCircle2
                    className={`w-4 h-4 shrink-0 mt-0.5 ${
                      priceListType === mode ? 'text-blue-600' : 'text-slate-300'
                    }`}
                  />
                  <div>
                    <p className="font-semibold text-slate-800">{mode}</p>
                    <p className="text-[11px] text-slate-500 mt-0.5">
                      {mode === 'All Items'
                        ? 'Mark up or mark down the rates of all items'
                        : 'Customize the rate of each item'}
                    </p>
                  </div>
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-12 items-start gap-3">
            <label className="col-span-12 sm:col-span-3 text-slate-700 font-medium pt-2">Description</label>
            <div className="col-span-12 sm:col-span-9">
              <textarea
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Enter the description"
                className="w-full p-2.5 border border-slate-200 rounded-md"
              />
            </div>
          </div>

          <div className="grid grid-cols-12 items-center gap-3">
            <label className="col-span-12 sm:col-span-3 text-rose-600 font-medium">Percentage*</label>
            <div className="col-span-12 sm:col-span-9 flex">
              <select
                value={adjustmentType}
                onChange={(e) => setAdjustmentType(e.target.value as 'Markup' | 'Markdown')}
                className="h-9 px-3 border border-r-0 border-slate-200 rounded-l-md bg-slate-50"
              >
                <option value="Markup">Markup</option>
                <option value="Markdown">Markdown</option>
              </select>
              <input
                type="number"
                step="any"
                required
                value={percentage}
                onChange={(e) => setPercentage(e.target.value)}
                className="flex-1 h-9 px-3 border border-slate-200"
              />
              <span className="h-9 px-3 border border-l-0 border-slate-200 rounded-r-md bg-slate-50 flex items-center">
                %
              </span>
            </div>
          </div>

          <div className="grid grid-cols-12 items-center gap-3">
            <label className="col-span-12 sm:col-span-3 text-rose-600 font-medium">Round Off To*</label>
            <div className="col-span-12 sm:col-span-9">
              <select
                value={roundOffTo}
                onChange={(e) => setRoundOffTo(e.target.value)}
                className="w-full h-9 px-3 border border-slate-200 rounded-md bg-white"
              >
                <option value="Never mind">Never mind</option>
                <option value="Nearest whole number">Nearest whole number</option>
                <option value="0.99">0.99</option>
                <option value="0.50">0.50</option>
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
              onClick={() => router.push('/items/price-lists')}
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
