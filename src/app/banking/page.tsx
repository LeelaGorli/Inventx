'use client';

import React, { useMemo, useState } from 'react';
import {
  Building2,
  Calendar,
  ChevronDown,
  ChevronUp,
  CreditCard,
  FileText,
  Landmark,
  MoreHorizontal,
  Plus,
  RefreshCw,
  Search,
  Sparkles,
  TrendingUp,
  Wallet,
  X,
} from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';
import { BankingBalanceTrendChart } from '@/components/ui/Charts';
import { MasterDetailShell } from '@/components/ui/MasterDetailShell';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { useAppStore } from '@/context/AppStoreContext';
import { formatDate, formatINR } from '@/lib/format';
import { BankAccount } from '@/types';

const PARTNER_BANKS = [
  { name: 'ICICI Bank', badge: 'bg-orange-600 text-white', short: 'ICICI Bank' },
  { name: 'Standard Chartered', badge: 'bg-emerald-700 text-white', short: 'Standard Chartered' },
  { name: 'HSBC', badge: 'bg-rose-600 text-white', short: 'HSBC' },
  { name: 'Kotak', badge: 'bg-red-700 text-white', short: 'kotak' },
  { name: 'SBI', badge: 'bg-sky-600 text-white', short: 'SBI' },
  { name: 'AXIS BANK', badge: 'bg-fuchsia-900 text-white', short: 'AXIS BANK' },
];

const SUPPORTED_BANKS = [
  { name: 'PayPal', iconColor: 'text-blue-700', isCreditCard: false },
  { name: 'ICICI Bank (India)', iconColor: 'text-orange-600', isCreditCard: false },
  { name: 'State Bank of India (India) - Banking', iconColor: 'text-sky-600', isCreditCard: false },
  { name: 'Kotak Mahindra Bank (India)', iconColor: 'text-red-600', isCreditCard: false },
  { name: 'Axis Bank (India)', iconColor: 'text-fuchsia-800', isCreditCard: false },
  { name: 'IndusInd Bank (India)', iconColor: 'text-amber-700', isCreditCard: false },
  { name: 'State Bank of India Credit Cards (India)', iconColor: 'text-sky-600', isCreditCard: true },
  { name: 'American Express Cards (India)', iconColor: 'text-cyan-700', isCreditCard: true },
  { name: 'Standard Chartered Bank (India) - Credit Card', iconColor: 'text-emerald-700', isCreditCard: true },
];

