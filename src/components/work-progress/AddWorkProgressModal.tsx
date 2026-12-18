'use client';

import React, { useMemo, useRef, useState } from 'react';
import { Calendar, Camera, Clock, ImagePlus, MapPin, Trash2, UploadCloud, X } from 'lucide-react';
import { useAppStore } from '@/context/AppStoreContext';
import { processWorkProgressImage } from '@/lib/imageUtils';
import { WorkProgressImage } from '@/types';

interface AddWorkProgressModalProps {
  open: boolean;
  onClose: () => void;
  defaultProjectId?: string;
}

export function AddWorkProgressModal({ open, onClose, defaultProjectId }: AddWorkProgressModalProps) {
  const { projects, addWorkProgress } = useAppStore();

  const [projectId, setProjectId] = useState(defaultProjectId || projects[0]?.id || '');
  const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [taskTitle, setTaskTitle] = useState('');
  const [areaOrLocation, setAreaOrLocation] = useState('');
  const [hoursSpent, setHoursSpent] = useState('6');
  const [completionPercent, setCompletionPercent] = useState(70);
  const [workCompleted, setWorkCompleted] = useState('');
  const [blockers, setBlockers] = useState('');
  const [images, setImages] = useState<WorkProgressImage[]>([]);
  const [uploadingImages, setUploadingImages] = useState(false);
  const [dragOver, setDragOver] = useState(false);

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const activeProjectId = defaultProjectId || projectId || projects[0]?.id || '';
  const selectedProject = useMemo(
    () => projects.find((p) => p.id === activeProjectId),
    [activeProjectId, projects]
  );

  if (!open) return null;

  const handleFilesSelected = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    const imageFiles = Array.from(files).filter((f) => f.type.startsWith('image/'));
    if (imageFiles.length === 0) return;

    setUploadingImages(true);
    try {
      const processed = await Promise.all(
        imageFiles.map((file, idx) => processWorkProgressImage(file, idx))
      );
      setImages((prev) => [...prev, ...processed]);
    } finally {
      setUploadingImages(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const removeImage = (id: string) => {
    setImages((prev) => prev.filter((img) => img.id !== id));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeProjectId || !workCompleted.trim()) return;

    addWorkProgress({
      projectId: activeProjectId,
      date,
      taskTitle: taskTitle.trim() || selectedProject?.tasks[0]?.title || 'Daily Site Execution',
      workCompleted: workCompleted.trim(),
      completionPercent,
      areaOrLocation: areaOrLocation.trim() || selectedProject?.siteAddress || '',
      hoursSpent: hoursSpent ? Number(hoursSpent) : undefined,
      blockers: blockers.trim() || undefined,
      images,
    });

    setTaskTitle('');
    setAreaOrLocation('');
    setWorkCompleted('');
    setBlockers('');
    setImages([]);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/55 backdrop-blur-[1px] flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white rounded-xl max-w-3xl w-full shadow-2xl border border-slate-200 overflow-hidden my-6">
        {/* Header */}
        <div className="px-6 py-4 bg-[#1e233a] text-white flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-[#18b277]/20 text-[#18b277] flex items-center justify-center">
              <Camera className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-sm font-semibold">Log Daily Project Work Progress</h2>
              <p className="text-[11px] text-slate-300">
                Select date, record completed site work &amp; upload multiple progress photos for Manager review.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg hover:bg-white/10 text-slate-300 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4 max-h-[82vh] overflow-y-auto text-xs">
          {/* Project & Date Row */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="md:col-span-2">
              <label className="block font-semibold text-slate-700 mb-1">Project *</label>
              <select
                value={activeProjectId}
                onChange={(e) => setProjectId(e.target.value)}
                disabled={Boolean(defaultProjectId)}
                className="w-full h-9 px-3 border border-slate-200 rounded-md bg-white focus:outline-none focus:border-[#18b277] disabled:bg-slate-50"
              >
                {projects.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name} — {p.customerName}
                  </option>
                ))}
              </select>
              {selectedProject && (
                <p className="text-[11px] text-slate-500 mt-1">
                  Customer: <strong className="text-slate-700">{selectedProject.customerName}</strong>
                </p>
              )}
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                <Calendar className="w-3.5 h-3.5 inline mr-1 text-slate-400" />
                Work Date *
              </label>
              <input
                type="date"
                required
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full h-9 px-3 border border-slate-200 rounded-md bg-white focus:outline-none focus:border-[#18b277]"
              />
            </div>
          </div>

          {/* Task Headline + Quick Task Chips */}
          <div>
            <label className="block font-semibold text-slate-700 mb-1">
              Work / Task Activity Title *
            </label>
            <input
              type="text"
              required
              value={taskTitle}
              onChange={(e) => setTaskTitle(e.target.value)}
              placeholder="e.g., SS316 Sensor Manifold Installation & Pressure Test"
              className="w-full h-9 px-3 border border-slate-200 rounded-md focus:outline-none focus:border-[#18b277]"
            />
            {selectedProject && selectedProject.tasks.length > 0 && (
              <div className="flex flex-wrap items-center gap-1.5 mt-1.5">
                <span className="text-[10px] font-semibold text-slate-400 uppercase">Quick Pick Task:</span>
                {selectedProject.tasks.map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setTaskTitle(t.title)}
                    className={`px-2 py-0.5 rounded-full text-[11px] border transition cursor-pointer ${
                      taskTitle === t.title
                        ? 'bg-emerald-50 border-[#18b277] text-emerald-800 font-semibold'
                        : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100'
                    }`}
                  >
                    {t.title}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Location, Hours, Completion % */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
            <div className="md:col-span-5">
              <label className="block font-semibold text-slate-700 mb-1">
                <MapPin className="w-3.5 h-3.5 inline mr-1 text-slate-400" />
                Site Area / Unit
              </label>
              <input
                type="text"
                value={areaOrLocation}
                onChange={(e) => setAreaOrLocation(e.target.value)}
                placeholder={selectedProject?.siteAddress || 'e.g., Reactor Bay 3'}
                className="w-full h-9 px-3 border border-slate-200 rounded-md focus:outline-none focus:border-[#18b277]"
              />
            </div>

            <div className="md:col-span-2">
              <label className="block font-semibold text-slate-700 mb-1">
                <Clock className="w-3.5 h-3.5 inline mr-1 text-slate-400" />
                Hours
              </label>
              <input
                type="number"
                min={0.5}
                max={24}
                step={0.5}
                value={hoursSpent}
                onChange={(e) => setHoursSpent(e.target.value)}
                className="w-full h-9 px-2.5 border border-slate-200 rounded-md focus:outline-none focus:border-[#18b277]"
              />
            </div>

            <div className="md:col-span-5 bg-slate-50 border border-slate-200 rounded-lg px-3.5 py-2.5">
              <div className="flex items-center justify-between mb-1">
                <span className="font-semibold text-slate-700">Project Progress %</span>
                <span className="px-2 py-0.5 rounded-full bg-[#18b277] text-white font-bold text-[11px]">
                  {completionPercent}%
                </span>
              </div>
              <input
                type="range"
                min={0}
                max={100}
                step={5}
                value={completionPercent}
                onChange={(e) => setCompletionPercent(Number(e.target.value))}
                className="w-full accent-[#18b277] cursor-pointer"
              />
            </div>
          </div>

          {/* Work Completed Details */}
          <div>
            <label className="block font-semibold text-slate-700 mb-1">
              Work Completed on {date} *
            </label>
            <textarea
              rows={3}
              required
              value={workCompleted}
              onChange={(e) => setWorkCompleted(e.target.value)}
              placeholder="Describe the exact installation, wiring, testing, or commissioning work completed today..."
              className="w-full p-2.5 border border-slate-200 rounded-md focus:outline-none focus:border-[#18b277]"
            />
          </div>

          {/* Optional Blockers */}
          <div>
            <label className="block font-semibold text-slate-700 mb-1">
              Blockers / Site Remarks for Manager (Optional)
            </label>
            <input
              type="text"
              value={blockers}
              onChange={(e) => setBlockers(e.target.value)}
              placeholder="e.g., Waiting for client permit for hot work or additional cable tray..."
              className="w-full h-9 px-3 border border-slate-200 rounded-md focus:outline-none focus:border-[#18b277]"
            />
          </div>

          {/* Multiple Image Upload Dropzone */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="font-semibold text-slate-700 flex items-center gap-1.5">
                <ImagePlus className="w-3.5 h-3.5 text-[#18b277]" />
                Site Progress Photos (Multiple Images Supported)
              </label>
              <span className="text-[11px] text-slate-500">
                {images.length} photo{images.length === 1 ? '' : 's'} attached
              </span>
            </div>

            <div
              onDragOver={(e) => {
                e.preventDefault();
                setDragOver(true);
              }}
              onDragLeave={() => setDragOver(false)}
              onDrop={(e) => {
                e.preventDefault();
                setDragOver(false);
                handleFilesSelected(e.dataTransfer.files);
              }}
              onClick={() => fileInputRef.current?.click()}
              className={`border-2 border-dashed rounded-xl p-5 text-center transition cursor-pointer ${
                dragOver
                  ? 'border-[#18b277] bg-emerald-50/70'
                  : 'border-slate-300 bg-slate-50/60 hover:border-[#18b277] hover:bg-emerald-50/30'
              }`}
            >
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                multiple
                onChange={(e) => handleFilesSelected(e.target.files)}
                className="hidden"
              />
              <UploadCloud className="w-7 h-7 text-[#18b277] mx-auto mb-1.5" />
              <p className="font-semibold text-slate-800">
                {uploadingImages
                  ? 'Processing selected photos...'
                  : 'Click to select or drag & drop multiple site photos'}
              </p>
              <p className="text-[11px] text-slate-500 mt-0.5">
                PNG, JPG, WEBP — select multiple files at once or add in batches
              </p>
            </div>

            {images.length > 0 && (
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-3">
                {images.map((img) => (
                  <div
                    key={img.id}
                    className="group relative border border-slate-200 rounded-lg overflow-hidden bg-white shadow-2xs"
                  >
                    <div className="h-24 bg-slate-100 overflow-hidden">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={img.dataUrl}
                        alt={img.name}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <button
                      type="button"
                      onClick={() => removeImage(img.id)}
                      title="Remove image"
                      className="absolute top-1.5 right-1.5 w-6 h-6 rounded-full bg-slate-900/75 hover:bg-rose-600 text-white flex items-center justify-center cursor-pointer"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                    <div className="px-2 py-1.5">
                      <p className="text-[11px] font-medium text-slate-700 truncate">{img.name}</p>
                      {img.sizeLabel && (
                        <p className="text-[10px] text-slate-400">{img.sizeLabel}</p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Footer Actions */}
          <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-md border border-slate-200 text-slate-600 hover:bg-slate-50 font-medium cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={uploadingImages}
              className="px-5 py-2 rounded-md bg-[#18b277] hover:bg-[#139b66] disabled:opacity-60 text-white font-semibold shadow-xs cursor-pointer"
            >
              Save &amp; Notify Manager
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
