'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  ArrowLeftToLine,
  ArrowRightFromLine,
  BarChart3,
  Bell,
  BookOpen,
  Boxes,
  Building2,
  Calendar,
  Camera,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Clock,
  CreditCard,
  FileCheck2,
  FolderOpen,
  Hammer,
  HelpCircle,
  History,
  Home,
  KeyRound,
  Landmark,
  Layers,
  LogOut,
  Menu,
  MessageSquare,
  Package,
  Pause,
  Play,
  Plus,
  RotateCcw,
  Search,
  ShoppingBag,
  ShoppingCart,
  Square,
  UserCheck,
  Users,
  Wallet,
  X,
} from 'lucide-react';
import { useAppStore } from '@/context/AppStoreContext';
import { UserRole } from '@/types';
import { formatDuration } from '@/lib/format';
import { NotificationDrawer } from './NotificationDrawer';
import { DEMO_USERS } from '@/data/seedData';

interface NavChild {
  label: string;
  href: string;
  matchPrefixes?: string[];
  badge?: number;
  quickAddHref?: string;
}

interface NavItem {
  key: string;
  label: string;
  href?: string;
  icon: React.ComponentType<{ className?: string }>;
  roles: UserRole[];
  offerTag?: boolean;
  children?: NavChild[];
}

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const {
    hydrated,
    currentUser,
    logout,
    loginAsRole,
    unreadNotificationsForCurrentUser,
    extraWorkRequests,
    activeTimer,
    pauseTimer,
    resumeTimer,
    stopAndLogTimer,
    toasts,
    dismissToast,
    resetDemoData,
    projects,
    invoices,
    customers,
  } = useAppStore();

  const [collapsed, setCollapsed] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [expandedGroups, setExpandedGroups] = useState<Record<string, boolean>>({});
  const [notifOpen, setNotifOpen] = useState(false);
  const [quickCreateOpen, setQuickCreateOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [credModalOpen, setCredModalOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchOpen, setSearchOpen] = useState(false);

  const activeGroupKey = useMemo(() => {
    if (pathname.startsWith('/time-tracking')) return 'time-tracking';
    if (pathname.startsWith('/sales')) return 'sales';
    if (pathname.startsWith('/purchases')) return 'purchases';
    if (pathname.startsWith('/items')) return 'items';
    if (pathname.startsWith('/inventory')) return 'inventory';
    if (pathname.startsWith('/compliance')) return 'compliance';
    if (pathname.startsWith('/accountant')) return 'accountant';
    return 'time-tracking';
  }, [pathname]);

  useEffect(() => {
    if (hydrated && !currentUser && pathname !== '/login') {
      router.replace('/login');
    }
  }, [hydrated, currentUser, pathname, router]);

  const pendingExtraCount = useMemo(() => {
    if (!currentUser) return 0;
    if (currentUser.role === 'manager') {
      return extraWorkRequests.filter((r) => r.status === 'pending_manager').length;
    }
    if (currentUser.role === 'sales_team') {
      return extraWorkRequests.filter((r) => r.status === 'pending_sales').length;
    }
    if (currentUser.role === 'customer') {
      return extraWorkRequests.filter((r) => r.status === 'pending_customer').length;
    }
    if (currentUser.role === 'finance') {
      return extraWorkRequests.filter((r) => r.status === 'customer_approved').length;
    }
    return extraWorkRequests.filter(
      (r) => r.status === 'pending_manager' || r.status === 'pending_sales' || r.status === 'pending_customer'
    ).length;
  }, [currentUser, extraWorkRequests]);

  const navItems: NavItem[] = useMemo(
    () => [
      {
        key: 'home',
        label: 'Home',
        href: '/home/dashboard',
        icon: Home,
        roles: ['finance', 'manager', 'sales_team', 'field_engineer', 'customer'],
      },
      {
        key: 'items',
        label: 'Items',
        icon: Package,
        roles: ['finance', 'manager', 'sales_team', 'field_engineer'],
        children: [
          {
            label: 'Items',
            href: '/items',
            matchPrefixes: ['/items/new'],
            quickAddHref: '/items/new',
          },
          {
            label: 'Composite Items',
            href: '/items/composite',
            matchPrefixes: ['/items/composite/new', '/inventory/composite'],
            quickAddHref: '/items/composite/new',
          },
          {
            label: 'Price Lists',
            href: '/items/price-lists',
            matchPrefixes: ['/items/price-lists/new'],
            quickAddHref: '/items/price-lists/new',
          },
        ],
      },
      {
        key: 'inventory',
        label: 'Inventory',
        icon: Boxes,
        roles: ['finance', 'manager', 'sales_team', 'field_engineer'],
        children: [
          {
            label: 'Assemblies',
            href: '/inventory/assemblies',
            matchPrefixes: ['/inventory/assemblies/new'],
            quickAddHref: '/inventory/assemblies/new',
          },
          {
            label: 'Inventory Adjustments',
            href: '/inventory/adjustments',
            matchPrefixes: ['/inventory/adjustments/new', '/items/adjustments'],
            quickAddHref: '/inventory/adjustments/new',
          },
          {
            label: 'Packages',
            href: '/inventory/packages',
            matchPrefixes: ['/inventory/packages/new'],
            quickAddHref: '/inventory/packages/new',
          },
          {
            label: 'Shipments',
            href: '/inventory/shipments',
            matchPrefixes: ['/inventory/shipments/new'],
            quickAddHref: '/inventory/shipments/new',
          },
          {
            label: 'Transfer Orders',
            href: '/inventory/transfer-orders',
            matchPrefixes: ['/inventory/transfer-orders/new'],
            quickAddHref: '/inventory/transfer-orders/new',
          },
          {
            label: 'Move Orders',
            href: '/inventory/move-orders',
            matchPrefixes: ['/inventory/move-orders/new'],
            quickAddHref: '/inventory/move-orders/new',
          },
          {
            label: 'Putaways',
            href: '/inventory/putaways',
            matchPrefixes: ['/inventory/putaways/new'],
            quickAddHref: '/inventory/putaways/new',
          },
          { label: 'Inventory Summary', href: '/inventory' },
          { label: 'Warehouses', href: '/inventory/warehouses' },
        ],
      },
      {
        key: 'sales',
        label: 'Sales',
        icon: ShoppingCart,
        roles: ['finance', 'manager', 'sales_team', 'field_engineer', 'customer'],
        children:
          currentUser?.role === 'customer'
            ? [
                { label: 'Quotes', href: '/sales/quotes' },
                { label: 'Delivery Challans', href: '/sales/delivery-challans' },
                { label: 'Invoices', href: '/sales/invoices' },
                { label: 'Payments Received', href: '/sales/payments-received' },
              ]
            : [
                {
                  label: 'Customers',
                  href: '/sales/customers',
                  matchPrefixes: ['/sales/customers/new'],
                  quickAddHref: '/sales/customers/new',
                },
                {
                  label: 'Quotes',
                  href: '/sales/quotes',
                  matchPrefixes: ['/sales/quotes/new'],
                  quickAddHref: '/sales/quotes/new',
                },
                {
                  label: 'Sales Orders',
                  href: '/sales/sales-orders',
                  matchPrefixes: ['/sales/sales-orders/new'],
                  quickAddHref: '/sales/sales-orders/new',
                },
                {
                  label: 'Invoices',
                  href: '/sales/invoices',
                  matchPrefixes: ['/sales/invoices/new'],
                  quickAddHref: '/sales/invoices/new',
                },
                {
                  label: 'Recurring Invoices',
                  href: '/sales/recurring-invoices',
                  matchPrefixes: ['/sales/recurring-invoices/new'],
                  quickAddHref: '/sales/recurring-invoices/new',
                },
                { label: 'Delivery Challans', href: '/sales/delivery-challans' },
                { label: 'Payments Received', href: '/sales/payments-received' },
                { label: 'Sales Returns', href: '/sales/sales-returns' },
                { label: 'Credit Notes', href: '/sales/credit-notes' },
                { label: 'e-Way Bills', href: '/sales/eway-bills' },
              ],
      },
      {
        key: 'purchases',
        label: 'Purchases',
        icon: ShoppingBag,
        roles: ['finance', 'field_engineer'],
        children: [
          { label: 'Vendors', href: '/purchases/vendors' },
          { label: 'Expenses', href: '/purchases/expenses' },
          { label: 'Recurring Expenses', href: '/purchases/recurring-expenses' },
          { label: 'Purchase Orders', href: '/purchases/purchase-orders' },
          { label: 'Bills', href: '/purchases/bills' },
          { label: 'Recurring Bills', href: '/purchases/recurring-bills' },
          { label: 'Payments Made', href: '/purchases/payments-made' },
          { label: 'Vendor Credits', href: '/purchases/vendor-credits' },
        ],
      },
      {
        key: 'time-tracking',
        label: 'Time Tracking',
        icon: Clock,
        roles: ['finance', 'manager', 'sales_team', 'field_engineer', 'customer'],
        children: [
          {
            label: 'Projects',
            href: '/time-tracking/projects',
            matchPrefixes: ['/time-tracking/projects/'],
            quickAddHref: '/time-tracking/projects?new=1',
          },
          ...(currentUser?.role !== 'customer'
            ? [
                { label: 'Timesheet', href: '/time-tracking/timesheet' },
                { label: 'Work Progress', href: '/time-tracking/work-progress' },
              ]
            : []),
          {
            label:
              currentUser?.role === 'customer'
                ? 'Extra Work Approvals'
                : currentUser?.role === 'manager'
                ? 'Extra Work Approvals'
                : currentUser?.role === 'sales_team'
                ? 'Extra Work Pricing'
                : 'Extra Work Requests',
            href: '/time-tracking/extra-work',
            badge: pendingExtraCount > 0 ? pendingExtraCount : undefined,
          },
        ],
      },
      {
        key: 'banking',
        label: 'Banking',
        href: '/banking',
        icon: Landmark,
        roles: ['finance', 'field_engineer'],
      },
      {
        key: 'compliance',
        label: 'Filing & Compliance',
        icon: FileCheck2,
        roles: ['finance', 'field_engineer'],
        children: [
          { label: 'GST Filing (GSTR-1/3B)', href: '/compliance' },
          { label: 'e-Way Bills & e-Invoicing', href: '/compliance/eway-einvoice' },
          { label: 'TDS Summary', href: '/compliance/tds' },
        ],
      },
      {
        key: 'accountant',
        label: 'Accountant',
        icon: UserCheck,
        roles: ['finance', 'field_engineer'],
        children: [
          { label: 'Manual Journals', href: '/accountant' },
          { label: 'Budgets', href: '/accountant/budgets' },
          { label: 'Currency Adjustments', href: '/accountant/currency-adjustments' },
          { label: 'Transaction Locking', href: '/accountant/locking' },
        ],
      },
      {
        key: 'reports',
        label: 'Reports',
        href: '/reports',
        icon: BarChart3,
        roles: ['finance', 'manager', 'sales_team', 'field_engineer'],
      },
      {
        key: 'documents',
        label: 'Documents',
        href: '/documents',
        icon: FolderOpen,
        roles: ['finance', 'manager', 'sales_team', 'field_engineer', 'customer'],
      },
      {
        key: 'custom-modules',
        label: 'Custom Modules',
        href: '/custom-modules',
        icon: Layers,
        roles: ['finance', 'field_engineer'],
      },
      {
        key: 'zoho-payments',
        label: 'Zoho Payments',
        href: '/apps/payments',
        icon: Wallet,
        roles: ['finance', 'field_engineer'],
        offerTag: true,
      },
    ],
    [currentUser?.role, pendingExtraCount]
  );

  const visibleNav = navItems.filter((item) =>
    currentUser ? item.roles.includes(currentUser.role) : true
  );

  const isChildActive = (child: NavChild) => {
    const baseHref = child.href.split('?')[0];
    if (pathname === baseHref) return true;
    if (child.matchPrefixes?.some((prefix) => pathname === prefix || pathname.startsWith(prefix))) {
      return true;
    }
    return false;
  };

  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];
    const results: { label: string; sub: string; href: string }[] = [];
    projects
      .filter((p) => p.name.toLowerCase().includes(q) || p.customerName.toLowerCase().includes(q))
      .slice(0, 3)
      .forEach((p) =>
        results.push({ label: p.name, sub: `Project · ${p.customerName}`, href: `/time-tracking/projects/${p.id}` })
      );
    invoices
      .filter((i) => i.invoiceNumber.toLowerCase().includes(q) || i.customerName.toLowerCase().includes(q))
      .slice(0, 3)
      .forEach((i) =>
        results.push({ label: i.invoiceNumber, sub: `Invoice · ${i.customerName}`, href: '/sales/invoices' })
      );
    customers
      .filter((c) => c.displayName.toLowerCase().includes(q))
      .slice(0, 2)
      .forEach((c) =>
        results.push({ label: c.displayName, sub: `Customer · ${c.city}`, href: '/sales/customers' })
      );
    extraWorkRequests
      .filter((e) => e.requestNumber.toLowerCase().includes(q) || e.projectName.toLowerCase().includes(q))
      .slice(0, 3)
      .forEach((e) =>
        results.push({ label: e.requestNumber, sub: `Extra Work · ${e.projectName}`, href: '/time-tracking/extra-work' })
      );
    return results;
  }, [customers, extraWorkRequests, invoices, projects, searchQuery]);

  if (!hydrated) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#f4f6f9]">
        <div className="flex items-center gap-3 text-slate-600 text-sm">
          <div className="w-5 h-5 border-2 border-[#18b277] border-t-transparent rounded-full animate-spin" />
          <span>Loading Zoho Books Workspace...</span>
        </div>
      </div>
    );
  }

  if (!currentUser) {
    return null;
  }

  const toggleGroup = (key: string) => {
    setExpandedGroups((prev) => {
      const current = prev[key] ?? key === activeGroupKey;
      return { ...prev, [key]: !current };
    });
  };

  const renderSidebarNav = (isMobileDrawer = false) => (
    <nav className="flex-1 overflow-y-auto py-2 px-2 space-y-0.5 text-[13px]">
      {visibleNav.map((item) => {
        const Icon = item.icon;
        const isExpanded = expandedGroups[item.key] ?? item.key === activeGroupKey;
        const isParentActive =
          (item.href && pathname === item.href) ||
          item.children?.some((c) => isChildActive(c));

        if (item.children && item.children.length > 0) {
          return (
            <div key={item.key}>
              <button
                type="button"
                onClick={() => {
                  if (!isMobileDrawer && collapsed) {
                    setCollapsed(false);
                    setExpandedGroups((p) => ({ ...p, [item.key]: true }));
                  } else {
                    toggleGroup(item.key);
                  }
                }}
                className={`w-full flex items-center justify-between px-2.5 py-2 rounded-md transition cursor-pointer ${
                  isParentActive
                    ? 'text-white bg-white/10 font-medium'
                    : 'text-slate-300 hover:bg-[#29304d] hover:text-white'
                }`}
              >
                <span className="flex items-center gap-2 min-w-0">
                  {isExpanded && (isMobileDrawer || !collapsed) ? (
                    <ChevronDown className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                  ) : (
                    (isMobileDrawer || !collapsed) && (
                      <ChevronRight className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    )
                  )}
                  <Icon className="w-4 h-4 shrink-0" />
                  {(isMobileDrawer || !collapsed) && <span className="truncate">{item.label}</span>}
                </span>
                {(isMobileDrawer || !collapsed) && item.key === 'time-tracking' && pendingExtraCount > 0 && (
                  <span className="px-1.5 py-0.5 text-[10px] font-bold rounded-full bg-amber-500 text-slate-950">
                    {pendingExtraCount}
                  </span>
                )}
              </button>

              {(isMobileDrawer || !collapsed) && isExpanded && (
                <div className="mt-0.5 ml-3 pl-2.5 border-l border-white/10 space-y-0.5">
                  {item.children.map((child) => {
                    const active = isChildActive(child);
                    return (
                      <div
                        key={child.href}
                        className={`flex items-center justify-between rounded-md text-[12.5px] transition ${
                          active
                            ? 'bg-[#18b277] text-white font-medium shadow-xs'
                            : 'text-slate-300 hover:bg-[#29304d] hover:text-white'
                        }`}
                      >
                        <Link
                          href={child.href}
                          onClick={() => isMobileDrawer && setMobileNavOpen(false)}
                          className="flex-1 px-3 py-1.5 truncate"
                        >
                          {child.label}
                        </Link>
                        {child.badge !== undefined ? (
                          <span
                            className={`mr-2 px-1.5 py-0.2 rounded-full text-[10px] font-bold ${
                              active ? 'bg-white text-[#18b277]' : 'bg-amber-400 text-slate-950'
                            }`}
                          >
                            {child.badge}
                          </span>
                        ) : (
                          active &&
                          child.quickAddHref && (
                            <Link
                              href={child.quickAddHref}
                              onClick={() => isMobileDrawer && setMobileNavOpen(false)}
                              title={`Create ${child.label}`}
                              className="p-1.5 mr-1 rounded hover:bg-white/20 text-white"
                            >
                              <Plus className="w-3.5 h-3.5" />
                            </Link>
                          )
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          );
        }

        const active = item.href ? pathname === item.href : false;
        return (
          <React.Fragment key={item.key}>
            {item.key === 'zoho-payments' && (isMobileDrawer || !collapsed) && (
              <div className="pt-3 pb-1 px-2.5 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                Apps
              </div>
            )}
            <Link
              href={item.href || '/home/dashboard'}
              onClick={() => isMobileDrawer && setMobileNavOpen(false)}
              className={`flex items-center justify-between gap-2 px-2.5 py-2 rounded-md transition ${
                active
                  ? 'bg-[#18b277] text-white font-medium shadow-xs'
                  : 'text-slate-300 hover:bg-[#29304d] hover:text-white'
              }`}
            >
              <span className="flex items-center gap-2.5 min-w-0">
                <Icon className="w-4 h-4 shrink-0" />
                {(isMobileDrawer || !collapsed) && <span className="truncate">{item.label}</span>}
              </span>
              {(isMobileDrawer || !collapsed) && item.offerTag && (
                <span className="px-1.5 py-0.5 rounded bg-amber-500 text-slate-950 text-[9px] font-bold">
                  Offer
                </span>
              )}
            </Link>
          </React.Fragment>
        );
      })}
    </nav>
  );

  return (
    <div className="min-h-screen h-screen flex flex-col bg-[#f4f6f9] overflow-hidden">
      <div className="flex-1 flex min-h-0 overflow-hidden">
        {/* DESKTOP LEFT DARK NAVY SIDEBAR (Zoho Books Style) */}
        <aside
          className={`hidden md:flex ${
            collapsed ? 'w-[62px]' : 'w-[228px]'
          } bg-[#1e233a] text-slate-200 flex-col shrink-0 transition-all duration-200 select-none z-30 no-print`}
        >
          {/* Logo Header */}
          <div className="h-[50px] px-3.5 flex items-center gap-2.5 border-b border-white/10">
            <div className="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center shrink-0">
              <BookOpen className="w-4 h-4 text-[#18b277]" />
            </div>
            {!collapsed && (
              <div className="flex items-center justify-between flex-1 min-w-0">
                <span className="text-[17px] font-bold tracking-tight text-white">Books</span>
                <span className="text-[10px] px-1.5 py-0.5 rounded bg-white/10 text-emerald-300 font-medium">
                  IN
                </span>
              </div>
            )}
          </div>

          {renderSidebarNav(false)}

          {/* Collapse Toggle */}
          <div className="border-t border-white/10 p-2 flex items-center justify-end">
            <button
              type="button"
              onClick={() => setCollapsed((c) => !c)}
              title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
              className="p-1.5 rounded hover:bg-white/10 text-slate-300 cursor-pointer"
            >
              {collapsed ? (
                <ArrowRightFromLine className="w-4 h-4" />
              ) : (
                <ArrowLeftToLine className="w-4 h-4" />
              )}
            </button>
          </div>
        </aside>

        {/* MOBILE SLIDE-OVER NAVIGATION DRAWER */}
        {mobileNavOpen && (
          <div className="fixed inset-0 z-50 md:hidden flex no-print">
            <div
              onClick={() => setMobileNavOpen(false)}
              className="fixed inset-0 bg-slate-900/50 backdrop-blur-[1px]"
            />
            <aside className="relative w-[260px] max-w-[82vw] bg-[#1e233a] text-slate-200 flex flex-col h-full shadow-2xl z-10 select-none">
              <div className="h-[50px] px-3.5 flex items-center justify-between border-b border-white/10">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center shrink-0">
                    <BookOpen className="w-4 h-4 text-[#18b277]" />
                  </div>
                  <span className="text-[17px] font-bold tracking-tight text-white">Books</span>
                  <span className="text-[10px] px-1.5 py-0.5 rounded bg-white/10 text-emerald-300 font-medium">
                    IN
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setMobileNavOpen(false)}
                  className="p-1.5 rounded-md text-slate-300 hover:bg-white/10"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              {renderSidebarNav(true)}
            </aside>
          </div>
        )}

        {/* MAIN CONTENT COLUMN */}
        <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
          {/* TOP HEADER BAR */}
          <header className="h-[50px] bg-[#f7f8fa] border-b border-slate-200 px-2.5 sm:px-4 flex items-center justify-between gap-2 shrink-0 z-20 no-print">
            {/* Mobile Hamburger + Search & History */}
            <div className="flex items-center gap-1.5 sm:gap-2.5 flex-1 min-w-0 max-w-xl relative">
              <button
                type="button"
                onClick={() => setMobileNavOpen(true)}
                title="Open Menu"
                className="md:hidden p-1.5 rounded-md text-slate-700 hover:bg-slate-200/70 shrink-0 cursor-pointer"
              >
                <Menu className="w-5 h-5" />
              </button>
              <button
                type="button"
                onClick={() => router.back()}
                title="Go Back"
                className="hidden sm:inline-flex p-1.5 rounded-md text-slate-500 hover:bg-slate-200/60 cursor-pointer shrink-0"
              >
                <History className="w-4 h-4" />
              </button>

              <div className="relative flex-1 min-w-0 max-w-sm">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 sm:left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQuery}
                  onFocus={() => setSearchOpen(true)}
                  onBlur={() => setTimeout(() => setSearchOpen(false), 180)}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    setSearchOpen(true);
                  }}
                  placeholder="Search Projects, Items..."
                  className="w-full h-8 pl-8 pr-2.5 text-xs bg-white border border-slate-200 rounded-md focus:outline-none focus:border-blue-500 transition"
                />
                {searchOpen && searchResults.length > 0 && (
                  <div className="absolute left-0 right-0 top-9 bg-white border border-slate-200 rounded-lg shadow-lg py-1 z-50">
                    {searchResults.map((res, idx) => (
                      <Link
                        key={idx}
                        href={res.href}
                        className="block px-3 py-2 hover:bg-slate-50 border-b last:border-0 border-slate-100"
                      >
                        <p className="text-xs font-semibold text-slate-800">{res.label}</p>
                        <p className="text-[11px] text-slate-500">{res.sub}</p>
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Right Toolbar */}
            <div className="flex items-center gap-2">
              {activeTimer && (
                <div className="hidden md:flex items-center gap-2 bg-emerald-50 border border-emerald-200 text-emerald-800 px-2.5 py-1 rounded-full text-xs">
                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                  <span className="font-mono font-semibold">{formatDuration(activeTimer.elapsedSeconds)}</span>
                  <span className="max-w-[110px] truncate text-[11px]">{activeTimer.projectName}</span>
                  {activeTimer.running ? (
                    <button
                      type="button"
                      onClick={pauseTimer}
                      title="Pause Timer"
                      className="p-0.5 hover:bg-emerald-200 rounded cursor-pointer"
                    >
                      <Pause className="w-3 h-3" />
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={resumeTimer}
                      title="Resume Timer"
                      className="p-0.5 hover:bg-emerald-200 rounded cursor-pointer"
                    >
                      <Play className="w-3 h-3" />
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => stopAndLogTimer()}
                    title="Stop & Log Timesheet"
                    className="p-0.5 text-rose-600 hover:bg-rose-100 rounded cursor-pointer"
                  >
                    <Square className="w-3 h-3 fill-current" />
                  </button>
                </div>
              )}

              {/* Quick Demo Role Switcher Pill */}
              <div className="hidden lg:flex items-center bg-white border border-slate-200 rounded-md p-0.5 text-[11px]">
                <span className="px-2 text-slate-400 font-medium">Demo Role:</span>
                {(['field_engineer', 'manager', 'sales_team', 'customer', 'finance'] as UserRole[]).map((role) => {
                  const active = currentUser.role === role;
                  const label =
                    role === 'field_engineer'
                      ? 'Field Engineer'
                      : role === 'manager'
                      ? 'Manager'
                      : role === 'sales_team'
                      ? 'Sales Team'
                      : role === 'customer'
                      ? 'Customer'
                      : 'Finance';
                  return (
                    <button
                      key={role}
                      type="button"
                      onClick={() => {
                        loginAsRole(role);
                        if (role === 'customer' || role === 'sales_team' || role === 'manager') {
                          router.push('/time-tracking/extra-work');
                        } else if (role === 'field_engineer') {
                          router.push('/time-tracking/projects');
                        }
                      }}
                      className={`px-2 py-1 rounded transition cursor-pointer font-medium whitespace-nowrap ${
                        active ? 'bg-[#1e233a] text-white' : 'text-slate-600 hover:bg-slate-100'
                      }`}
                    >
                      {label}
                    </button>
                  );
                })}
              </div>

              <div className="hidden xl:flex items-center gap-1.5 text-xs text-slate-600 px-2 py-1 rounded hover:bg-slate-200/50">
                <Building2 className="w-3.5 h-3.5 text-slate-500" />
                <span className="font-medium max-w-[130px] truncate">{currentUser.organization}</span>
              </div>

              <div className="relative">
                <button
                  type="button"
                  onClick={() => setQuickCreateOpen((v) => !v)}
                  title="Quick Create"
                  className="w-7 h-7 rounded-md bg-[#18b277] hover:bg-[#139b66] text-white flex items-center justify-center shadow-xs cursor-pointer"
                >
                  <Plus className="w-4 h-4 stroke-[2.5]" />
                </button>
                {quickCreateOpen && (
                  <div
                    onMouseLeave={() => setQuickCreateOpen(false)}
                    className="absolute right-0 top-9 w-56 bg-white border border-slate-200 rounded-lg shadow-xl py-1.5 z-50 text-xs"
                  >
                    <p className="px-3 py-1 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                      Quick Create
                    </p>
                    <Link
                      href="/time-tracking/extra-work"
                      onClick={() => setQuickCreateOpen(false)}
                      className="flex items-center gap-2 px-3 py-2 hover:bg-emerald-50 text-emerald-700 font-medium"
                    >
                      <Hammer className="w-3.5 h-3.5" /> Add Extra Work Request
                    </Link>
                    <Link
                      href="/time-tracking/work-progress"
                      onClick={() => setQuickCreateOpen(false)}
                      className="flex items-center gap-2 px-3 py-2 hover:bg-cyan-50 text-cyan-700 font-medium"
                    >
                      <Camera className="w-3.5 h-3.5" /> Log Work Progress
                    </Link>
                    <Link
                      href="/items/new"
                      onClick={() => setQuickCreateOpen(false)}
                      className="flex items-center gap-2 px-3 py-2 hover:bg-slate-50 text-slate-700"
                    >
                      <Package className="w-3.5 h-3.5" /> New Item
                    </Link>
                    <Link
                      href="/items/composite/new"
                      onClick={() => setQuickCreateOpen(false)}
                      className="flex items-center gap-2 px-3 py-2 hover:bg-slate-50 text-slate-700"
                    >
                      <Boxes className="w-3.5 h-3.5" /> New Composite Item
                    </Link>
                    <Link
                      href="/inventory/packages/new"
                      onClick={() => setQuickCreateOpen(false)}
                      className="flex items-center gap-2 px-3 py-2 hover:bg-slate-50 text-slate-700"
                    >
                      <Boxes className="w-3.5 h-3.5" /> New Package
                    </Link>
                    <Link
                      href="/sales/invoices"
                      onClick={() => setQuickCreateOpen(false)}
                      className="flex items-center gap-2 px-3 py-2 hover:bg-slate-50 text-slate-700"
                    >
                      <CreditCard className="w-3.5 h-3.5" /> Invoices
                    </Link>
                    <Link
                      href="/sales/customers"
                      onClick={() => setQuickCreateOpen(false)}
                      className="flex items-center gap-2 px-3 py-2 hover:bg-slate-50 text-slate-700"
                    >
                      <Users className="w-3.5 h-3.5" /> Customers
                    </Link>
                  </div>
                )}
              </div>

              <button
                type="button"
                onClick={() => setCredModalOpen(true)}
                title="View Demo Credentials"
                className="p-1.5 rounded-md text-slate-500 hover:bg-slate-200/70 cursor-pointer"
              >
                <KeyRound className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={() => setNotifOpen(true)}
                title="Notifications"
                className="relative p-1.5 rounded-md text-slate-600 hover:bg-slate-200/70 cursor-pointer"
              >
                <Bell className="w-4 h-4" />
                {unreadNotificationsForCurrentUser.length > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 min-w-[16px] h-4 px-1 rounded-full bg-rose-500 text-white text-[10px] font-bold flex items-center justify-center">
                    {unreadNotificationsForCurrentUser.length}
                  </span>
                )}
              </button>

              <button
                type="button"
                onClick={resetDemoData}
                title="Reset Demo Data"
                className="p-1.5 rounded-md text-slate-500 hover:bg-slate-200/70 cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
              </button>

              <div className="relative">
                <button
                  type="button"
                  onClick={() => setProfileOpen((p) => !p)}
                  className="flex items-center gap-2 pl-1 pr-2 py-1 rounded-full hover:bg-slate-200/60 cursor-pointer"
                >
                  <div
                    style={{ backgroundColor: currentUser.badgeColor }}
                    className="w-7 h-7 rounded-full text-white text-xs font-bold flex items-center justify-center"
                  >
                    {currentUser.avatarInitials}
                  </div>
                  <ChevronDown className="w-3.5 h-3.5 text-slate-500" />
                </button>
                {profileOpen && (
                  <div className="absolute right-0 top-10 w-64 bg-white border border-slate-200 rounded-xl shadow-xl p-3 z-50">
                    <div className="pb-2.5 border-b border-slate-100">
                      <p className="text-xs font-bold text-slate-800">{currentUser.name}</p>
                      <p className="text-[11px] text-slate-500">{currentUser.email}</p>
                      <span className="inline-block mt-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
                        {currentUser.title}
                      </span>
                    </div>
                    <div className="py-2 space-y-1">
                      <p className="text-[10px] font-semibold text-slate-400 uppercase px-1">
                        Switch Role Instantly
                      </p>
                      {DEMO_USERS.map((u) => (
                        <button
                          key={u.id}
                          type="button"
                          onClick={() => {
                            loginAsRole(u.role);
                            setProfileOpen(false);
                          }}
                          className={`w-full text-left px-2 py-1.5 rounded-md text-xs flex items-center justify-between cursor-pointer ${
                            u.role === currentUser.role
                              ? 'bg-slate-100 font-semibold text-slate-900'
                              : 'hover:bg-slate-50 text-slate-600'
                          }`}
                        >
                          <span>{u.title}</span>
                          {u.role === currentUser.role && (
                            <CheckCircle2 className="w-3.5 h-3.5 text-[#18b277]" />
                          )}
                        </button>
                      ))}
                    </div>
                    <div className="pt-2 border-t border-slate-100 flex items-center justify-between">
                      <button
                        type="button"
                        onClick={() => {
                          setProfileOpen(false);
                          setCredModalOpen(true);
                        }}
                        className="text-xs text-blue-600 hover:underline cursor-pointer"
                      >
                        Demo Credentials
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setProfileOpen(false);
                          logout();
                          router.push('/login');
                        }}
                        className="inline-flex items-center gap-1 text-xs text-rose-600 hover:underline cursor-pointer"
                      >
                        <LogOut className="w-3.5 h-3.5" /> Sign Out
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </header>

          {/* MOBILE / TABLET 1-TAP DEMO ROLE SWITCHER BAR */}
          <div className="lg:hidden bg-white border-b border-slate-200 px-3 py-1.5 flex items-center gap-1.5 overflow-x-auto shrink-0 no-print">
            <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400 shrink-0 mr-1">
              Role:
            </span>
            {(['field_engineer', 'manager', 'sales_team', 'customer', 'finance'] as UserRole[]).map((role) => {
              const active = currentUser.role === role;
              const label =
                role === 'field_engineer'
                  ? 'Field Engineer'
                  : role === 'manager'
                  ? 'Manager'
                  : role === 'sales_team'
                  ? 'Sales Team'
                  : role === 'customer'
                  ? 'Customer'
                  : 'Finance';
              return (
                <button
                  key={role}
                  type="button"
                  onClick={() => {
                    loginAsRole(role);
                    if (role === 'customer' || role === 'sales_team' || role === 'manager') {
                      router.push('/time-tracking/extra-work');
                    } else if (role === 'field_engineer') {
                      router.push('/time-tracking/projects');
                    }
                  }}
                  className={`px-2.5 py-1 rounded-full text-[11px] font-medium whitespace-nowrap shrink-0 transition cursor-pointer ${
                    active
                      ? 'bg-[#1e233a] text-white'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  {label}
                </button>
              );
            })}
            {activeTimer && (
              <div className="ml-auto flex items-center gap-1.5 bg-emerald-50 border border-emerald-200 text-emerald-800 px-2 py-0.5 rounded-full text-[11px] shrink-0">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                <span className="font-mono font-semibold">{formatDuration(activeTimer.elapsedSeconds)}</span>
                <button
                  type="button"
                  onClick={() => stopAndLogTimer()}
                  title="Stop Timer"
                  className="text-rose-600"
                >
                  <Square className="w-2.5 h-2.5 fill-current" />
                </button>
              </div>
            )}
          </div>

          {/* PAGE SCROLLABLE BODY + RIGHT ZOHO UTILITY STRIP */}
          <div className="flex-1 flex min-h-0 overflow-hidden">
            <main className="flex-1 overflow-y-auto overflow-x-hidden bg-[#f4f6f9]">{children}</main>

            <aside className="hidden md:flex w-10 bg-white border-l border-slate-200 flex-col items-center py-3 gap-4 text-slate-400 shrink-0 no-print">
              <button
                type="button"
                onClick={() => setCredModalOpen(true)}
                title="Help & Demo Guide"
                className="w-7 h-7 rounded-md bg-amber-50 text-amber-500 flex items-center justify-center hover:bg-amber-100 cursor-pointer"
              >
                <HelpCircle className="w-4 h-4" />
              </button>
              <Link href="/time-tracking/extra-work" title="Extra Work Queue" className="hover:text-slate-700">
                <Hammer className="w-4 h-4" />
              </Link>
              <Link href="/time-tracking/projects" title="Projects" className="hover:text-slate-700">
                <Clock className="w-4 h-4" />
              </Link>
              <Link href="/sales/invoices" title="Invoices" className="hover:text-slate-700">
                <CreditCard className="w-4 h-4" />
              </Link>
              <Link href="/reports" title="Reports" className="hover:text-slate-700">
                <BarChart3 className="w-4 h-4" />
              </Link>
              <Link href="/documents" title="Documents" className="hover:text-slate-700">
                <FolderOpen className="w-4 h-4" />
              </Link>
              <button
                type="button"
                onClick={() => setNotifOpen(true)}
                title="Notifications"
                className="hover:text-slate-700 cursor-pointer"
              >
                <MessageSquare className="w-4 h-4" />
              </button>
            </aside>
          </div>

          {/* BOTTOM ZOHO STATUS FOOTER */}
          <footer className="h-8 bg-white border-t border-slate-200 px-4 hidden sm:flex items-center justify-between text-[11px] text-slate-500 shrink-0 no-print">
            <div className="flex items-center gap-5">
              <Link href="/time-tracking/projects" className="hover:text-slate-800 inline-flex items-center gap-1">
                <Calendar className="w-3 h-3" /> My Pins
              </Link>
              <button
                type="button"
                onClick={() => setNotifOpen(true)}
                className="hover:text-slate-800 inline-flex items-center gap-1 cursor-pointer"
              >
                <MessageSquare className="w-3 h-3" /> Chats ({unreadNotificationsForCurrentUser.length} new)
              </button>
              <Link href="/sales/customers" className="hover:text-slate-800 inline-flex items-center gap-1">
                <Users className="w-3 h-3" /> Contacts
              </Link>
            </div>
            <div className="flex items-center gap-3">
              <span className="text-slate-400">Mon to Fri 9:00AM - 7:00PM</span>
              <button
                type="button"
                onClick={() => setCredModalOpen(true)}
                className="bg-[#2563eb] hover:bg-blue-700 text-white px-2.5 py-0.5 rounded text-[11px] font-medium cursor-pointer"
              >
                Demo Credentials &amp; Guide
              </button>
            </div>
          </footer>
        </div>
      </div>

      {/* TOAST STACK */}
      <div className="fixed bottom-3 left-3 right-3 sm:left-auto sm:bottom-11 sm:right-14 z-50 space-y-2 sm:max-w-sm sm:w-full pointer-events-none">
        {toasts.map((t) => (
          <div
            key={t.id}
            className="pointer-events-auto bg-white border border-slate-200 shadow-lg rounded-lg px-4 py-3 flex items-start justify-between gap-3"
          >
            <div className="flex items-start gap-2.5">
              <span
                className={`w-2 h-2 rounded-full mt-1.5 shrink-0 ${
                  t.variant === 'success'
                    ? 'bg-emerald-500'
                    : t.variant === 'warning'
                    ? 'bg-amber-500'
                    : t.variant === 'error'
                    ? 'bg-rose-500'
                    : 'bg-blue-500'
                }`}
              />
              <div>
                <p className="text-xs font-semibold text-slate-800">{t.title}</p>
                {t.description && <p className="text-[11px] text-slate-500 mt-0.5">{t.description}</p>}
              </div>
            </div>
            <button
              type="button"
              onClick={() => dismissToast(t.id)}
              className="text-slate-400 hover:text-slate-600 cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        ))}
      </div>

      <NotificationDrawer open={notifOpen} onClose={() => setNotifOpen(false)} />

      {credModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl max-w-4xl w-full shadow-2xl border border-slate-200 overflow-hidden">
            <div className="px-5 py-4 bg-[#1e233a] text-white flex items-center justify-between">
              <div>
                <h3 className="text-sm font-semibold">Demo Credentials &amp; End-to-End Extra Work Flow</h3>
                <p className="text-[11px] text-slate-300 mt-0.5">
                  Use these credentials on the Login page or click any card to switch roles live.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setCredModalOpen(false)}
                className="p-1 rounded hover:bg-white/10 text-slate-300 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-5 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
                {DEMO_USERS.map((u) => (
                  <div
                    key={u.id}
                    className={`border rounded-lg p-3.5 flex flex-col justify-between ${
                      currentUser.role === u.role
                        ? 'border-[#18b277] bg-emerald-50/40'
                        : 'border-slate-200 bg-slate-50/50'
                    }`}
                  >
                    <div>
                      <span
                        style={{ backgroundColor: u.badgeColor }}
                        className="inline-block px-2 py-0.5 rounded text-[10px] font-bold text-white uppercase"
                      >
                        {u.role.replace('_', ' ')}
                      </span>
                      <p className="text-xs font-bold text-slate-800 mt-2">{u.name}</p>
                      <p className="text-[11px] text-slate-500">{u.title}</p>
                      <div className="mt-2.5 bg-white border border-slate-200 rounded p-2 text-[11px] font-mono space-y-0.5">
                        <p className="truncate">
                          <span className="text-slate-400">Email:</span> {u.email}
                        </p>
                        <p>
                          <span className="text-slate-400">Pass:</span> {u.password}
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        loginAsRole(u.role);
                        setCredModalOpen(false);
                      }}
                      className="mt-3 w-full py-1.5 rounded-md bg-[#1e233a] hover:bg-[#29304d] text-white text-xs font-medium cursor-pointer"
                    >
                      {currentUser.role === u.role ? 'Active Role' : 'Switch to Role'}
                    </button>
                  </div>
                ))}
              </div>
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-3.5 text-xs text-blue-900 space-y-1">
                <p className="font-semibold">Live Extra Work Demo Workflow:</p>
                <p>1. <strong>Field Engineer</strong> opens a Project &rarr; clicks <em>Add Extra Work</em> &rarr; adds items &amp; quantities (no amount input) &amp; submits to Manager.</p>
                <p>2. <strong>Project Manager</strong> gets notified &rarr; reviews technical scope &amp; clicks <em>Approve &amp; Forward to Sales Team</em> (and can also inspect daily <em>Work Progress</em> photos).</p>
                <p>3. <strong>Sales Team</strong> gets notified &rarr; adds unit rate / amount for each extra item &amp; forwards to Customer.</p>
                <p>4. <strong>Customer</strong> gets notified &rarr; reviews priced items &amp; clicks <em>Accept &amp; Approve</em>.</p>
                <p>5. <strong>Finance Team</strong> gets notified &rarr; clicks <em>Generate Invoice &amp; Send to Customer</em> &rarr; GST Tax Invoice is delivered.</p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
