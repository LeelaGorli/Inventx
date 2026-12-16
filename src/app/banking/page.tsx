'use client';

import React, { useState } from 'react';
import { CreditCard, Landmark, RefreshCw } from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';
import { PageHeader } from '@/components/ui/PageHeader';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { useAppStore } from '@/context/AppStoreContext';
import { formatDate, formatINR } from '@/lib/format';

export default function BankingPage() {
  const { bankAccounts, bankTransactions, categorizeTransaction, pushToast } = useAppStore();
  const [selectedBankId, setSelectedBankId] = useState<string>('all');

  const txs =
    selectedBankId === 'all'
      ? bankTransactions
      : bankTransactions.filter((t) => t.bankAccountId === selectedBankId);

  return (
    <AppShell>
      <PageHeader
        title="Banking"
        subtitle="Bank feeds, corporate credit cards & automated transaction reconciliation"
        secondaryAction={
          <button
            type="button"
            onClick={() => pushToast({ title: 'Bank Feeds Synced', description: 'HDFC & ICICI feeds updated.', variant: 'info' })}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-slate-200 bg-white hover:bg-slate-50 text-xs font-medium text-slate-700 cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" /> Refresh Feeds
          </button>
        }
      />

      <div className="p-5 space-y-5">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {bankAccounts.map((ba) => (
            <button
              key={ba.id}
              type="button"
              onClick={() => setSelectedBankId((prev) => (prev === ba.id ? 'all' : ba.id))}
              className={`text-left p-4 rounded-xl border transition cursor-pointer ${
                selectedBankId === ba.id
                  ? 'bg-emerald-50/50 border-[#18b277] shadow-xs'
                  : 'bg-white border-slate-200 hover:border-slate-300'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-800">
                  {ba.accountType === 'Bank' ? (
                    <Landmark className="w-4 h-4 text-[#18b277]" />
                  ) : (
                    <CreditCard className="w-4 h-4 text-indigo-600" />
                  )}
                  {ba.accountName}
                </span>
                <span className="text-[11px] font-mono text-slate-400">{ba.accountNumberMasked}</span>
              </div>
              <div className="mt-3 flex items-end justify-between">
                <div>
                  <p className="text-[11px] text-slate-500">Amount in Books</p>
                  <p className="text-lg font-bold text-slate-900">{formatINR(ba.balanceInBooks)}</p>
                </div>
                <span className="px-2 py-0.5 rounded-full bg-amber-50 border border-amber-200 text-amber-800 text-[11px] font-semibold">
                  {ba.uncategorizedCount} Uncategorized
                </span>
              </div>
            </button>
          ))}
        </div>

        <div className="bg-white border border-slate-200 rounded-xl overflow-x-auto shadow-2xs">
          <div className="px-4 py-3 border-b border-slate-200 flex items-center justify-between">
            <h3 className="text-xs font-bold uppercase tracking-wide text-slate-600">
              Bank Feed Transactions ({txs.length})
            </h3>
            {selectedBankId !== 'all' && (
              <button
                type="button"
                onClick={() => setSelectedBankId('all')}
                className="text-xs text-blue-600 hover:underline cursor-pointer"
              >
                Show All Accounts
              </button>
            )}
          </div>
          <table className="w-full text-[13px]">
            <thead className="bg-[#f9fafb] border-b border-slate-200 text-[11px] font-semibold uppercase text-slate-500">
              <tr>
                <th className="text-left px-4 py-3">Date</th>
                <th className="text-left px-4 py-3">Description</th>
                <th className="text-left px-4 py-3">Reference</th>
                <th className="text-left px-4 py-3">Type</th>
                <th className="text-right px-4 py-3">Amount</th>
                <th className="text-left px-4 py-3">Status</th>
                <th className="text-right px-4 py-3">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {txs.map((tx) => (
                <tr key={tx.id} className="hover:bg-slate-50">
                  <td className="px-4 py-3 text-slate-600">{formatDate(tx.date)}</td>
                  <td className="px-4 py-3 font-medium text-slate-800">{tx.description}</td>
                  <td className="px-4 py-3 font-mono text-xs text-slate-500">{tx.reference}</td>
                  <td className="px-4 py-3 text-slate-600">{tx.type}</td>
                  <td
                    className={`px-4 py-3 text-right font-bold ${
                      tx.type === 'Deposit' ? 'text-[#18b277]' : 'text-slate-900'
                    }`}
                  >
                    {tx.type === 'Deposit' ? '+' : '-'}
                    {formatINR(tx.amount)}
                  </td>
                  <td className="px-4 py-3">
                    <StatusBadge status={tx.status} />
                    {tx.matchedWith && (
                      <p className="text-[11px] text-slate-500 mt-0.5">{tx.matchedWith}</p>
                    )}
                  </td>
                  <td className="px-4 py-3 text-right">
                    {tx.status === 'Uncategorized' && (
                      <button
                        type="button"
                        onClick={() =>
                          categorizeTransaction(
                            tx.id,
                            tx.type === 'Deposit' ? 'Customer Advance / Invoice Receipt' : 'Vendor Material Purchase'
                          )
                        }
                        className="px-2.5 py-1 rounded bg-[#18b277] text-white text-[11px] font-semibold hover:bg-[#139b66] cursor-pointer"
                      >
                        Categorize
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </AppShell>
  );
}
