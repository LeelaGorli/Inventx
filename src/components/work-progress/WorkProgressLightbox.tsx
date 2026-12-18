'use client';

import React, { useEffect } from 'react';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import { WorkProgressImage } from '@/types';

interface WorkProgressLightboxProps {
  images: WorkProgressImage[];
  activeIndex: number | null;
  title?: string;
  subtitle?: string;
  onChangeIndex: (index: number) => void;
  onClose: () => void;
}

export function WorkProgressLightbox({
  images,
  activeIndex,
  title,
  subtitle,
  onChangeIndex,
  onClose,
}: WorkProgressLightboxProps) {
  const isOpen = activeIndex !== null && images.length > 0;
  const safeIndex =
    activeIndex !== null ? Math.max(0, Math.min(images.length - 1, activeIndex)) : 0;
  const current = isOpen ? images[safeIndex] : null;

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowLeft') {
        onChangeIndex((safeIndex - 1 + images.length) % images.length);
      }
      if (e.key === 'ArrowRight') {
        onChangeIndex((safeIndex + 1) % images.length);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [images.length, isOpen, onChangeIndex, onClose, safeIndex]);

  if (!isOpen || !current) return null;

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-[70] bg-slate-950/90 backdrop-blur-xs flex flex-col justify-between p-4 sm:p-6"
    >
      {/* Top Bar */}
      <div
        onClick={(e) => e.stopPropagation()}
        className="flex items-center justify-between text-white max-w-6xl w-full mx-auto"
      >
        <div className="min-w-0">
          <p className="text-sm font-semibold truncate">{current.name}</p>
          {(title || subtitle) && (
            <p className="text-xs text-slate-300 truncate">
              {title}
              {subtitle ? ` · ${subtitle}` : ''} ({safeIndex + 1} / {images.length})
            </p>
          )}
        </div>
        <button
          type="button"
          onClick={onClose}
          className="p-2 rounded-lg bg-white/10 hover:bg-white/20 text-white cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Main Image Stage */}
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative flex-1 flex items-center justify-center max-w-6xl w-full mx-auto my-4 min-h-0"
      >
        {images.length > 1 && (
          <button
            type="button"
            onClick={() => onChangeIndex((safeIndex - 1 + images.length) % images.length)}
            className="absolute left-2 sm:left-4 z-10 p-2.5 rounded-full bg-slate-900/70 hover:bg-slate-800 text-white border border-white/15 cursor-pointer"
            title="Previous photo"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
        )}

        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={current.dataUrl}
          alt={current.name}
          className="max-h-[72vh] max-w-full object-contain rounded-xl shadow-2xl border border-white/10 bg-slate-900"
        />

        {images.length > 1 && (
          <button
            type="button"
            onClick={() => onChangeIndex((safeIndex + 1) % images.length)}
            className="absolute right-2 sm:right-4 z-10 p-2.5 rounded-full bg-slate-900/70 hover:bg-slate-800 text-white border border-white/15 cursor-pointer"
            title="Next photo"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        )}
      </div>

      {/* Bottom Thumbnail Strip */}
      {images.length > 1 && (
        <div
          onClick={(e) => e.stopPropagation()}
          className="flex items-center justify-center gap-2 overflow-x-auto pb-1 max-w-4xl mx-auto"
        >
          {images.map((img, idx) => (
            <button
              key={img.id}
              type="button"
              onClick={() => onChangeIndex(idx)}
              className={`w-16 h-12 rounded-lg overflow-hidden border-2 transition shrink-0 cursor-pointer ${
                idx === safeIndex
                  ? 'border-[#18b277] ring-2 ring-[#18b277]/40'
                  : 'border-white/20 opacity-60 hover:opacity-100'
              }`}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={img.dataUrl} alt={img.name} className="w-full h-full object-cover" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
