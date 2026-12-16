'use client';

import React, { useState } from 'react';
import {
  BarChart3,
  Boxes,
  Clock,
  Download,
  FileCheck2,
  Hammer,
  Receipt,
  ShoppingBag,
  TrendingUp,
} from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';
import { PageHeader } from '@/components/ui/PageHeader';
import { useAppStore } from '@/context/AppStoreContext';
import { formatINR } from '@/lib/format';

type ReportId =
  | 'project_ew'
  | 'pnl'
  | 'balance_sheet'
  | 'sales_customer'
  | 'ar_aging'
  | 'inventory_val'
  | 'gst_summary';

export default function ReportsPage() {
  const { projects, invoices, extraWorkRequests, expenses, bills, customers, items } = useAppStore();
  const [selectedReport, setSelectedReport] = useState<ReportId>('project_ew');

  const totalBaseProjects = projects.reduce((s, p) => s + p.rate, 0);
  const totalExtraWorkApproved = extraWorkRequests
    .filter((r) => r.status === 'customer_approved' || r.status === 'invoiced_sent')
    .reduce((s, r) => s + r.totalAmount, 0);
  const totalInvoiced = invoices.reduce((s, i) => s + i.total, 0);
  const totalExpenses = expenses.reduce((s, e) => s + e.amount, 0) + bills.reduce((s, b) => s + b.amount, 0);

  const reportCategories: {
    group: string;
    reports: { id: ReportId; title: string; icon: React.ComponentType<{ className?: string }> }[];
  }[] = [
    {
      group: 'Projects & Timesheet',
      reports: [{ id: 'project_ew', title: 'Project & Extra Work Revenue', icon: Hammer }],
    },
    {
      group: 'Business Overview',
      reports: [
        { id: 'pnl', title: 'Profit and Loss', icon: TrendingUp },
        { id: 'balance_sheet', title: 'Balance Sheet', icon: BarChart3 },
      ],
    },
    {
      group: 'Sales & Receivables',
      reports: [
        { id: 'sales_customer', title: 'Sales by Customer', icon: Receipt },
        { id: 'ar_aging', title: 'AR Aging Summary', icon: Clock },
      ],
    },
    {
      group: 'Inventory & Taxes',
      reports: [
        { id: 'inventory_val', title: 'Inventory Valuation Summary', icon: Boxes },
        { id: 'gst_summary', title: 'GST Output vs ITC Summary', icon: FileCheck2 },
      ],
    },
  ];

  return (
    <AppShell>
      <PageHeader
        title="Reports Center"
        subtitle="Zoho Books Financial Statements, GST Analytics & Project Extra Work Profitability"
        secondaryAction={
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-slate-200 bg-white hover:bg-slate-50 text-xs font-medium text-slate-700 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" /> Export / Print PDF
          </button>
        }
      />

      <div className="p-5 grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Left Zoho Reports Category Sidebar */}
        <div className="lg:col-span-3 bg-white border border-slate-200 rounded-xl p-4 space-y-4 h-fit">
          {reportCategories.map((cat) => (
            <div key={cat.group}>
              <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400 px-2 mb-1.5">
                {cat.group}
              </p>
              <div className="space-y-1">
                {cat.reports.map((rep) => {
                  const Icon = rep.icon;
                  const active = selectedReport === rep.id;
                  return (
                    <button
                      key={rep.id}
                      type="button"
                      onClick={() => setSelectedReport(rep.id)}
                      className={`w-full text-left px-3 py-2 rounded-lg text-xs font-medium flex items-center gap-2 transition cursor-pointer ${
                        active
                          ? 'bg-[#18b277] text-white font-semibold'
                          : 'text-slate-700 hover:bg-slate-100'
                      }`}
                    >
                      <Icon className="w-3.5 h-3.5 shrink-0" />
                      <span>{rep.title}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>

        {/* Right Interactive Report Content */}
        <div className="lg:col-span-9">
          {selectedReport === 'project_ew' && (
            <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-2xs">
              <div className="px-5 py-4 border-b border-slate-200">
                <h2 className="text-sm font-bold text-slate-900">
                  Project Profitability &amp; Extra Work Uplift
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Base Contract Total: {formatINR(totalBaseProjects)} · Approved Extra Work Uplift:{' '}
                  <strong className="text-[#18b277]">{formatINR(totalExtraWorkApproved)}</strong>
                </p>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-[13px]">
                  <thead className="bg-[#f9fafb] border-b border-slate-200 text-[11px] font-semibold uppercase text-slate-500">
                    <tr>
                      <th className="text-left px-4 py-3">Project Name</th>
                      <th className="text-left px-4 py-3">Customer</th>
                      <th className="text-right px-4 py-3">Base Rate</th>
                      <th className="text-right px-4 py-3">Extra Work Approved</th>
                      <th className="text-right px-4 py-3">Revised Value</th>
                      <th className="text-right px-4 py-3">Hours Logged</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {projects.map((p) => {
                      const ewVal = extraWorkRequests
                        .filter(
                          (r) =>
                            r.projectId === p.id &&
                            (r.status === 'customer_approved' || r.status === 'invoiced_sent')
                        )
                        .reduce((s, r) => s + r.totalAmount, 0);
                      return (
                        <tr key={p.id} className="hover:bg-slate-50">
                          <td className="px-4 py-3 font-semibold text-blue-600">{p.name}</td>
                          <td className="px-4 py-3 text-xs text-slate-700">{p.customerName}</td>
                          <td className="px-4 py-3 text-right">{formatINR(p.rate)}</td>
                          <td className="px-4 py-3 text-right font-semibold text-[#18b277]">
                            {formatINR(ewVal)}
                          </td>
                          <td className="px-4 py-3 text-right font-bold text-slate-900">
                            {formatINR(p.rate + ewVal)}
                          </td>
                          <td className="px-4 py-3 text-right text-slate-600">
                            {p.loggedHours}/{p.budgetHours}h
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {selectedReport === 'pnl' && (
            <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4 text-xs">
              <h2 className="text-base font-bold text-slate-900">Profit &amp; Loss (FY 2026–27 YTD)</h2>
              <div className="divide-y divide-slate-100">
                <div className="py-2.5 flex justify-between font-semibold text-slate-800">
                  <span>Operating Income (Standard Project Invoices)</span>
                  <span>{formatINR(totalInvoiced)}</span>
                </div>
                <div className="py-2.5 flex justify-between font-semibold text-[#18b277]">
                  <span>Approved Extra Work &amp; New Delivery Uplift</span>
                  <span>{formatINR(totalExtraWorkApproved)}</span>
                </div>
                <div className="py-2.5 flex justify-between font-semibold text-rose-700">
                  <span>Less: Vendor Bills &amp; Field Expenses</span>
                  <span>({formatINR(totalExpenses)})</span>
                </div>
                <div className="py-3 flex justify-between text-sm font-bold text-slate-900 bg-slate-50 px-3 rounded-lg">
                  <span>Net Operating Profit</span>
                  <span>{formatINR(totalInvoiced + totalExtraWorkApproved - totalExpenses)}</span>
                </div>
              </div>
            </div>
          )}

          {selectedReport === 'balance_sheet' && (
            <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4 text-xs">
              <h2 className="text-base font-bold text-slate-900">Balance Sheet (As of 15 Dec 2026)</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <p className="font-bold uppercase text-slate-400">Assets</p>
                  <div className="flex justify-between py-1.5 border-b border-slate-100">
                    <span>Cash &amp; Bank Balances</span>
                    <strong>{formatINR(3787800.5)}</strong>
                  </div>
                  <div className="flex justify-between py-1.5 border-b border-slate-100">
                    <span>Accounts Receivable</span>
                    <strong>{formatINR(invoices.reduce((s, i) => s + i.balanceDue, 0))}</strong>
                  </div>
                  <div className="flex justify-between py-1.5 border-b border-slate-100">
                    <span>Inventory Asset</span>
                    <strong>{formatINR(1428400)}</strong>
                  </div>
                </div>
                <div className="space-y-2">
                  <p className="font-bold uppercase text-slate-400">Liabilities &amp; Equity</p>
                  <div className="flex justify-between py-1.5 border-b border-slate-100">
                    <span>Accounts Payable</span>
                    <strong>{formatINR(bills.reduce((s, b) => s + b.balanceDue, 0))}</strong>
                  </div>
                  <div className="flex justify-between py-1.5 border-b border-slate-100">
                    <span>GST Payable</span>
                    <strong>{formatINR(214680)}</strong>
                  </div>
                  <div className="flex justify-between py-1.5 border-b border-slate-100">
                    <span>Share Capital &amp; Retained Earnings</span>
                    <strong>{formatINR(4500000)}</strong>
                  </div>
                </div>
              </div>
            </div>
          )}

          {selectedReport === 'sales_customer' && (
            <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-2xs">
              <div className="px-5 py-4 border-b border-slate-200">
                <h2 className="text-sm font-bold text-slate-900">Sales by Customer</h2>
              </div>
              <div className="overflow-x-auto">
              <table className="w-full text-[13px] min-w-[560px]">
                <thead className="bg-[#f9fafb] border-b border-slate-200 text-[11px] font-semibold uppercase text-slate-500">
                  <tr>
                    <th className="text-left px-4 py-3">Customer Name</th>
                    <th className="text-right px-4 py-3">Invoice Count</th>
                    <th className="text-right px-4 py-3">Total Billed</th>
                    <th className="text-right px-4 py-3">Open Balance</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {customers.map((c) => {
                    const custInvs = invoices.filter((i) => i.customerId === c.id);
                    const total = custInvs.reduce((s, i) => s + i.total, 0);
                    const due = custInvs.reduce((s, i) => s + i.balanceDue, 0);
                    return (
                      <tr key={c.id} className="hover:bg-slate-50">
                        <td className="px-4 py-3 font-semibold text-blue-600">{c.displayName}</td>
                        <td className="px-4 py-3 text-right">{custInvs.length}</td>
                        <td className="px-4 py-3 text-right font-semibold">{formatINR(total)}</td>
                        <td className="px-4 py-3 text-right font-semibold text-amber-700">{formatINR(due)}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
              </div>
            </div>
          )}

          {selectedReport === 'ar_aging' && (
            <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-2xs">
              <div className="px-5 py-4 border-b border-slate-200">
                <h2 className="text-sm font-bold text-slate-900">Accounts Receivable Aging Summary</h2>
              </div>
              <div className="overflow-x-auto">
              <table className="w-full text-[13px] min-w-[560px]">
                <thead className="bg-[#f9fafb] border-b border-slate-200 text-[11px] font-semibold uppercase text-slate-500">
                  <tr>
                    <th className="text-left px-4 py-3">Customer Name</th>
                    <th className="text-right px-4 py-3">Current</th>
                    <th className="text-right px-4 py-3">1-30 Days Overdue</th>
                    <th className="text-right px-4 py-3">Total Receivables</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {customers.map((c) => {
                    const custInvs = invoices.filter((i) => i.customerId === c.id && i.balanceDue > 0);
                    const overdue = custInvs
                      .filter((i) => i.status === 'Overdue')
                      .reduce((s, i) => s + i.balanceDue, 0);
                    const current = custInvs
                      .filter((i) => i.status !== 'Overdue')
                      .reduce((s, i) => s + i.balanceDue, 0);
                    return (
                      <tr key={c.id} className="hover:bg-slate-50">
                        <td className="px-4 py-3 font-semibold text-slate-800">{c.displayName}</td>
                        <td className="px-4 py-3 text-right">{formatINR(current)}</td>
                        <td className="px-4 py-3 text-right text-rose-600 font-semibold">{formatINR(overdue)}</td>
                        <td className="px-4 py-3 text-right font-bold">{formatINR(current + overdue)}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
              </div>
            </div>
          )}

          {selectedReport === 'inventory_val' && (
            <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-2xs">
              <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
                <h2 className="text-sm font-bold text-slate-900">Inventory Valuation Summary</h2>
                <ShoppingBag className="w-4 h-4 text-slate-400" />
              </div>
              <div className="overflow-x-auto">
              <table className="w-full text-[13px] min-w-[540px]">
                <thead className="bg-[#f9fafb] border-b border-slate-200 text-[11px] font-semibold uppercase text-slate-500">
                  <tr>
                    <th className="text-left px-4 py-3">Item Name</th>
                    <th className="text-left px-4 py-3">SKU</th>
                    <th className="text-right px-4 py-3">Stock on Hand</th>
                    <th className="text-right px-4 py-3">Inventory Asset Value</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {items
                    .filter((i) => i.type === 'Goods')
                    .map((i) => (
                      <tr key={i.id} className="hover:bg-slate-50">
                        <td className="px-4 py-3 font-semibold text-blue-600">{i.name}</td>
                        <td className="px-4 py-3 font-mono text-xs">{i.sku}</td>
                        <td className="px-4 py-3 text-right">
                          {i.stockOnHand} {i.unit}
                        </td>
                        <td className="px-4 py-3 text-right font-semibold">
                          {formatINR(i.stockOnHand * i.purchasePrice)}
                        </td>
                      </tr>
                    ))}
                </tbody>
              </table>
              </div>
            </div>
          )}

          {selectedReport === 'gst_summary' && (
            <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4 text-xs">
              <h2 className="text-base font-bold text-slate-900">GST Summary (GSTR-1 vs GSTR-3B)</h2>
              <div className="divide-y divide-slate-100">
                <div className="py-2.5 flex justify-between">
                  <span>Taxable Sales Value (Standard + Extra Work)</span>
                  <strong>{formatINR(invoices.reduce((s, i) => s + i.subtotal, 0))}</strong>
                </div>
                <div className="py-2.5 flex justify-between">
                  <span>Output CGST + SGST</span>
                  <strong>{formatINR(invoices.reduce((s, i) => s + i.cgst + i.sgst, 0))}</strong>
                </div>
                <div className="py-2.5 flex justify-between text-[#18b277]">
                  <span>Input Tax Credit (Eligible Vendor Bills)</span>
                  <strong>{formatINR(bills.reduce((s, b) => s + Math.round(b.amount * 0.1525), 0))}</strong>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </AppShell>
  );
}
