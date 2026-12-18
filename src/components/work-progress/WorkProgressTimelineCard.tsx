'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  AlertTriangle,
  Calendar,
  Camera,
  CheckCircle2,
  Clock,
  MapPin,
  MessageSquare,
  User,
  ZoomIn,
} from 'lucide-react';
import { useAppStore } from '@/context/AppStoreContext';
import { WorkProgressEntry, WorkProgressImage } from '@/types';
import { formatDate, formatDateTime } from '@/lib/format';
import { StatusBadge } from '@/components/ui/StatusBadge';

interface WorkProgressTimelineCardProps {
  entry: WorkProgressEntry;
  showProjectLink?: boolean;
  onOpenLightbox: (images: WorkProgressImage[], index: number, entry: WorkProgressEntry) => void;
}

export function WorkProgressTimelineCard({
  entry,
  showProjectLink = true,
  onOpenLightbox,
}: WorkProgressTimelineCardProps) {
  const { currentUser, reviewWorkProgress } = useAppStore();
  const isManager = currentUser?.role === 'manager';

  const [reviewOpen, setReviewOpen] = useState(false);
  const [remark, setRemark] = useState(entry.managerRemark || '');

  const progressBarColor =
    entry.completionPercent >= 80
      ? 'bg-[#18b277]'
      : entry.completionPercent >= 50
      ? 'bg-sky-500'
      : 'bg-amber-500';

  return (
    <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-2xs hover:border-slate-300 transition space-y-4">
      {/* Header Row */}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="space-y-1 min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md bg-slate-100 text-slate-700 text-[11px] font-semibold">
              <Calendar className="w-3 h-3 text-slate-500" />
              {formatDate(entry.date)}
            </span>
            {showProjectLink && (
              <Link
                href={`/time-tracking/projects/${entry.projectId}`}
                className="text-xs font-bold text-blue-600 hover:underline"
              >
                {entry.projectName}
              </Link>
            )}
            <StatusBadge status={entry.status} />
            {entry.images.length > 0 && (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-cyan-50 text-cyan-700 border border-cyan-200 text-[11px] font-medium">
                <Camera className="w-3 h-3" /> {entry.images.length} Photo{entry.images.length === 1 ? '' : 's'}
              </span>
            )}
          </div>

          <h3 className="text-sm font-bold text-slate-900">{entry.taskTitle}</h3>
          <p className="text-[11px] text-slate-500">{entry.customerName}</p>
        </div>

        {/* Completion Progress Pill */}
        <div className="w-full sm:w-44 bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 shrink-0">
          <div className="flex items-center justify-between text-[11px] mb-1">
            <span className="text-slate-500 font-medium">Completion</span>
            <span className="font-bold text-slate-900">{entry.completionPercent}%</span>
          </div>
          <div className="w-full h-2 rounded-full bg-slate-200 overflow-hidden">
            <div
              style={{ width: `${entry.completionPercent}%` }}
              className={`h-full rounded-full transition-all ${progressBarColor}`}
            />
          </div>
        </div>
      </div>

      {/* Work Completed Description */}
      <p className="text-xs text-slate-700 leading-relaxed bg-slate-50/70 border border-slate-100 rounded-lg p-3.5">
        {entry.workCompleted}
      </p>

      {/* Blocker Callout if present */}
      {entry.blockers && (
        <div className="flex items-start gap-2 bg-amber-50/80 border border-amber-200 rounded-lg px-3.5 py-2.5 text-xs text-amber-900">
          <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
          <div>
            <span className="font-semibold">Site Note / Blocker: </span>
            <span>{entry.blockers}</span>
          </div>
        </div>
      )}

      {/* Multi-Image Gallery Strip */}
      {entry.images.length > 0 && (
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-400 mb-2">
            Site Photos ({entry.images.length}) — Click any photo to inspect
          </p>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
            {entry.images.map((img, idx) => (
              <button
                key={img.id}
                type="button"
                onClick={() => onOpenLightbox(entry.images, idx, entry)}
                className="group relative border border-slate-200 rounded-xl overflow-hidden bg-slate-100 text-left hover:border-[#18b277] transition cursor-pointer shadow-2xs"
              >
                <div className="h-32 w-full overflow-hidden">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={img.dataUrl}
                    alt={img.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition duration-200"
                  />
                </div>
                <div className="absolute inset-0 bg-slate-900/0 group-hover:bg-slate-900/25 transition flex items-center justify-center">
                  <span className="opacity-0 group-hover:opacity-100 transition inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-slate-900/80 text-white text-[11px] font-medium">
                    <ZoomIn className="w-3 h-3" /> View
                  </span>
                </div>
                <div className="px-2.5 py-1.5 bg-white border-t border-slate-100 flex items-center justify-between gap-2">
                  <span className="text-[11px] font-medium text-slate-700 truncate">{img.name}</span>
                  {img.sizeLabel && (
                    <span className="text-[10px] text-slate-400 shrink-0">{img.sizeLabel}</span>
                  )}
                </div>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Meta Footer + Manager Review Controls */}
      <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3 text-[11px] text-slate-500">
        <div className="flex flex-wrap items-center gap-4">
          <span className="inline-flex items-center gap-1">
            <User className="w-3.5 h-3.5 text-slate-400" />
            Logged by <strong className="text-slate-700">{entry.loggedByName}</strong>
          </span>
          {entry.areaOrLocation && (
            <span className="inline-flex items-center gap-1">
              <MapPin className="w-3.5 h-3.5 text-slate-400" />
              {entry.areaOrLocation}
            </span>
          )}
          {entry.hoursSpent !== undefined && (
            <span className="inline-flex items-center gap-1">
              <Clock className="w-3.5 h-3.5 text-slate-400" />
              {entry.hoursSpent} hrs
            </span>
          )}
          <span>{formatDateTime(entry.createdAt)}</span>
        </div>

        {isManager && (
          <div className="flex items-center gap-2">
            {entry.status !== 'Reviewed' && (
              <button
                type="button"
                onClick={() => reviewWorkProgress(entry.id, 'Reviewed', remark || 'Progress verified by Manager.')}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-md bg-[#18b277] hover:bg-[#139b66] text-white text-xs font-semibold cursor-pointer"
              >
                <CheckCircle2 className="w-3.5 h-3.5" /> Mark Reviewed
              </button>
            )}
            <button
              type="button"
              onClick={() => setReviewOpen((v) => !v)}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-md border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-medium cursor-pointer"
            >
              <MessageSquare className="w-3.5 h-3.5" />
              {entry.managerRemark ? 'Edit Remark' : 'Add Manager Remark'}
            </button>
          </div>
        )}
      </div>

      {/* Existing Manager Remark */}
      {entry.managerRemark && !reviewOpen && (
        <div className="bg-emerald-50/70 border border-emerald-200 rounded-lg px-3.5 py-2.5 text-xs text-emerald-950 flex items-start justify-between gap-3">
          <div>
            <p className="font-semibold text-emerald-900">
              Manager Feedback ({entry.reviewedBy || 'Project Manager'})
            </p>
            <p className="text-emerald-800 mt-0.5">{entry.managerRemark}</p>
          </div>
          {entry.reviewedAt && (
            <span className="text-[10px] text-emerald-700 shrink-0">
              {formatDateTime(entry.reviewedAt)}
            </span>
          )}
        </div>
      )}

      {/* Manager Inline Review Box */}
      {isManager && reviewOpen && (
        <div className="bg-cyan-50/70 border border-cyan-200 rounded-lg p-3.5 space-y-2.5 text-xs">
          <label className="block font-semibold text-cyan-950">
            Manager Review Remark for {entry.loggedByName}
          </label>
          <input
            type="text"
            value={remark}
            onChange={(e) => setRemark(e.target.value)}
            placeholder="Enter review notes, quality check instructions, or next steps..."
            className="w-full h-9 px-3 bg-white border border-cyan-200 rounded-md focus:outline-none focus:border-cyan-500"
          />
          <div className="flex flex-wrap items-center justify-end gap-2">
            <button
              type="button"
              onClick={() => setReviewOpen(false)}
              className="px-3 py-1.5 rounded-md border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={() => {
                reviewWorkProgress(entry.id, 'Needs Attention', remark || 'Please review highlighted site item.');
                setReviewOpen(false);
              }}
              className="px-3 py-1.5 rounded-md bg-amber-500 hover:bg-amber-600 text-white font-semibold cursor-pointer"
            >
              Flag Needs Attention
            </button>
            <button
              type="button"
              onClick={() => {
                reviewWorkProgress(entry.id, 'Reviewed', remark || 'Verified & approved by Manager.');
                setReviewOpen(false);
              }}
              className="px-3.5 py-1.5 rounded-md bg-[#18b277] hover:bg-[#139b66] text-white font-semibold cursor-pointer"
            >
              Save &amp; Mark Reviewed
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