export default function BankingPage() {
  const { bankAccounts, bankTransactions, categorizeTransaction, addBankAccount, pushToast } = useAppStore();

  const [subView, setSubView] = useState<'overview' | 'connect'>('overview');
  const [accountScope, setAccountScope] = useState<'All Accounts' | 'Bank' | 'Credit Card'>('All Accounts');
  const [activeFilter, setActiveFilter] = useState<'Active Accounts' | 'All Accounts' | 'Has Uncategorized'>(
    'Active Accounts'
  );
  const [dateRange, setDateRange] = useState<'Last 30 days' | 'Last 90 days' | 'This Fiscal Year'>('Last 30 days');
  const [showChart, setShowChart] = useState(true);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');

  // Selected Bank Account for Zoho Books Master-Detail Split View
  const [selectedAccountId, setSelectedAccountId] = useState<string | null>(null);

  // Manual Add Account Modal & Transaction Rules Modal
  const [manualModalOpen, setManualModalOpen] = useState(false);
  const [rulesModalOpen, setRulesModalOpen] = useState(false);
  const [accName, setAccName] = useState('');
  const [accType, setAccType] = useState<BankAccount['accountType']>('Bank');
  const [bankName, setBankName] = useState('HDFC Bank');
  const [accCode, setAccCode] = useState('1015');
  const [accNumber, setAccNumber] = useState('XXXX-4829');
  const [openingBalance, setOpeningBalance] = useState('250000');

  const scopedAccounts = useMemo(() => {
    return bankAccounts.filter((ba) => {
      if (accountScope !== 'All Accounts' && ba.accountType !== accountScope) return false;
      if (activeFilter === 'Has Uncategorized' && ba.uncategorizedCount === 0) return false;
      const q = searchTerm.trim().toLowerCase();
      if (q) {
        return (
          ba.accountName.toLowerCase().includes(q) ||
          ba.bankName.toLowerCase().includes(q) ||
          ba.accountNumberMasked.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [accountScope, activeFilter, bankAccounts, searchTerm]);

  const totalBankBalance = useMemo(
    () =>
      bankAccounts
        .filter((b) =>
          accountScope === 'All Accounts' ? b.accountType === 'Bank' : b.accountType === accountScope
        )
        .reduce((s, b) => s + b.balanceInBooks, 0),
    [accountScope, bankAccounts]
  );

  const cashInHand = 3674.13;

  const selectedAccount = useMemo(
    () => bankAccounts.find((b) => b.id === selectedAccountId) || null,
    [bankAccounts, selectedAccountId]
  );

  const handleManualAddAccount = (e: React.FormEvent) => {
    e.preventDefault();
    if (!accName.trim()) return;
    const bal = Number(openingBalance) || 0;
    addBankAccount({
      accountName: accName.trim(),
      accountType: accType,
      accountCode: accCode.trim() || '1019',
      bankName: bankName.trim() || 'Bank',
      accountNumberMasked: accNumber.trim() || 'XXXX-0000',
      balanceInBooks: bal,
      balanceInBank: bal,
      uncategorizedCount: 0,
      lastSynced: 'Just now',
    });
    setAccName('');
    setManualModalOpen(false);
    setSubView('overview');
  };

  // SCREENSHOT 3: Connect and Add Your Bank Accounts or Credit Cards View
  if (subView === 'connect') {
    return (
      <AppShell>
        <div className="min-h-full bg-white">
          <div className="max-w-5xl mx-auto px-6 py-6 space-y-6">
            {/* Header */}
            <div className="flex items-start justify-between gap-4">
              <div>
                <h1 className="text-lg font-semibold text-slate-900 flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-amber-500" />
                  Connect and Add Your Bank Accounts or Credit Cards
                </h1>
                <p className="text-xs text-slate-500 mt-1">
                  Connect your bank accounts to fetch the bank feeds using one of our third-party bank feeds service providers. Or, you can add your bank accounts manually and import bank feeds.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSubView('overview')}
                title="Close"
                className="p-1.5 rounded-md text-slate-400 hover:text-rose-600 hover:bg-rose-50 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Partner Banks Row */}
            <div className="flex flex-wrap items-center gap-3 py-2">
              <span className="text-xs font-medium text-slate-700 max-w-[130px] leading-snug">
                Partner Banks Fetch feeds directly
              </span>
              <div className="flex flex-wrap items-center gap-2.5">
                {PARTNER_BANKS.map((pb) => (
                  <button
                    key={pb.name}
                    type="button"
                    onClick={() =>
                      pushToast({
                        title: `Direct Feed Handshake: ${pb.name}`,
                        description: 'Redirecting to partner OAuth consent (demo mode). Or use Add Account manually below.',
                        variant: 'info',
                      })
                    }
                    className={`px-3.5 py-2 rounded border border-slate-200 text-xs font-bold shadow-2xs hover:opacity-90 cursor-pointer ${pb.badge}`}
                  >
                    {pb.short}
                  </button>
                ))}
              </div>
            </div>

            {/* Automatic Bank Feeds Supported Banks */}
            <div className="border border-slate-200 rounded-xl p-5 bg-white space-y-4 shadow-2xs">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-sm font-semibold text-slate-900">
                    Automatic Bank Feeds Supported Banks
                  </h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Connect your bank accounts and fetch the bank feeds using one of our third-party bank feeds service providers.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    pushToast({
                      title: 'Select a bank below to connect',
                      description: 'Or click Add Account manually to register a new bank immediately.',
                      variant: 'info',
                    })
                  }
                  className="px-3.5 py-1.5 rounded bg-[#18b277] hover:bg-[#139b66] text-white text-xs font-semibold shadow-2xs cursor-pointer"
                >
                  Connect Now
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {SUPPORTED_BANKS.map((bank) => (
                  <button
                    key={bank.name}
                    type="button"
                    onClick={() => {
                      setBankName(bank.name.replace(' (India)', ''));
                      setAccName(bank.name.replace(' (India)', ''));
                      setAccType(bank.isCreditCard ? 'Credit Card' : 'Bank');
                      setManualModalOpen(true);
                    }}
                    className="flex items-center justify-between gap-2 px-3.5 py-3 rounded-lg border border-slate-200 bg-white hover:border-[#18b277] hover:bg-emerald-50/20 text-left transition cursor-pointer"
                  >
                    <span className="flex items-center gap-2.5 min-w-0">
                      <Landmark className={`w-4 h-4 shrink-0 ${bank.iconColor}`} />
                      <span className="text-xs font-medium text-slate-700 truncate">{bank.name}</span>
                    </span>
                    {bank.isCreditCard && (
                      <span className="w-5 h-5 rounded-full bg-sky-100 text-sky-700 text-[10px] font-bold flex items-center justify-center shrink-0">
                        C
                      </span>
                    )}
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-1.5 text-[11px] text-slate-500 pt-1">
                <span className="w-4 h-4 rounded-full bg-sky-100 text-sky-700 text-[10px] font-bold inline-flex items-center justify-center">
                  C
                </span>
                <span>&rarr; Credit Card</span>
              </div>
            </div>

            {/* Add bank or credit card account manually */}
            <div className="border border-slate-200 rounded-xl p-5 bg-white flex flex-wrap items-center justify-between gap-4 shadow-2xs">
              <div className="flex items-start gap-3">
                <div className="w-9 h-9 rounded-lg bg-sky-50 text-sky-600 flex items-center justify-center shrink-0">
                  <FileText className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-slate-900">
                    Add bank or credit card account manually
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Unable to connect your bank or credit card account using our Service Provider? Add the accounts manually using your account details.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setManualModalOpen(true)}
                className="px-4 py-1.5 rounded border border-slate-300 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 cursor-pointer"
              >
                Add Account
              </button>
            </div>
          </div>
        </div>

        {/* Manual Add Account Modal */}
        {manualModalOpen && (
          <div className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4">
            <div className="bg-white rounded-xl max-w-md w-full shadow-2xl border border-slate-200 overflow-hidden">
              <div className="px-5 py-3.5 bg-[#1e233a] text-white flex items-center justify-between">
                <h3 className="text-sm font-semibold">Add Bank / Credit Card Account</h3>
                <button
                  type="button"
                  onClick={() => setManualModalOpen(false)}
                  className="p-1 rounded hover:bg-white/10 text-slate-300 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <form onSubmit={handleManualAddAccount} className="p-5 space-y-3 text-xs">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">Account Type</label>
                    <select
                      value={accType}
                      onChange={(e) => setAccType(e.target.value as BankAccount['accountType'])}
                      className="w-full h-9 px-2.5 border border-slate-200 rounded-md bg-white"
                    >
                      <option value="Bank">Bank</option>
                      <option value="Credit Card">Credit Card</option>
                    </select>
                  </div>
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">Account Code</label>
                    <input
                      type="text"
                      value={accCode}
                      onChange={(e) => setAccCode(e.target.value)}
                      className="w-full h-9 px-3 border border-slate-200 rounded-md font-mono"
                    />
                  </div>
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Account Name *</label>
                  <input
                    type="text"
                    required
                    value={accName}
                    onChange={(e) => setAccName(e.target.value)}
                    placeholder="e.g., HDFC Bank — Operations A/c"
                    className="w-full h-9 px-3 border border-slate-200 rounded-md"
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">Bank Name</label>
                    <input
                      type="text"
                      value={bankName}
                      onChange={(e) => setBankName(e.target.value)}
                      className="w-full h-9 px-3 border border-slate-200 rounded-md"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">Account Number</label>
                    <input
                      type="text"
                      value={accNumber}
                      onChange={(e) => setAccNumber(e.target.value)}
                      className="w-full h-9 px-3 border border-slate-200 rounded-md font-mono"
                    />
                  </div>
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Opening Balance (₹)</label>
                  <input
                    type="number"
                    step="any"
                    required
                    value={openingBalance}
                    onChange={(e) => setOpeningBalance(e.target.value)}
                    className="w-full h-9 px-3 border border-slate-200 rounded-md"
                  />
                </div>
                <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => setManualModalOpen(false)}
                    className="px-4 py-1.5 rounded border border-slate-200 text-slate-600 cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-1.5 rounded bg-[#18b277] text-white font-semibold hover:bg-[#139b66] cursor-pointer"
                  >
                    Save Account
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </AppShell>
    );
  }

  // SCREENSHOT 1 & 2: Banking Overview
  const listView = (
    <>
      {/* Top Header Bar */}
      <div className="bg-white border-b border-slate-200 px-6 py-3.5 flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-[17px] font-semibold text-slate-900">Banking Overview</h1>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setSubView('connect')}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-md bg-[#18b277] hover:bg-[#139b66] text-white text-xs font-semibold shadow-2xs cursor-pointer"
          >
            Add Bank Account or Credit Card
          </button>
          <button
            type="button"
            onClick={() => setRulesModalOpen(true)}
            className="px-3 py-1.5 rounded-md border border-slate-200 bg-white hover:bg-slate-50 text-xs font-medium text-slate-700 cursor-pointer"
          >
            Manage Transaction Rules
          </button>
          <button
            type="button"
            onClick={() =>
              pushToast({
                title: 'Bank Feeds Synced',
                description: 'All linked HDFC & ICICI feeds are up to date.',
                variant: 'info',
              })
            }
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md border border-slate-200 bg-white hover:bg-slate-50 text-xs font-medium text-slate-700 cursor-pointer"
          >
            <span>More</span>
            <ChevronDown className="w-3.5 h-3.5 text-slate-500" />
          </button>
        </div>
      </div>

      <div className="p-5 md:p-6 space-y-6 max-w-6xl">
        {/* All Accounts + Balance Summary + Trend Chart Card */}
        <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-2xs space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="relative inline-flex items-center">
              <select
                value={accountScope}
                onChange={(e) => setAccountScope(e.target.value as typeof accountScope)}
                className="appearance-none bg-transparent pr-6 py-1 text-sm font-semibold text-slate-900 cursor-pointer focus:outline-none"
              >
                <option value="All Accounts">All Accounts</option>
                <option value="Bank">Bank Accounts</option>
                <option value="Credit Card">Credit Cards</option>
              </select>
              <ChevronDown className="w-3.5 h-3.5 text-blue-600 -ml-5 pointer-events-none" />
            </div>

            <div className="inline-flex items-center gap-1.5 text-xs text-slate-600 border border-slate-200 rounded-md px-2.5 py-1 bg-slate-50">
              <Calendar className="w-3.5 h-3.5 text-slate-400" />
              <select
                value={dateRange}
                onChange={(e) => setDateRange(e.target.value as typeof dateRange)}
                className="bg-transparent text-xs font-medium text-slate-700 focus:outline-none cursor-pointer"
              >
                <option value="Last 30 days">Last 30 days</option>
                <option value="Last 90 days">Last 90 days</option>
                <option value="This Fiscal Year">This Fiscal Year</option>
              </select>
            </div>
          </div>

          {/* Cash In Hand & Bank Balance Chips */}
          <div className="flex flex-wrap items-center gap-8 pt-1">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-slate-100 border border-slate-200 text-slate-500 flex items-center justify-center">
                <Wallet className="w-4 h-4" />
              </div>
              <div>
                <p className="text-[11px] text-slate-500">Cash In Hand</p>
                <p className="text-[15px] font-bold text-slate-900 tabular-nums">{formatINR(cashInHand)}</p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-emerald-50 border border-emerald-200 text-[#18b277] flex items-center justify-center">
                <Landmark className="w-4 h-4" />
              </div>
              <div>
                <p className="text-[11px] text-slate-500">Bank Balance</p>
                <p className="text-[15px] font-bold text-slate-900 tabular-nums">
                  {formatINR(totalBankBalance)}
                </p>
              </div>
            </div>
          </div>

          {/* Hide/Show Chart Toggle */}
          <div>
            <button
              type="button"
              onClick={() => setShowChart((s) => !s)}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-blue-600 hover:underline cursor-pointer"
            >
              <TrendingUp className="w-3.5 h-3.5" />
              <span>{showChart ? 'Hide Chart' : 'Show Chart'}</span>
              {showChart ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
            </button>
          </div>

          {showChart && <BankingBalanceTrendChart range={dateRange} />}
        </div>

        {/* Active Accounts Table */}
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="relative inline-flex items-center">
              <select
                value={activeFilter}
                onChange={(e) => setActiveFilter(e.target.value as typeof activeFilter)}
                className="appearance-none bg-transparent pr-6 py-1 text-sm font-semibold text-slate-900 cursor-pointer focus:outline-none"
              >
                <option value="Active Accounts">Active Accounts</option>
                <option value="All Accounts">All Accounts</option>
                <option value="Has Uncategorized">With Uncategorized Transactions</option>
              </select>
              <ChevronDown className="w-3.5 h-3.5 text-blue-600 -ml-5 pointer-events-none" />
            </div>

            {searchOpen && (
              <input
                type="text"
                autoFocus
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search accounts..."
                className="h-7 px-2.5 text-xs border border-slate-200 rounded bg-white focus:outline-none focus:border-blue-500"
              />
            )}
          </div>

          {/* Mobile Account Cards */}
          <div className="md:hidden space-y-2.5">
            {scopedAccounts.length === 0 ? (
              <div className="bg-white border border-slate-200 rounded-xl p-8 text-center text-xs text-slate-400">
                There are no accounts matching this filter.
              </div>
            ) : (
              scopedAccounts.map((ba) => (
                <div
                  key={ba.id}
                  onClick={() => setSelectedAccountId(ba.id)}
                  className="bg-white border border-slate-200 rounded-xl p-4 shadow-2xs space-y-2 cursor-pointer active:bg-slate-50"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-blue-600 truncate">{ba.accountName}</p>
                      <p className="text-[11px] text-slate-400 font-mono">
                        {ba.bankName} · {ba.accountNumberMasked}
                      </p>
                    </div>
                    <span className="text-xs font-bold text-slate-900 shrink-0">
                      {formatINR(ba.balanceInBooks)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-[11px] pt-1.5 border-t border-slate-100">
                    <span className="text-slate-500">Bank: {formatINR(ba.balanceInBank)}</span>
                    {ba.uncategorizedCount > 0 ? (
                      <span className="px-2 py-0.5 rounded-full bg-amber-50 border border-amber-200 text-amber-800 font-semibold">
                        {ba.uncategorizedCount} Uncategorized
                      </span>
                    ) : (
                      <span className="text-emerald-700 font-medium">All Matched</span>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Desktop Table */}
          <div className="hidden md:block bg-white border border-slate-200 rounded-xl overflow-x-auto shadow-2xs">
            <table className="w-full text-[12.5px]">
              <thead className="bg-[#f9fafb] border-b border-slate-200 text-[10.5px] font-semibold uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="text-left px-4 py-3">Account Details</th>
                  <th className="text-center px-4 py-3">Uncategorized</th>
                  <th className="text-center px-4 py-3">Pending Checks</th>
                  <th className="text-right px-4 py-3">Amount in Bank</th>
                  <th className="text-right px-4 py-3">Amount in Zoho Books</th>
                  <th className="text-right px-4 py-3 w-10">
                    <button
                      type="button"
                      onClick={() => setSearchOpen((v) => !v)}
                      title="Search Accounts"
                      className="text-slate-400 hover:text-slate-700 cursor-pointer"
                    >
                      <Search className="w-3.5 h-3.5 inline" />
                    </button>
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {scopedAccounts.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-4 py-12 text-center text-xs text-slate-400">
                      There are no accounts matching this filter.
                    </td>
                  </tr>
                ) : (
                  scopedAccounts.map((ba) => (
                    <tr
                      key={ba.id}
                      onClick={() => setSelectedAccountId(ba.id)}
                      className="hover:bg-slate-50/90 cursor-pointer transition group"
                    >
                      <td className="px-4 py-3.5">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-lg bg-slate-100 border border-slate-200 flex items-center justify-center text-slate-600 shrink-0">
                            {ba.accountType === 'Bank' ? (
                              <Building2 className="w-4 h-4 text-[#18b277]" />
                            ) : (
                              <CreditCard className="w-4 h-4 text-indigo-600" />
                            )}
                          </div>
                          <div>
                            <p className="font-semibold text-blue-600 group-hover:underline">
                              {ba.accountName}
                            </p>
                            <p className="text-[11px] text-slate-400 font-mono">
                              {ba.bankName} · {ba.accountNumberMasked}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3.5 text-center">
                        {ba.uncategorizedCount > 0 ? (
                          <span className="px-2.5 py-0.5 rounded-full bg-amber-50 border border-amber-200 text-amber-800 text-[11px] font-semibold">
                            {ba.uncategorizedCount} Uncategorized
                          </span>
                        ) : (
                          <span className="text-xs text-emerald-700 font-medium">All Matched</span>
                        )}
                      </td>
                      <td className="px-4 py-3.5 text-center text-slate-500">0</td>
                      <td className="px-4 py-3.5 text-right font-medium text-slate-800 tabular-nums">
                        {formatINR(ba.balanceInBank)}
                      </td>
                      <td className="px-4 py-3.5 text-right font-semibold text-slate-900 tabular-nums">
                        {formatINR(ba.balanceInBooks)}
                      </td>
                      <td className="px-4 py-3.5 text-right text-slate-400">
                        <MoreHorizontal className="w-4 h-4 inline" />
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Bottom Working Capital Loan Banner (Matches Screenshot 2) */}
        <div className="bg-[#f4f8fe] border border-slate-200 rounded-xl p-5 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-emerald-100/80 border border-emerald-200 flex items-center justify-center text-[#18b277] shrink-0">
              <Wallet className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-900">Need cash? Apply for a loan</h3>
              <p className="text-xs text-slate-600 mt-0.5 max-w-lg">
                Zoho Books has partnered with a few banks that can provide a loan for you to meet your working capital requirements.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() =>
              pushToast({
                title: 'Working Capital Pre-Qualification',
                description: 'NEXSYS PROCESS SYSTEMS is pre-eligible based on verified receivables.',
                variant: 'info',
              })
            }
            className="px-4 py-2 rounded-md bg-[#18b277] hover:bg-[#139b66] text-white text-xs font-semibold shadow-2xs cursor-pointer"
          >
            Apply for Loan
          </button>
        </div>
      </div>

      {/* Transaction Rules Modal */}
      {rulesModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl max-w-lg w-full shadow-2xl border border-slate-200 overflow-hidden">
            <div className="px-5 py-3.5 bg-[#1e233a] text-white flex items-center justify-between">
              <h3 className="text-sm font-semibold">Automated Bank Transaction Rules</h3>
              <button
                type="button"
                onClick={() => setRulesModalOpen(false)}
                className="p-1 rounded hover:bg-white/10 text-slate-300 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-5 space-y-3 text-xs">
              <div className="p-3 rounded-lg border border-slate-200 bg-slate-50 flex justify-between items-center">
                <div>
                  <p className="font-semibold text-slate-800">NEFT Customer Receipts &rarr; Accounts Receivable</p>
                  <p className="text-[11px] text-slate-500">Auto-match deposits matching open invoice totals</p>
                </div>
                <StatusBadge status="Active" />
              </div>
              <div className="p-3 rounded-lg border border-slate-200 bg-slate-50 flex justify-between items-center">
                <div>
                  <p className="font-semibold text-slate-800">OEM Vendor Transfers &rarr; Vendor Advance / Bills</p>
                  <p className="text-[11px] text-slate-500">Auto-tag Lapp, Endress+Hauser &amp; Swagelok withdrawals</p>
                </div>
                <StatusBadge status="Active" />
              </div>
              <div className="flex justify-end pt-2">
                <button
                  type="button"
                  onClick={() => setRulesModalOpen(false)}
                  className="px-4 py-1.5 rounded bg-[#18b277] text-white font-semibold cursor-pointer"
                >
                  Done
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );

  return (
    <AppShell>
      <MasterDetailShell
        listView={listView}
        selectedItem={selectedAccount}
        onSelectItem={(ba) => setSelectedAccountId(ba.id)}
        onCloseDetail={() => setSelectedAccountId(null)}
        items={bankAccounts}
        getId={(ba) => ba.id}
        listTitle="All Bank Accounts"
        onNewClick={() => {
          setSelectedAccountId(null);
          setSubView('connect');
        }}
        mapItem={(ba) => ({
          id: ba.id,
          title: ba.accountName,
          rightPrimary: formatINR(ba.balanceInBooks),
          statusText:
            ba.uncategorizedCount > 0 ? `${ba.uncategorizedCount} UNCATEGORIZED` : 'RECONCILED',
          statusTone: ba.uncategorizedCount > 0 ? 'amber' : 'emerald',
          rightSecondary: ba.accountType,
          subtitle: `${ba.bankName} · ${ba.accountNumberMasked}`,
        })}
        detailTitle={(ba) => ba.accountName}
        detailBadge={(ba) => <StatusBadge status={ba.uncategorizedCount > 0 ? 'Open' : 'Matched'} />}
        detailActions={(ba) => (
          <>
            <button
              type="button"
              onClick={() =>
                pushToast({
                  title: `Synced ${ba.accountName}`,
                  description: `Fetched latest statements from ${ba.bankName}.`,
                  variant: 'info',
                })
              }
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 font-medium cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5" /> Refresh Feed
            </button>
            <button
              type="button"
              onClick={() => {
                setSelectedAccountId(null);
                setSubView('connect');
              }}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded bg-[#18b277] text-white font-semibold hover:bg-[#139b66] cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" /> Add Bank Account
            </button>
          </>
        )}
        detailSubMeta={(ba) => (
          <div className="flex flex-wrap items-center gap-5">
            <span>
              Bank: <strong className="text-slate-800">{ba.bankName}</strong>
            </span>
            <span>
              Account #: <strong className="font-mono text-slate-800">{ba.accountNumberMasked}</strong>
            </span>
            <span>
              Last Synced: <strong className="text-slate-800">{ba.lastSynced}</strong>
            </span>
          </div>
        )}
        renderDetail={(ba) => {
          const accTxs = bankTransactions.filter((t) => t.bankAccountId === ba.id);
          return (
            <div className="max-w-4xl space-y-5 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-2xs">
                  <p className="text-slate-500">Amount in Zoho Books</p>
                  <p className="text-lg font-bold text-slate-900 mt-1">{formatINR(ba.balanceInBooks)}</p>
                </div>
                <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-2xs">
                  <p className="text-slate-500">Amount in Bank</p>
                  <p className="text-lg font-bold text-[#18b277] mt-1">{formatINR(ba.balanceInBank)}</p>
                </div>
                <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-2xs">
                  <p className="text-slate-500">Uncategorized Transactions</p>
                  <p className="text-lg font-bold text-amber-600 mt-1">{ba.uncategorizedCount}</p>
                </div>
              </div>

              <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-2xs">
                <div className="px-4 py-3 border-b border-slate-200 flex items-center justify-between">
                  <h3 className="font-bold uppercase text-[11px] text-slate-600">
                    Bank Feed Transactions ({accTxs.length})
                  </h3>
                </div>
                <table className="w-full text-xs">
                  <thead className="bg-slate-50 border-b border-slate-200 text-[11px] uppercase text-slate-500">
                    <tr>
                      <th className="text-left px-4 py-2.5">Date</th>
                      <th className="text-left px-4 py-2.5">Description</th>
                      <th className="text-left px-4 py-2.5">Reference</th>
                      <th className="text-right px-4 py-2.5">Amount</th>
                      <th className="text-left px-4 py-2.5">Status</th>
                      <th className="text-right px-4 py-2.5">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {accTxs.map((tx) => (
                      <tr key={tx.id} className="hover:bg-slate-50">
                        <td className="px-4 py-3 text-slate-600 whitespace-nowrap">{formatDate(tx.date)}</td>
                        <td className="px-4 py-3 font-medium text-slate-800">{tx.description}</td>
                        <td className="px-4 py-3 font-mono text-slate-500">{tx.reference}</td>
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
                                  tx.type === 'Deposit'
                                    ? 'Customer Advance / Invoice Receipt'
                                    : 'Vendor Material Purchase'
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
                    {accTxs.length === 0 && (
                      <tr>
                        <td colSpan={6} className="px-4 py-8 text-center text-slate-400">
                          No feed transactions imported for this account yet.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          );
        }}
      />
    </AppShell>
  );
}
