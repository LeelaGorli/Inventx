'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ClipboardCheck,
  Hammer,
  KeyRound,
  Landmark,
  Lock,
  Mail,
  ShieldCheck,
  Tag,
  UserCheck,
} from 'lucide-react';
import { useAppStore } from '@/context/AppStoreContext';
import { DEMO_USERS } from '@/data/seedData';
import { UserRole } from '@/types';

export default function LoginPage() {
  const router = useRouter();
  const { currentUser, hydrated, loginWithCredentials, loginAsRole } = useAppStore();

  const [email, setEmail] = useState('finance@nexsys.in');
  const [password, setPassword] = useState('Finance@123');
  const [error, setError] = useState('');

  useEffect(() => {
    if (hydrated && currentUser) {
      if (currentUser.role === 'customer' || currentUser.role === 'sales_team' || currentUser.role === 'manager') {
        router.replace('/time-tracking/extra-work');
      } else if (currentUser.role === 'field_engineer') {
        router.replace('/time-tracking/projects');
      } else {
        router.replace('/home/dashboard');
      }
    }
  }, [currentUser, hydrated, router]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    const res = loginWithCredentials(email, password);
    if (!res.ok) {
      setError(res.error || 'Invalid credentials');
      return;
    }
    const matched = DEMO_USERS.find((u) => u.email.toLowerCase() === email.trim().toLowerCase());
    if (matched?.role === 'customer' || matched?.role === 'sales_team' || matched?.role === 'manager') {
      router.push('/time-tracking/extra-work');
    } else if (matched?.role === 'field_engineer') {
      router.push('/time-tracking/projects');
    } else {
      router.push('/home/dashboard');
    }
  };

  const handleQuickLogin = (role: UserRole) => {
    loginAsRole(role);
    if (role === 'customer' || role === 'sales_team' || role === 'manager') {
      router.push('/time-tracking/extra-work');
    } else if (role === 'field_engineer') {
      router.push('/time-tracking/projects');
    } else {
      router.push('/home/dashboard');
    }
  };

  const roleMeta: Record<UserRole, { icon: React.ComponentType<{ className?: string }>; desc: string }> = {
    field_engineer: {
      icon: Hammer,
      desc: 'Site execution, Daily Work Progress + photos, & Add Extra Work items (sent to Manager).',
    },
    manager: {
      icon: ClipboardCheck,
      desc: 'Approve Field Extra Work requests (routes to Sales Team) & view daily project Work Progress.',
    },
    sales_team: {
      icon: Tag,
      desc: 'Review Manager-approved extra items, add unit rates/amounts & forward to Customer.',
    },
    customer: {
      icon: UserCheck,
      desc: 'Review priced Extra Work items, Accept/Decline & view Tax Invoices.',
    },
    finance: {
      icon: Landmark,
      desc: 'Full Zoho Books ERP + Generate & Send GST Invoices for approved Extra Work.',
    },
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#161b2e] via-[#1e233a] to-[#112c2a] flex items-center justify-center p-4 md:p-8">
      <div className="max-w-5xl w-full grid grid-cols-1 lg:grid-cols-12 bg-white rounded-2xl shadow-2xl overflow-hidden border border-white/10">
        {/* Left Panel: Sign In Form */}
        <div className="lg:col-span-5 p-7 md:p-9 flex flex-col justify-between bg-white">
          <div>
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-[#1e233a] flex items-center justify-center">
                <BookOpen className="w-5 h-5 text-[#18b277]" />
              </div>
              <div>
                <h1 className="text-lg font-bold text-slate-900 leading-none">Zoho Books</h1>
                <p className="text-[11px] text-slate-500 mt-0.5">NEXSYS PROCESS SYSTEMS · Demo Suite</p>
              </div>
            </div>

            <div className="mt-7">
              <h2 className="text-xl font-bold text-slate-900">Sign in to your account</h2>
              <p className="text-xs text-slate-500 mt-1">
                Enter any role credentials or click a demo card on the right for 1-click access.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">Email Address</label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="role@nexsys.in"
                    className="w-full h-10 pl-9 pr-3 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-[#18b277] focus:ring-2 focus:ring-[#18b277]/15"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">Password</label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter password"
                    className="w-full h-10 pl-9 pr-3 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-[#18b277] focus:ring-2 focus:ring-[#18b277]/15"
                  />
                </div>
              </div>

              {error && (
                <div className="p-2.5 rounded-lg bg-rose-50 border border-rose-200 text-xs text-rose-700">
                  {error}
                </div>
              )}

              <button
                type="submit"
                className="w-full h-10 bg-[#18b277] hover:bg-[#139b66] text-white text-sm font-semibold rounded-lg shadow-sm transition flex items-center justify-center gap-2 cursor-pointer"
              >
                <span>Sign In</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>
          </div>

          <div className="mt-8 pt-5 border-t border-slate-100 flex items-center gap-2 text-[11px] text-slate-500">
            <ShieldCheck className="w-4 h-4 text-[#18b277] shrink-0" />
            <span>Static Client-Side Demo · Changes persist across tabs & reloads.</span>
          </div>
        </div>

        {/* Right Panel: Demo Credentials & Workflow Overview */}
        <div className="lg:col-span-7 bg-[#f7f9fc] p-7 md:p-9 border-t lg:border-t-0 lg:border-l border-slate-200 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between gap-2">
              <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-800 text-[11px] font-semibold">
                <KeyRound className="w-3.5 h-3.5" />
                Demo Login Credentials
              </div>
              <span className="text-[11px] text-slate-500">Click any card to auto-fill or sign in</span>
            </div>

            <div className="mt-4 space-y-3">
              {DEMO_USERS.map((user) => {
                const meta = roleMeta[user.role];
                const Icon = meta.icon;
                return (
                  <div
                    key={user.id}
                    className="bg-white border border-slate-200 hover:border-[#18b277] rounded-xl p-4 shadow-2xs transition group"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="flex items-start gap-3">
                        <div
                          style={{ backgroundColor: `${user.badgeColor}18`, color: user.badgeColor }}
                          className="w-10 h-10 rounded-lg flex items-center justify-center shrink-0"
                        >
                          <Icon className="w-5 h-5" />
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <h3 className="text-sm font-bold text-slate-900">{user.title}</h3>
                            <span className="text-[11px] text-slate-500">({user.name})</span>
                          </div>
                          <p className="text-xs text-slate-600 mt-0.5">{meta.desc}</p>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => handleQuickLogin(user.role)}
                        className="px-3 py-1.5 rounded-lg bg-[#1e233a] hover:bg-[#18b277] text-white text-xs font-semibold transition cursor-pointer shrink-0"
                      >
                        1-Click Login
                      </button>
                    </div>

                    <div className="mt-3 pt-2.5 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2 text-xs">
                      <div className="flex flex-wrap items-center gap-3 font-mono text-[11px]">
                        <span className="bg-slate-100 px-2 py-0.5 rounded text-slate-700">
                          Email: <strong>{user.email}</strong>
                        </span>
                        <span className="bg-slate-100 px-2 py-0.5 rounded text-slate-700">
                          Pass: <strong>{user.password}</strong>
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          setEmail(user.email);
                          setPassword(user.password);
                          setError('');
                        }}
                        className="text-[11px] font-medium text-blue-600 hover:underline cursor-pointer"
                      >
                        Fill form
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Workflow Callout */}
          <div className="mt-6 bg-white border border-slate-200 rounded-xl p-4">
            <p className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
              <ClipboardCheck className="w-4 h-4 text-[#18b277]" />
              New Field Extra Work &rarr; Approval &rarr; Invoicing Process
            </p>
            <div className="mt-2.5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2 text-[11px] text-slate-600">
              <div className="p-2 rounded-lg bg-sky-50 border border-sky-100">
                <p className="font-semibold text-sky-900">1. Field Engineer</p>
                <p className="mt-0.5">Adds extra items &amp; quantities on-site &rarr; sends to Manager.</p>
              </div>
              <div className="p-2 rounded-lg bg-cyan-50 border border-cyan-100">
                <p className="font-semibold text-cyan-900">2. Manager</p>
                <p className="mt-0.5">Approves technical scope &rarr; routes to Sales Team.</p>
              </div>
              <div className="p-2 rounded-lg bg-amber-50 border border-amber-100">
                <p className="font-semibold text-amber-900">3. Sales Team</p>
                <p className="mt-0.5">Adds unit rates &amp; amounts, then forwards to Customer.</p>
              </div>
              <div className="p-2 rounded-lg bg-violet-50 border border-violet-100">
                <p className="font-semibold text-violet-900">4. Customer Accepts</p>
                <p className="mt-0.5">Customer reviews cost &amp; approves. Finance gets notified.</p>
              </div>
              <div className="p-2 rounded-lg bg-emerald-50 border border-emerald-100">
                <p className="font-semibold text-emerald-900 flex items-center gap-1">
                  5. Finance Invoices <CheckCircle2 className="w-3 h-3" />
                </p>
                <p className="mt-0.5">Generates GST Invoice &amp; sends to Customer.</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
