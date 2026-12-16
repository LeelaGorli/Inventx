'use client';

import React from 'react';
import Link from 'next/link';
import { CheckCircle2, CreditCard, ShieldCheck, Wallet } from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';
import { PageHeader } from '@/components/ui/PageHeader';
import { formatINR } from '@/lib/format';
import { useAppStore } from '@/context/AppStoreContext';

export default function ZohoPaymentsPage() {
  const { paymentsReceived } = useAppStore();
  const totalCollected = paymentsReceived.reduce((s, p) => s + p.amount, 0);

  return (
    <AppShell>
      <PageHeader
        title="Zoho Payments"
        subtitle="Unified UPI, NEFT, RTGS & Payment Gateway collections for customer invoices"
      />
      <div className="p-5 space-y-5">
        <div className="bg-gradient-to-r from-[#1e233a] to-[#0f3d3e] rounded-xl p-6 text-white flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-1.5">
            <span className="px-2 py-0.5 rounded bg-amber-400 text-slate-950 text-[10px] font-bold uppercase">
              Special Offer · 0% UPI Settlement Fee
            </span>
            <h2 className="text-lg font-bold">Collect Extra Work &amp; Project Invoices Faster</h2>
            <p className="text-xs text-slate-300 max-w-xl">
              Include instant UPI QR &amp; NEFT Virtual Account links on every GST Invoice sent to customers.
            </p>
          </div>
          <Link
            href="/sales/invoices"
            className="px-4 py-2 rounded-md bg-[#18b277] hover:bg-[#139b66] text-white text-xs font-semibold"
          >
            View Customer Invoices
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="bg-white border border-slate-200 rounded-xl p-4 flex items-center gap-3">
            <Wallet className="w-8 h-8 text-[#18b277]" />
            <div>
              <p className="text-xs text-slate-500">Total Collected YTD</p>
              <p className="text-lg font-bold text-slate-900">{formatINR(totalCollected)}</p>
            </div>
          </div>
          <div className="bg-white border border-slate-200 rounded-xl p-4 flex items-center gap-3">
            <CreditCard className="w-8 h-8 text-blue-600" />
            <div>
              <p className="text-xs text-slate-500">Supported Rails</p>
              <p className="text-sm font-bold text-slate-900">UPI · NEFT · RTGS · Cards</p>
            </div>
          </div>
          <div className="bg-white border border-slate-200 rounded-xl p-4 flex items-center gap-3">
            <ShieldCheck className="w-8 h-8 text-emerald-600" />
            <div>
              <p className="text-xs text-slate-500">Auto-Reconciliation</p>
              <p className="text-sm font-bold text-emerald-700 inline-flex items-center gap-1">
                <CheckCircle2 className="w-4 h-4" /> Active
              </p>
            </div>
          </div>
        </div>
      </div>
    </AppShell>
  );
}
