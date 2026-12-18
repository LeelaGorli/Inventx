'use client';

import React from 'react';
import { ExtraWorkStatus } from '@/types';

const STATUS_STYLES: Record<string, string> = {
  // General & Invoice
  Paid: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  Completed: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  Active: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  Accepted: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  Delivered: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  Published: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  Matched: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  Categorized: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  Invoiced: 'bg-blue-50 text-blue-700 border-blue-200',
  Sent: 'bg-sky-50 text-sky-700 border-sky-200',
  'In Progress': 'bg-sky-50 text-sky-700 border-sky-200',
  Confirmed: 'bg-sky-50 text-sky-700 border-sky-200',
  Approved: 'bg-indigo-50 text-indigo-700 border-indigo-200',
  Billable: 'bg-indigo-50 text-indigo-700 border-indigo-200',
  'Partially Paid': 'bg-amber-50 text-amber-700 border-amber-200',
  Open: 'bg-amber-50 text-amber-700 border-amber-200',
  Logged: 'bg-slate-100 text-slate-700 border-slate-200',
  Draft: 'bg-slate-100 text-slate-600 border-slate-200',
  'Non-Billable': 'bg-slate-100 text-slate-600 border-slate-200',
  'On Hold': 'bg-amber-50 text-amber-700 border-amber-200',
  Uncategorized: 'bg-amber-50 text-amber-700 border-amber-200',
  Overdue: 'bg-rose-50 text-rose-700 border-rose-200',
  Declined: 'bg-rose-50 text-rose-700 border-rose-200',
  Inactive: 'bg-slate-100 text-slate-500 border-slate-200',
  Submitted: 'bg-sky-50 text-sky-700 border-sky-200',
  Reviewed: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  'Needs Attention': 'bg-amber-50 text-amber-700 border-amber-200',
};

export function StatusBadge({ status, className = '' }: { status: string; className?: string }) {
  const style = STATUS_STYLES[status] || 'bg-slate-100 text-slate-700 border-slate-200';
  return (
    <span
      className={`inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-medium border whitespace-nowrap ${style} ${className}`}
    >
      {status}
    </span>
  );
}

const EXTRA_WORK_META: Record<ExtraWorkStatus, { label: string; style: string }> = {
  pending_manager: {
    label: 'Pending Manager Approval',
    style: 'bg-cyan-50 text-cyan-700 border-cyan-200',
  },
  manager_rejected: {
    label: 'Declined by Manager',
    style: 'bg-rose-50 text-rose-700 border-rose-200',
  },
  pending_sales: {
    label: 'Pending Sales Pricing',
    style: 'bg-sky-50 text-sky-700 border-sky-200',
  },
  pending_customer: {
    label: 'Pending Customer Approval',
    style: 'bg-amber-50 text-amber-700 border-amber-200',
  },
  customer_approved: {
    label: 'Approved — Ready to Invoice',
    style: 'bg-indigo-50 text-indigo-700 border-indigo-200',
  },
  customer_rejected: {
    label: 'Declined by Customer',
    style: 'bg-rose-50 text-rose-700 border-rose-200',
  },
  invoiced_sent: {
    label: 'Invoiced & Sent to Customer',
    style: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  },
};

export function ExtraWorkStatusBadge({ status }: { status: ExtraWorkStatus }) {
  const meta = EXTRA_WORK_META[status];
  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold border whitespace-nowrap ${meta.style}`}
    >
      <span className="w-1.5 h-1.5 rounded-full bg-current" />
      {meta.label}
    </span>
  );
}
