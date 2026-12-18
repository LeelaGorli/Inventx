'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  AlertCircle,
  ArrowRight,
  Building2,
  CheckCircle2,
  Clock,
  FileText,
  Hammer,
  Landmark,
  Plus,
  TrendingUp,
} from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';
import { useAppStore } from '@/context/AppStoreContext';
import { formatINR } from '@/lib/format';
import { CashFlowSvgChart, IncomeExpenseBarChart } from '@/components/ui/Charts';
import { ExtraWorkStatusBadge, StatusBadge } from '@/components/ui/StatusBadge';
import { AddExtraWorkModal } from '@/components/extra-work/AddExtraWorkModal';

export default function HomeDashboardPage() {
  const {
    currentUser,
    invoices,
    bills,
    projects,
    bankAccounts,
    expenses,
    extraWorkRequests,
    accounts,
  } = useAppStore();

  const [activeTab, setActiveTab] = useState<'dashboard' | 'getting_started' | 'recent_updates'>('dashboard');
  const [addExtraOpen, setAddExtraOpen] = useState(false);

  const receivables = useMemo(() => {
    const unpaid = invoices.filter((i) => i.balanceDue > 0);
    const overdue = unpaid.filter((i) => i.status === 'Overdue').reduce((s, i) => s + i.balanceDue, 0);
    const current = unpaid.filter((i) => i.status !== 'Overdue').reduce((s, i) => s + i.balanceDue, 0);
    const total = current + overdue;
    return { current, overdue, total };
  }, [invoices]);

  const payables = useMemo(() => {
    const unpaid = bills.filter((b) => b.balanceDue > 0);
    const overdue = unpaid.filter((b) => b.status === 'Overdue').reduce((s, b) => s + b.balanceDue, 0);
    const current = unpaid.filter((b) => b.status !== 'Overdue').reduce((s, b) => s + b.balanceDue, 0);
    return { current, overdue, total: current + overdue };
  }, [bills]);

  const isFieldEngineer = currentUser?.role === 'field_engineer';
  const pendingManagerCount = extraWorkRequests.filter((r) => r.status === 'pending_manager').length;
  const pendingSalesCount = extraWorkRequests.filter((r) => r.status === 'pending_sales').length;
  const pendingCustomerCount = extraWorkRequests.filter((r) => r.status === 'pending_customer').length;
  const readyToInvoiceCount = extraWorkRequests.filter((r) => r.status === 'customer_approved').length;
  const extraWorkRevenue = extraWorkRequests
    .filter((r) => r.status === 'invoiced_sent')
    .reduce((s, r) => s + r.totalAmount, 0);

  return (
    <AppShell>
      {/* Dashboard Top Sub-header (Zoho Books Home style) */}
      <div className="bg-white border-b border-slate-200 px-6 pt-4">
        <div className="flex flex-wrap items-center justify-between gap-3 pb-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-slate-100 border border-slate-200 flex items-center justify-center text-slate-600">
              <Building2 className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-base font-bold text-slate-900">Hello, {currentUser?.name}</h1>
              <p className="text-xs text-slate-500">
                {currentUser?.organization} · {currentUser?.title}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setAddExtraOpen(true)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-[#18b277] text-[#18b277] hover:bg-emerald-50 text-xs font-semibold cursor-pointer"
            >
              <Hammer className="w-3.5 h-3.5" /> + Add Field Extra Work
            </button>
            <Link
              href="/time-tracking/projects"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-[#18b277] hover:bg-[#139b66] text-white text-xs font-semibold"
            >
              <Clock className="w-3.5 h-3.5" /> View All Projects
            </Link>
          </div>
        </div>

        <div className="flex items-center gap-6 text-xs font-medium">
          {[
            { id: 'dashboard', label: 'Dashboard' },
            { id: 'getting_started', label: 'Getting Started' },
            { id: 'recent_updates', label: 'Recent Updates' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id as typeof activeTab)}
              className={`pb-2.5 border-b-2 transition cursor-pointer ${
                activeTab === tab.id
                  ? 'border-[#18b277] text-slate-900 font-semibold'
                  : 'border-transparent text-slate-500 hover:text-slate-800'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      <div className="p-5 md:p-6 space-y-5 max-w-[1440px] mx-auto">
        {activeTab === 'dashboard' && (
          <>
            {/* LIVE FIELD EXTRA WORK WORKFLOW BANNER */}
            <div className="bg-gradient-to-r from-[#1e233a] via-[#24304e] to-[#134e4a] rounded-xl p-4 text-white shadow-sm flex flex-wrap items-center justify-between gap-4">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="px-2 py-0.5 rounded bg-[#18b277] text-[10px] font-bold uppercase tracking-wider">
                    Field Extra Work Workflow
                  </span>
                  {!isFieldEngineer && (
                    <span className="text-xs text-emerald-200">
                      Billed Extra Work: {formatINR(extraWorkRevenue)}
                    </span>
                  )}
                </div>
                <p className="text-sm font-semibold">
                  {currentUser?.role === 'manager'
                    ? `${pendingManagerCount} Extra Work Request(s) awaiting your Manager approval`
                    : currentUser?.role === 'sales_team'
                    ? `${pendingSalesCount} Extra Work Request(s) awaiting your item pricing`
                    : currentUser?.role === 'customer'
                    ? `${pendingCustomerCount} Extra Work Request(s) awaiting your review & acceptance`
                    : currentUser?.role === 'finance'
                    ? `${readyToInvoiceCount} Customer-Approved Extra Work Request(s) ready for GST Invoicing`
                    : `${pendingManagerCount} pending manager · ${pendingSalesCount} pending sales · ${pendingCustomerCount} pending customer`}
                </p>
              </div>
              <div className="flex items-center gap-2">
                {currentUser?.role !== 'customer' && (
                  <button
                    type="button"
                    onClick={() => setAddExtraOpen(true)}
                    className="px-3 py-1.5 rounded-md bg-white/15 hover:bg-white/25 text-white text-xs font-medium cursor-pointer"
                  >
                    + Add Extra Work
                  </button>
                )}
                <Link
                  href="/time-tracking/extra-work"
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-md bg-[#18b277] hover:bg-[#139b66] text-white text-xs font-semibold"
                >
                  Open Extra Work Queue <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>

            {/* TOP ROW: TOTAL RECEIVABLES & TOTAL PAYABLES */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
              {/* Total Receivables */}
              <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-2xs">
                <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                  <h2 className="text-sm font-semibold text-slate-800">Total Receivables</h2>
                  <Link
                    href="/sales/invoices?new=1"
                    className="inline-flex items-center gap-1 text-xs font-medium text-blue-600 hover:underline"
                  >
                    <Plus className="w-3.5 h-3.5" /> New
                  </Link>
                </div>
                <p className="text-xs text-slate-500 mt-3">
                  Total Unpaid Invoices {formatINR(receivables.total)}
                </p>
                <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden flex mt-2.5">
                  <div
                    style={{
                      width: `${receivables.total ? (receivables.current / receivables.total) * 100 : 60}%`,
                    }}
                    className="bg-sky-400 h-full"
                  />
                  <div
                    style={{
                      width: `${receivables.total ? (receivables.overdue / receivables.total) * 100 : 40}%`,
                    }}
                    className="bg-amber-500 h-full"
                  />
                </div>
                <div className="grid grid-cols-2 gap-4 mt-4 pt-3 border-t border-slate-100">
                  <div>
                    <p className="text-[11px] font-semibold uppercase text-sky-600">Current</p>
                    <p className="text-lg font-bold text-slate-900 mt-0.5">{formatINR(receivables.current)}</p>
                  </div>
                  <div className="border-l border-slate-100 pl-4">
                    <p className="text-[11px] font-semibold uppercase text-amber-600">Overdue</p>
                    <p className="text-lg font-bold text-slate-900 mt-0.5">{formatINR(receivables.overdue)}</p>
                  </div>
                </div>
              </div>

              {/* Total Payables */}
              <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-2xs">
                <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                  <h2 className="text-sm font-semibold text-slate-800">Total Payables</h2>
                  <Link
                    href="/purchases/bills"
                    className="inline-flex items-center gap-1 text-xs font-medium text-blue-600 hover:underline"
                  >
                    <Plus className="w-3.5 h-3.5" /> New
                  </Link>
                </div>
                <p className="text-xs text-slate-500 mt-3">
                  Total Unpaid Bills {formatINR(payables.total)}
                </p>
                <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden flex mt-2.5">
                  <div
                    style={{
                      width: `${payables.total ? (payables.current / payables.total) * 100 : 70}%`,
                    }}
                    className="bg-sky-400 h-full"
                  />
                  <div
                    style={{
                      width: `${payables.total ? (payables.overdue / payables.total) * 100 : 30}%`,
                    }}
                    className="bg-rose-500 h-full"
                  />
                </div>
                <div className="grid grid-cols-2 gap-4 mt-4 pt-3 border-t border-slate-100">
                  <div>
                    <p className="text-[11px] font-semibold uppercase text-sky-600">Current</p>
                    <p className="text-lg font-bold text-slate-900 mt-0.5">{formatINR(payables.current)}</p>
                  </div>
                  <div className="border-l border-slate-100 pl-4">
                    <p className="text-[11px] font-semibold uppercase text-rose-600">Overdue</p>
                    <p className="text-lg font-bold text-slate-900 mt-0.5">{formatINR(payables.overdue)}</p>
                  </div>
                </div>
              </div>
            </div>

            {/* CASH FLOW CARD */}
            <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-2xs">
              <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-100">
                <div>
                  <h2 className="text-sm font-semibold text-slate-800">Cash Flow</h2>
                  <p className="text-[11px] text-slate-500">This Fiscal Year (Apr 2026 - Mar 2027)</p>
                </div>
                <div className="flex flex-wrap items-center gap-4 sm:gap-6 text-xs">
                  <div>
                    <span className="text-slate-500 block">Cash as on 01 Apr 2026</span>
                    <strong className="text-slate-900">{formatINR(1845000)}</strong>
                  </div>
                  <div>
                    <span className="text-emerald-600 block">Incoming</span>
                    <strong className="text-slate-900">{formatINR(5640000)}</strong>
                  </div>
                  <div>
                    <span className="text-rose-600 block">Outgoing</span>
                    <strong className="text-slate-900">{formatINR(3697200)}</strong>
                  </div>
                  <div>
                    <span className="text-blue-600 block">Cash as on 15 Dec 2026</span>
                    <strong className="text-slate-900">{formatINR(3787800.5)}</strong>
                  </div>
                </div>
              </div>
              <div className="pt-3">
                <CashFlowSvgChart />
              </div>
            </div>

            {/* INCOME & EXPENSE + TOP EXPENSES */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
              <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-5 shadow-2xs">
                <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                  <h2 className="text-sm font-semibold text-slate-800">Income and Expense</h2>
                  <span className="text-xs text-slate-500">Last 6 Months · Accrual</span>
                </div>
                <IncomeExpenseBarChart />
                <div className="mt-4 pt-3 border-t border-slate-100 grid grid-cols-2 gap-4 text-xs">
                  <div>
                    <span className="text-slate-500">Total Income</span>
                    <p className="text-base font-bold text-[#18b277]">{formatINR(8920000)}</p>
                  </div>
                  <div>
                    <span className="text-slate-500">Total Expense</span>
                    <p className="text-base font-bold text-orange-600">{formatINR(5020000)}</p>
                  </div>
                </div>
              </div>

              {/* Extra Work & Project Summary */}
              <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-5 shadow-2xs flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                    <h2 className="text-sm font-semibold text-slate-800">
                      Recent Extra Work Requests
                    </h2>
                    <Link
                      href="/time-tracking/extra-work"
                      className="text-xs text-blue-600 hover:underline font-medium"
                    >
                      View All
                    </Link>
                  </div>
                  <div className="divide-y divide-slate-100 mt-1">
                    {extraWorkRequests.slice(0, 4).map((req) => (
                      <Link
                        key={req.id}
                        href="/time-tracking/extra-work"
                        className="py-2.5 flex items-center justify-between gap-3 hover:bg-slate-50 -mx-2 px-2 rounded-md transition"
                      >
                        <div className="min-w-0">
                          <p className="text-xs font-semibold text-slate-800 truncate">
                            {req.requestNumber} · {req.projectName}
                          </p>
                          <p className="text-[11px] text-slate-500 truncate">{req.customerName}</p>
                        </div>
                        <div className="text-right shrink-0 space-y-1">
                          {!isFieldEngineer && (
                            <p className="text-xs font-bold text-slate-800">
                              {req.status === 'pending_manager'
                                ? 'Pending Manager'
                                : req.status === 'pending_sales'
                                ? 'Pending Pricing'
                                : formatINR(req.totalAmount)}
                            </p>
                          )}
                          <ExtraWorkStatusBadge status={req.status} />
                        </div>
                      </Link>
                    ))}
                  </div>
                </div>

                <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-600">
                  <span>Active Projects: {projects.length}</span>
                  <Link href="/time-tracking/projects" className="text-blue-600 font-medium hover:underline">
                    Open Projects &rarr;
                  </Link>
                </div>
              </div>
            </div>

            {/* BOTTOM ROW: BANK & CREDIT CARDS + ACCOUNT WATCHLIST + TOP EXPENSES */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
              {/* Bank & Credit Cards */}
              <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-2xs">
                <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                  <h2 className="text-sm font-semibold text-slate-800 flex items-center gap-2">
                    <Landmark className="w-4 h-4 text-[#18b277]" /> Bank &amp; Credit Cards
                  </h2>
                  <Link href="/banking" className="text-xs text-blue-600 hover:underline">
                    Banking
                  </Link>
                </div>
                <div className="divide-y divide-slate-100 mt-2">
                  {bankAccounts.map((ba) => (
                    <div key={ba.id} className="py-2.5 flex items-center justify-between text-xs">
                      <div>
                        <p className="font-semibold text-slate-800">{ba.accountName}</p>
                        <p className="text-[11px] text-amber-600">
                          {ba.uncategorizedCount} Uncategorized Transactions
                        </p>
                      </div>
                      <p className="font-bold text-slate-900">{formatINR(ba.balanceInBooks)}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Account Watchlist */}
              <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-2xs">
                <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                  <h2 className="text-sm font-semibold text-slate-800 flex items-center gap-2">
                    <TrendingUp className="w-4 h-4 text-blue-600" /> Account Watchlist
                  </h2>
                  <Link href="/accountant" className="text-xs text-blue-600 hover:underline">
                    Chart of Accounts
                  </Link>
                </div>
                <div className="divide-y divide-slate-100 mt-2 text-xs">
                  {accounts.slice(0, 5).map((acc) => (
                    <div key={acc.id} className="py-2.5 flex items-center justify-between">
                      <div>
                        <p className="font-medium text-slate-800">{acc.name}</p>
                        <p className="text-[11px] text-slate-400">
                          {acc.code} · {acc.type}
                        </p>
                      </div>
                      <span className="font-semibold text-slate-800">{formatINR(acc.balance)}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Top Expenses & Projects */}
              <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-2xs">
                <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                  <h2 className="text-sm font-semibold text-slate-800">Top Field Expenses</h2>
                  <Link href="/purchases/expenses" className="text-xs text-blue-600 hover:underline">
                    Expenses
                  </Link>
                </div>
                <div className="divide-y divide-slate-100 mt-2 text-xs">
                  {expenses.map((exp) => (
                    <div key={exp.id} className="py-2.5 flex items-center justify-between gap-2">
                      <div className="min-w-0">
                        <p className="font-medium text-slate-800 truncate">{exp.category}</p>
                        <p className="text-[11px] text-slate-500 truncate">{exp.projectName || exp.vendorName}</p>
                      </div>
                      <div className="text-right shrink-0">
                        <p className="font-semibold text-slate-900">{formatINR(exp.amount)}</p>
                        <StatusBadge status={exp.status} />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </>
        )}

        {activeTab === 'getting_started' && (
          <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-5">
            <div>
              <h2 className="text-base font-bold text-slate-900">
                Welcome to Zoho Books — NEXSYS Field Extra Work &amp; Billing Setup
              </h2>
              <p className="text-xs text-slate-500 mt-1">
                Follow these 4 interactive steps to test the complete Field Engineer &rarr; Customer &rarr; Finance demo.
              </p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
              {[
                {
                  title: '1. Configure Organization & Tax (GSTIN)',
                  desc: 'NEXSYS PROCESS SYSTEMS GSTIN 36AABCN8841L1Z4 and HSN/SAC catalog items are pre-loaded.',
                  done: true,
                  href: '/compliance',
                },
                {
                  title: '2. Field Engineer Adds Extra Work on Project',
                  desc: 'Open Time Tracking -> Projects, pick any project and add Extra Work items & quantities (sent to Manager).',
                  done: true,
                  href: '/time-tracking/projects',
                },
                {
                  title: '3. Manager Approves & Routes to Sales Team',
                  desc: 'Switch to Manager role -> review Field Engineer submission -> approve to forward to Sales Team.',
                  done: extraWorkRequests.some((r) => r.status !== 'pending_manager'),
                  href: '/time-tracking/extra-work',
                },
                {
                  title: '4. Sales Team Adds Item Amounts & Sends to Customer',
                  desc: 'Switch to Sales Team role -> open approved Extra Work request -> add unit rates & send to Customer.',
                  done: extraWorkRequests.some(
                    (r) => r.status !== 'pending_manager' && r.status !== 'pending_sales'
                  ),
                  href: '/time-tracking/extra-work',
                },
                {
                  title: '5. Customer Portal Accepts Extra Work',
                  desc: 'Switch to Customer role from top bar -> review priced extra work request -> click Accept & Approve.',
                  done: extraWorkRequests.some((r) => r.status === 'customer_approved' || r.status === 'invoiced_sent'),
                  href: '/time-tracking/extra-work',
                },
                {
                  title: '6. Finance Generates & Sends GST Invoice',
                  desc: 'Switch to Finance role -> click Generate Invoice & Send to Customer for the approved New Work / Delivery.',
                  done: extraWorkRequests.some((r) => r.status === 'invoiced_sent'),
                  href: '/sales/invoices',
                },
              ].map((step, i) => (
                <Link
                  key={i}
                  href={step.href}
                  className="p-4 border border-slate-200 rounded-xl hover:border-[#18b277] transition flex items-start gap-3"
                >
                  {step.done ? (
                    <CheckCircle2 className="w-5 h-5 text-[#18b277] shrink-0 mt-0.5" />
                  ) : (
                    <AlertCircle className="w-5 h-5 text-amber-500 shrink-0 mt-0.5" />
                  )}
                  <div>
                    <p className="font-semibold text-slate-800">{step.title}</p>
                    <p className="text-slate-600 mt-1">{step.desc}</p>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'recent_updates' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Left Timeline Feed matching Zoho Books Recent Updates */}
            <div className="lg:col-span-8 bg-white border border-slate-200 rounded-xl p-6">
              <div className="relative pl-6 border-l-2 border-slate-200 space-y-8">
                <div className="relative">
                  <span className="w-2.5 h-2.5 rounded-full bg-blue-500 absolute -left-[29px] top-1 ring-4 ring-white" />
                  <p className="text-xs text-slate-400">15 Dec 2026</p>
                  <h3 className="text-base font-bold text-slate-900 mt-1">
                    Field Extra Work Approval &amp; Invoicing Workflow
                  </h3>
                  <p className="text-xs text-slate-600 mt-2 leading-relaxed">
                    Field Engineers can now submit on-site extra work or new delivery items directly from any Project. Customers receive an instant approval alert, and once accepted, Finance is notified to generate and send a GST Tax Invoice.
                  </p>
                </div>

                <div className="relative">
                  <span className="w-2.5 h-2.5 rounded-full bg-white border-2 border-slate-300 absolute -left-[29px] top-1 ring-4 ring-white" />
                  <p className="text-xs text-slate-400">29 Oct 2026</p>
                  <h3 className="text-base font-bold text-slate-900 mt-1">
                    Reporting Tags Support for Sales Returns, and Assemblies
                  </h3>
                  <p className="text-xs text-slate-600 mt-2 leading-relaxed">
                    Sales Returns carry over transaction-level and item-level tags from the original Sales Order. Assemblies support tags at both the transaction and component levels, including those created through Quick Assemble.
                  </p>
                </div>

                <div className="relative">
                  <span className="w-2.5 h-2.5 rounded-full bg-white border-2 border-slate-300 absolute -left-[29px] top-1 ring-4 ring-white" />
                  <p className="text-xs text-slate-400">29 Oct 2026</p>
                  <h3 className="text-base font-bold text-slate-900 mt-1">
                    Approval Workflow for Move Orders
                  </h3>
                  <p className="text-xs text-slate-600 mt-2 leading-relaxed">
                    Move Orders now support an approval workflow, with Pending Approval, Approved, and Rejected statuses to track progress across warehouses and field hubs.
                  </p>
                </div>
              </div>
            </div>

            {/* Right Help Resources & Video Tutorials Sidebar */}
            <div className="lg:col-span-4 space-y-4">
              <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-2xs">
                <div className="h-24 bg-gradient-to-br from-slate-100 to-blue-50 flex items-center justify-center border-b border-slate-100">
                  <FileText className="w-10 h-10 text-blue-500/70" />
                </div>
                <div className="p-5 space-y-2.5">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-blue-600">
                    Help Resources
                  </p>
                  <h4 className="text-sm font-bold text-slate-900">
                    Want to understand how Zoho Books works?
                  </h4>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    Read our help resources to understand Zoho Books in-depth and make the most of every module.
                  </p>
                  <div className="pt-1 flex items-center gap-3">
                    <Link
                      href="/time-tracking/extra-work"
                      className="px-3.5 py-1.5 rounded bg-[#18b277] hover:bg-[#139b66] text-white text-xs font-semibold"
                    >
                      Open Workflow Guide
                    </Link>
                    <Link href="/reports" className="text-xs text-blue-600 hover:underline">
                      Reports
                    </Link>
                  </div>
                </div>
              </div>

              <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-2 shadow-2xs">
                <p className="text-[11px] font-bold uppercase tracking-wider text-rose-500">
                  Video Tutorials
                </p>
                <p className="text-xs text-slate-600">
                  Walk through Projects, Field Extra Work Approvals, Inventory Assemblies, and GST Invoicing.
                </p>
                <Link
                  href="/time-tracking/projects"
                  className="inline-block text-xs font-medium text-blue-600 hover:underline"
                >
                  Explore Projects Module &rarr;
                </Link>
              </div>
            </div>
          </div>
        )}
      </div>

      <AddExtraWorkModal open={addExtraOpen} onClose={() => setAddExtraOpen(false)} />
    </AppShell>
  );
}
