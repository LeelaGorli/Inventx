'use client';

import React from 'react';
import Link from 'next/link';
import { Bell, Camera, CheckCheck, FileText, Hammer, Send, Sparkles, X } from 'lucide-react';
import { useAppStore } from '@/context/AppStoreContext';
import { formatDateTime } from '@/lib/format';

export function NotificationDrawer({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const {
    notificationsForCurrentUser,
    currentUser,
    markNotificationRead,
    markAllNotificationsRead,
  } = useAppStore();

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-slate-900/30 backdrop-blur-[1px]">
      <div className="w-full max-w-md bg-white h-full shadow-2xl border-l border-slate-200 flex flex-col">
        <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between bg-[#f7f8fa]">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-[#18b277]/10 text-[#18b277] flex items-center justify-center">
              <Bell className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-semibold text-slate-800">Notifications</h3>
              <p className="text-[11px] text-slate-500">
                Role: {currentUser?.title}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={markAllNotificationsRead}
              className="text-xs text-blue-600 hover:underline inline-flex items-center gap-1 cursor-pointer"
            >
              <CheckCheck className="w-3.5 h-3.5" />
              Mark all read
            </button>
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-md text-slate-400 hover:text-slate-700 hover:bg-slate-200/60"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto divide-y divide-slate-100">
          {notificationsForCurrentUser.length === 0 ? (
            <div className="p-10 text-center text-sm text-slate-500">
              No notifications for your role yet.
            </div>
          ) : (
            notificationsForCurrentUser.map((notif) => {
              const isUnread = currentUser ? !notif.readByRoles.includes(currentUser.role) : false;
              const Icon =
                notif.type === 'extra_work_submitted'
                  ? Hammer
                  : notif.type === 'extra_work_approved'
                  ? Sparkles
                  : notif.type === 'invoice_sent'
                  ? Send
                  : notif.type === 'work_progress_logged'
                  ? Camera
                  : FileText;

              const iconStyle =
                notif.type === 'extra_work_submitted'
                  ? 'bg-amber-100 text-amber-700'
                  : notif.type === 'extra_work_approved'
                  ? 'bg-indigo-100 text-indigo-700'
                  : notif.type === 'invoice_sent'
                  ? 'bg-emerald-100 text-emerald-700'
                  : notif.type === 'work_progress_logged'
                  ? 'bg-cyan-100 text-cyan-700'
                  : 'bg-slate-100 text-slate-600';

              return (
                <Link
                  key={notif.id}
                  href={notif.linkPath}
                  onClick={() => {
                    markNotificationRead(notif.id);
                    onClose();
                  }}
                  className={`block px-5 py-4 hover:bg-slate-50 transition ${
                    isUnread ? 'bg-blue-50/35' : ''
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 mt-0.5 ${iconStyle}`}>
                      <Icon className="w-4 h-4" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-xs font-semibold text-slate-800">{notif.title}</p>
                        {isUnread && <span className="w-2 h-2 rounded-full bg-blue-600 shrink-0" />}
                      </div>
                      <p className="text-xs text-slate-600 mt-1 leading-relaxed">{notif.message}</p>
                      <p className="text-[11px] text-slate-400 mt-1.5">{formatDateTime(notif.createdAt)}</p>
                    </div>
                  </div>
                </Link>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
