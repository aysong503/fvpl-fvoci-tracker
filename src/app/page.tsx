'use client';

import { useState, useEffect, useCallback } from 'react';
import { Company, EvidenceFile, QuarterData } from '@/types';
import { loadQuarterData, saveQuarterData, computeNetBookValue } from '@/lib/storage';
import { exportToExcel } from '@/lib/exportExcel';
import QuarterSelector from '@/components/QuarterSelector';
import Dashboard from '@/components/Dashboard';
import CompanyTable from '@/components/CompanyTable';
import CompanyFormModal from '@/components/CompanyFormModal';
import EvidenceModal from '@/components/EvidenceModal';

export default function Home() {
  const [year, setYear] = useState(2025);
  const [quarter, setQuarter] = useState(4);
  const [data, setData] = useState<QuarterData | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [editCompany, setEditCompany] = useState<Company | null>(null);
  const [showEvidence, setShowEvidence] = useState(false);
  const [evidenceCompany, setEvidenceCompany] = useState<Company | null>(null);

  // Load data on mount and quarter change
  useEffect(() => {
    const loaded = loadQuarterData(year, quarter);
    setData(loaded);
    setSelectedId(null);
  }, [year, quarter]);

  const save = useCallback((updated: QuarterData) => {
    setData(updated);
    saveQuarterData(updated);
  }, []);

  const handleAddCompany = () => {
    setEditCompany(null);
    setShowForm(true);
  };

  const handleEditCompany = (company: Company) => {
    setEditCompany(company);
    setShowForm(true);
  };

  const handleSaveCompany = (company: Company) => {
    if (!data) return;
    const existing = data.companies.findIndex(c => c.id === company.id);
    let newCompanies: Company[];
    if (existing >= 0) {
      newCompanies = [...data.companies];
      newCompanies[existing] = company;
    } else {
      newCompanies = [...data.companies, company];
    }
    save({ ...data, companies: newCompanies });
    setShowForm(false);
    setEditCompany(null);
  };

  const handleDeleteCompany = (id: string) => {
    if (!data) return;
    save({ ...data, companies: data.companies.filter(c => c.id !== id) });
    if (selectedId === id) setSelectedId(null);
  };

  const handleViewEvidence = (company: Company) => {
    setEvidenceCompany(company);
    setShowEvidence(true);
  };

  const handleUploadEvidence = (companyId: string, file: EvidenceFile) => {
    if (!data) return;
    const newCompanies = data.companies.map(c => {
      if (c.id === companyId) {
        return { ...c, evidenceFiles: [...c.evidenceFiles, file] };
      }
      return c;
    });
    const updated = { ...data, companies: newCompanies };
    save(updated);
    // Update modal company reference
    const updatedCompany = newCompanies.find(c => c.id === companyId);
    if (updatedCompany) setEvidenceCompany(updatedCompany);
  };

  const handleDeleteEvidence = (companyId: string, fileId: string) => {
    if (!data) return;
    const newCompanies = data.companies.map(c => {
      if (c.id === companyId) {
        return { ...c, evidenceFiles: c.evidenceFiles.filter(f => f.id !== fileId) };
      }
      return c;
    });
    const updated = { ...data, companies: newCompanies };
    save(updated);
    const updatedCompany = newCompanies.find(c => c.id === companyId);
    if (updatedCompany) setEvidenceCompany(updatedCompany);
  };

  const handleExport = () => {
    if (!data) return;
    exportToExcel(data);
  };

  if (!data) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-slate-400">로딩 중...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950">
      {/* Header */}
      <header className="bg-slate-900/80 border-b border-slate-800 backdrop-blur-sm sticky top-0 z-40">
        <div className="max-w-screen-2xl mx-auto px-4 sm:px-6 py-4">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <h1 className="text-xl font-bold text-white flex items-center gap-2">
                <svg className="w-6 h-6 text-blue-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                </svg>
                FVPL/FVOCI 순장부가액 관리
              </h1>
              <p className="text-sm text-slate-500 mt-0.5">COSMAX 매도가능금융자산 추적 시스템</p>
            </div>
            <div className="flex items-center gap-3">
              <QuarterSelector
                year={year}
                quarter={quarter}
                onYearChange={setYear}
                onQuarterChange={setQuarter}
              />
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-screen-2xl mx-auto px-4 sm:px-6 py-6">
        {/* Dashboard */}
        <Dashboard companies={data.companies} />

        {/* Toolbar */}
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-white">
            업체 목록
            <span className="text-sm font-normal text-slate-500 ml-2">
              {year}년 {quarter}Q
            </span>
          </h2>
          <div className="flex items-center gap-2">
            <button
              onClick={handleExport}
              className="flex items-center gap-2 px-4 py-2 text-sm rounded-lg bg-emerald-600/20 text-emerald-400 border border-emerald-600/30 hover:bg-emerald-600/30 transition-colors"
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
              Excel 내보내기
            </button>
            <button
              onClick={handleAddCompany}
              className="flex items-center gap-2 px-4 py-2 text-sm rounded-lg bg-blue-600 text-white hover:bg-blue-500 transition-colors"
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
              </svg>
              업체 추가
            </button>
          </div>
        </div>

        {/* Company Table */}
        <CompanyTable
          companies={data.companies}
          selectedId={selectedId}
          onSelect={setSelectedId}
          onEdit={handleEditCompany}
          onDelete={handleDeleteCompany}
          onViewEvidence={handleViewEvidence}
        />

        {/* Last modified */}
        {data.lastModified && (
          <div className="mt-4 text-xs text-slate-600 text-right">
            마지막 수정: {new Date(data.lastModified).toLocaleString('ko-KR')}
          </div>
        )}
      </main>

      {/* Modals */}
      <CompanyFormModal
        isOpen={showForm}
        company={editCompany}
        onSave={handleSaveCompany}
        onClose={() => { setShowForm(false); setEditCompany(null); }}
      />

      <EvidenceModal
        isOpen={showEvidence}
        company={evidenceCompany}
        onClose={() => { setShowEvidence(false); setEvidenceCompany(null); }}
        onUpload={handleUploadEvidence}
        onDeleteFile={handleDeleteEvidence}
      />
    </div>
  );
}
