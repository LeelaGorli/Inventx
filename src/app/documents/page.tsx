'use client';

import React, { useMemo, useState } from 'react';
import { FileText, FolderOpen, Image as ImageIcon, Upload, X } from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';
import { PageHeader } from '@/components/ui/PageHeader';
import { MasterDetailShell } from '@/components/ui/MasterDetailShell';
import { useAppStore } from '@/context/AppStoreContext';
import { DocumentFile } from '@/types';

export default function DocumentsPage() {
  const { documents, addDocument, currentUser } = useAppStore();
  const [folder, setFolder] = useState<'All' | DocumentFile['folder']>('All');
  const [uploadOpen, setUploadOpen] = useState(false);
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const [name, setName] = useState('');
  const [docFolder, setDocFolder] = useState<DocumentFile['folder']>('Site Photos');
  const [relatedTo, setRelatedTo] = useState('NXMS26173_HNRSYS_PH');

  const filtered = useMemo(
    () => (folder === 'All' ? documents : documents.filter((d) => d.folder === folder)),
    [documents, folder]
  );
  const selected = useMemo(
    () => documents.find((d) => d.id === selectedId) || null,
    [documents, selectedId]
  );

  const handleUpload = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    addDocument({
      name: name.trim(),
      folder: docFolder,
      relatedTo,
      uploadedBy: currentUser?.name || 'Rajesh Kumar',
      uploadedAt: new Date().toISOString().slice(0, 10),
      size: '1.4 MB',
      fileType: name.toLowerCase().endsWith('.jpg') || name.toLowerCase().endsWith('.png') ? 'IMG' : 'PDF',
    });
    setName('');
    setUploadOpen(false);
  };

  const listView = (
    <>
      <PageHeader
        title="Documents"
        subtitle="Centralized vault for Site Photos, Signed Extra Work Approvals, Customer POs & Tax Invoices"
        primaryActionLabel="Upload File"
        onPrimaryAction={() => setUploadOpen(true)}
      />

      <div className="p-5 space-y-4">
        <div className="flex flex-wrap gap-2 text-xs">
          {(['All', 'Site Photos', 'Extra Work Approvals', 'Invoices', 'Customer POs', 'Vendor Bills'] as const).map(
            (f) => (
              <button
                key={f}
                type="button"
                onClick={() => setFolder(f)}
                className={`px-3 py-1.5 rounded-full font-medium transition cursor-pointer inline-flex items-center gap-1.5 ${
                  folder === f
                    ? 'bg-[#1e233a] text-white'
                    : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
                }`}
              >
                <FolderOpen className="w-3.5 h-3.5" /> {f}
              </button>
            )
          )}
        </div>

        <div className="bg-white border border-slate-200 rounded-xl overflow-x-auto shadow-2xs">
          <table className="w-full text-[13px]">
            <thead className="bg-[#f9fafb] border-b border-slate-200 text-[11px] font-semibold uppercase text-slate-500">
              <tr>
                <th className="text-left px-4 py-3">File Name</th>
                <th className="text-left px-4 py-3">Folder</th>
                <th className="text-left px-4 py-3">Associated With</th>
                <th className="text-left px-4 py-3">Uploaded By</th>
                <th className="text-left px-4 py-3">Date</th>
                <th className="text-right px-4 py-3">Size</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((doc) => (
                <tr
                  key={doc.id}
                  onClick={() => setSelectedId(doc.id)}
                  className="hover:bg-slate-50 cursor-pointer"
                >
                  <td className="px-4 py-3 font-semibold text-blue-600 hover:underline">
                    <span className="inline-flex items-center gap-2">
                      {doc.fileType === 'IMG' ? (
                        <ImageIcon className="w-4 h-4 text-amber-500" />
                      ) : (
                        <FileText className="w-4 h-4 text-rose-500" />
                      )}
                      {doc.name}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-slate-600">{doc.folder}</td>
                  <td className="px-4 py-3 text-slate-700">{doc.relatedTo}</td>
                  <td className="px-4 py-3 text-slate-600">{doc.uploadedBy}</td>
                  <td className="px-4 py-3 text-slate-500">{doc.uploadedAt}</td>
                  <td className="px-4 py-3 text-right text-slate-500">{doc.size}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );

  return (
    <AppShell>
      <MasterDetailShell
        listView={listView}
        selectedItem={selected}
        onSelectItem={(d) => setSelectedId(d.id)}
        onCloseDetail={() => setSelectedId(null)}
        items={filtered}
        getId={(d) => d.id}
        listTitle="All Documents"
        filterOptions={['All', 'Site Photos', 'Extra Work Approvals', 'Invoices', 'Customer POs', 'Vendor Bills']}
        selectedFilter={folder}
        onFilterChange={(v) => setFolder(v as typeof folder)}
        onNewClick={() => setUploadOpen(true)}
        mapItem={(d) => ({
          id: d.id,
          title: d.name,
          rightPrimary: d.size,
          statusText: d.fileType,
          statusTone: d.fileType === 'IMG' ? 'amber' : 'sky',
          rightSecondary: d.uploadedAt,
          subtitle: `${d.folder} · ${d.relatedTo}`,
        })}
        detailTitle={(d) => d.name}
        renderDetail={(d) => (
          <div className="max-w-3xl bg-white border border-slate-200 rounded-xl p-6 space-y-5 text-xs shadow-2xs">
            <div className="h-44 rounded-lg border border-dashed border-slate-300 bg-slate-50 flex flex-col items-center justify-center gap-2 text-slate-500">
              {d.fileType === 'IMG' ? (
                <ImageIcon className="w-10 h-10 text-amber-500" />
              ) : (
                <FileText className="w-10 h-10 text-rose-500" />
              )}
              <p className="font-semibold text-slate-800">{d.name}</p>
              <p className="text-[11px]">{d.fileType} Document · {d.size}</p>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              <div>
                <span className="text-slate-400 block">Folder</span>
                <strong className="text-slate-900">{d.folder}</strong>
              </div>
              <div>
                <span className="text-slate-400 block">Associated With</span>
                <strong className="text-slate-900">{d.relatedTo}</strong>
              </div>
              <div>
                <span className="text-slate-400 block">Uploaded By</span>
                <strong className="text-slate-900">{d.uploadedBy}</strong>
              </div>
              <div>
                <span className="text-slate-400 block">Uploaded Date</span>
                <strong className="text-slate-900">{d.uploadedAt}</strong>
              </div>
            </div>
          </div>
        )}
      />

      {uploadOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl max-w-md w-full shadow-2xl border border-slate-200 overflow-hidden">
            <div className="px-5 py-3.5 bg-[#1e233a] text-white flex items-center justify-between">
              <h3 className="text-sm font-semibold">Upload Document (Demo)</h3>
              <button
                type="button"
                onClick={() => setUploadOpen(false)}
                className="p-1 rounded hover:bg-white/10 text-slate-300 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleUpload} className="p-5 space-y-3 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">File Name *</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Reactor_Bay_Extra_Work_Photo.jpg"
                  className="w-full h-9 px-3 border border-slate-200 rounded-md"
                />
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Folder</label>
                <select
                  value={docFolder}
                  onChange={(e) => setDocFolder(e.target.value as DocumentFile['folder'])}
                  className="w-full h-9 px-2.5 border border-slate-200 rounded-md bg-white"
                >
                  <option value="Site Photos">Site Photos</option>
                  <option value="Extra Work Approvals">Extra Work Approvals</option>
                  <option value="Customer POs">Customer POs</option>
                  <option value="Invoices">Invoices</option>
                  <option value="Vendor Bills">Vendor Bills</option>
                </select>
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Related Project / Invoice</label>
                <input
                  type="text"
                  value={relatedTo}
                  onChange={(e) => setRelatedTo(e.target.value)}
                  className="w-full h-9 px-3 border border-slate-200 rounded-md"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setUploadOpen(false)}
                  className="px-4 py-1.5 rounded border border-slate-200 text-slate-600 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="inline-flex items-center gap-1 px-4 py-1.5 rounded bg-[#18b277] text-white font-semibold hover:bg-[#139b66] cursor-pointer"
                >
                  <Upload className="w-3.5 h-3.5" /> Save Document
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </AppShell>
  );
}
