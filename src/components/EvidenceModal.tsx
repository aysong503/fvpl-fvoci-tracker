'use client';

import { useState, useRef } from 'react';
import { Company, EvidenceFile } from '@/types';

interface Props {
  isOpen: boolean;
  company: Company | null;
  onClose: () => void;
  onUpload: (companyId: string, file: EvidenceFile) => void;
  onDeleteFile: (companyId: string, fileId: string) => void;
}

type EvidenceType = EvidenceFile['type'];

export default function EvidenceModal({ isOpen, company, onClose, onUpload, onDeleteFile }: Props) {
  const [selectedType, setSelectedType] = useState<EvidenceType>('financial_statement');
  const [viewFile, setViewFile] = useState<EvidenceFile | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  if (!isOpen || !company) return null;

  const typeLabel: Record<EvidenceType, string> = {
    financial_statement: '재무제표',
    certificate: '주권미발행확인서',
    shareholder_registry: '주주명부',
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Accept images only
    if (!file.type.startsWith('image/')) {
      alert('이미지 파일만 업로드 가능합니다. (JPG, PNG 등)');
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const evidence: EvidenceFile = {
        id: `ev-${Date.now()}-${Math.random().toString(36).substr(2, 6)}`,
        name: file.name,
        type: selectedType,
        dataUrl: reader.result as string,
        uploadedAt: new Date().toISOString(),
      };
      onUpload(company.id, evidence);
    };
    reader.readAsDataURL(file);

    // Reset input
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const filesByType = (type: EvidenceType) => company.evidenceFiles.filter(f => f.type === type);

  return (
    <>
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm" onClick={onClose}>
        <div
          className="bg-slate-900 border border-slate-700 rounded-2xl w-full max-w-3xl max-h-[90vh] overflow-y-auto p-6 shadow-2xl"
          onClick={e => e.stopPropagation()}
        >
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-lg font-bold text-white">
              증빙자료 - {company.companyName}
            </h2>
            <button onClick={onClose} className="text-slate-400 hover:text-white transition-colors">
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          {/* Upload section */}
          <div className="bg-slate-800/50 border border-slate-700 rounded-xl p-4 mb-6">
            <div className="flex items-center gap-3">
              <select
                value={selectedType}
                onChange={e => setSelectedType(e.target.value as EvidenceType)}
                className="bg-slate-800 border border-slate-600 text-slate-200 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 outline-none"
              >
                <option value="financial_statement">재무제표</option>
                <option value="certificate">주권미발행확인서</option>
                <option value="shareholder_registry">주주명부</option>
              </select>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleFileSelect}
                className="hidden"
              />
              <button
                onClick={() => fileInputRef.current?.click()}
                className="px-4 py-2 text-sm rounded-lg bg-blue-600 text-white hover:bg-blue-500 transition-colors flex items-center gap-2"
              >
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
                이미지 업로드
              </button>
            </div>
          </div>

          {/* Evidence list by type */}
          {(['financial_statement', 'certificate', 'shareholder_registry'] as EvidenceType[]).map(type => {
            const files = filesByType(type);
            return (
              <div key={type} className="mb-4">
                <h3 className="text-sm font-medium text-slate-300 mb-2 flex items-center gap-2">
                  <span>{typeLabel[type]}</span>
                  <span className={`text-xs px-2 py-0.5 rounded-full ${
                    files.length > 0
                      ? 'bg-emerald-500/20 text-emerald-400'
                      : 'bg-slate-700 text-slate-500'
                  }`}>
                    {files.length > 0 ? `${files.length}건` : '미첨부'}
                  </span>
                </h3>
                {files.length > 0 && (
                  <div className="grid grid-cols-3 gap-3">
                    {files.map(f => (
                      <div
                        key={f.id}
                        className="relative group border border-slate-700 rounded-lg overflow-hidden bg-slate-800"
                      >
                        <img
                          src={f.dataUrl}
                          alt={f.name}
                          className="w-full h-32 object-cover cursor-pointer hover:opacity-80 transition-opacity"
                          onClick={() => setViewFile(f)}
                        />
                        <div className="p-2">
                          <div className="text-xs text-slate-400 truncate">{f.name}</div>
                          <div className="text-xs text-slate-500">
                            {new Date(f.uploadedAt).toLocaleDateString('ko-KR')}
                          </div>
                        </div>
                        <button
                          onClick={() => {
                            if (confirm('이 파일을 삭제하시겠습니까?')) {
                              onDeleteFile(company.id, f.id);
                            }
                          }}
                          className="absolute top-1 right-1 p-1 rounded bg-black/60 text-red-400 opacity-0 group-hover:opacity-100 transition-opacity hover:bg-black/80"
                        >
                          <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                          </svg>
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            );
          })}

          {company.evidenceFiles.length === 0 && (
            <div className="text-center py-8 text-slate-500">
              <svg className="w-12 h-12 mx-auto mb-3 text-slate-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
              첨부된 증빙자료가 없습니다
            </div>
          )}
        </div>
      </div>

      {/* Full image viewer */}
      {viewFile && (
        <div
          className="fixed inset-0 z-[60] flex items-center justify-center bg-black/80 backdrop-blur-sm"
          onClick={() => setViewFile(null)}
        >
          <div className="relative max-w-[90vw] max-h-[90vh]">
            <img
              src={viewFile.dataUrl}
              alt={viewFile.name}
              className="max-w-full max-h-[85vh] object-contain rounded-lg"
            />
            <div className="absolute bottom-0 left-0 right-0 p-3 bg-gradient-to-t from-black/80 to-transparent rounded-b-lg">
              <div className="text-sm text-white">{viewFile.name}</div>
            </div>
            <button
              onClick={e => { e.stopPropagation(); setViewFile(null); }}
              className="absolute top-2 right-2 p-2 rounded-full bg-black/60 text-white hover:bg-black/80"
            >
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        </div>
      )}
    </>
  );
}
