'use client';

import { useState, useMemo } from 'react';
import { Company, Classification, Department, Status } from '@/types';
import { formatCurrency, getCurrencyLabel } from '@/lib/format';

interface Props {
  companies: Company[];
  selectedId: string | null;
  onSelect: (id: string) => void;
  onEdit: (company: Company) => void;
  onDelete: (id: string) => void;
  onViewEvidence: (company: Company) => void;
}

type SortField = 'companyName' | 'department' | 'classification' | 'totalEquity' | 'netBookValue' | 'status';
type SortDir = 'asc' | 'desc';

export default function CompanyTable({ companies, selectedId, onSelect, onEdit, onDelete, onViewEvidence }: Props) {
  const [sortField, setSortField] = useState<SortField>('companyName');
  const [sortDir, setSortDir] = useState<SortDir>('asc');
  const [filterDept, setFilterDept] = useState<string>('all');
  const [filterClass, setFilterClass] = useState<string>('all');
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [search, setSearch] = useState('');

  const toggleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDir(d => d === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDir('asc');
    }
  };

  const sortIcon = (field: SortField) => {
    if (sortField !== field) return <span className="text-slate-600 ml-1">&#8597;</span>;
    return sortDir === 'asc'
      ? <span className="text-blue-400 ml-1">&#9650;</span>
      : <span className="text-blue-400 ml-1">&#9660;</span>;
  };

  const filtered = useMemo(() => {
    let list = [...companies];
    if (filterDept !== 'all') list = list.filter(c => c.department === filterDept);
    if (filterClass !== 'all') list = list.filter(c => c.classification === filterClass);
    if (filterStatus !== 'all') list = list.filter(c => c.status === filterStatus);
    if (search.trim()) {
      const q = search.trim().toLowerCase();
      list = list.filter(c => c.companyName.toLowerCase().includes(q));
    }

    list.sort((a, b) => {
      let cmp = 0;
      switch (sortField) {
        case 'companyName': cmp = a.companyName.localeCompare(b.companyName, 'ko'); break;
        case 'department': cmp = a.department.localeCompare(b.department, 'ko'); break;
        case 'classification': cmp = a.classification.localeCompare(b.classification); break;
        case 'totalEquity': cmp = a.totalEquity - b.totalEquity; break;
        case 'netBookValue': cmp = a.netBookValue - b.netBookValue; break;
        case 'status': {
          const order: Record<Status, number> = { '미수신': 0, '확인필요': 1, '완료': 2 };
          cmp = order[a.status] - order[b.status];
          break;
        }
      }
      return sortDir === 'asc' ? cmp : -cmp;
    });
    return list;
  }, [companies, filterDept, filterClass, filterStatus, search, sortField, sortDir]);

  const statusBadge = (status: Status) => {
    const cls = {
      '완료': 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30',
      '확인필요': 'bg-amber-500/20 text-amber-400 border-amber-500/30',
      '미수신': 'bg-red-500/20 text-red-400 border-red-500/30',
    }[status];
    return <span className={`px-2 py-0.5 text-xs rounded-full border ${cls}`}>{status}</span>;
  };

  const classBadge = (cls: Classification) => {
    const style = cls === 'FVPL'
      ? 'bg-violet-500/20 text-violet-400 border-violet-500/30'
      : 'bg-cyan-500/20 text-cyan-400 border-cyan-500/30';
    return <span className={`px-2 py-0.5 text-xs rounded-full border ${style}`}>{cls}</span>;
  };

  return (
    <div>
      {/* Filters */}
      <div className="flex flex-wrap items-center gap-3 mb-4">
        <input
          type="text"
          placeholder="업체명 검색..."
          value={search}
          onChange={e => setSearch(e.target.value)}
          className="bg-slate-800 border border-slate-600 text-slate-200 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 outline-none w-48"
        />
        <select
          value={filterDept}
          onChange={e => setFilterDept(e.target.value)}
          className="bg-slate-800 border border-slate-600 text-slate-200 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 outline-none"
        >
          <option value="all">전체 부서</option>
          <option value="재무팀">재무팀</option>
          <option value="디지털전략팀">디지털전략팀</option>
          <option value="그룹경영기획팀">그룹경영기획팀</option>
          <option value="OBM">OBM</option>
          <option value="영업관리">영업관리</option>
        </select>
        <select
          value={filterClass}
          onChange={e => setFilterClass(e.target.value)}
          className="bg-slate-800 border border-slate-600 text-slate-200 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 outline-none"
        >
          <option value="all">전체 분류</option>
          <option value="FVPL">FVPL</option>
          <option value="FVOCI">FVOCI</option>
        </select>
        <select
          value={filterStatus}
          onChange={e => setFilterStatus(e.target.value)}
          className="bg-slate-800 border border-slate-600 text-slate-200 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 outline-none"
        >
          <option value="all">전체 상태</option>
          <option value="완료">완료</option>
          <option value="확인필요">확인필요</option>
          <option value="미수신">미수신</option>
        </select>
        <span className="text-sm text-slate-400 ml-auto">
          {filtered.length}건 / 전체 {companies.length}건
        </span>
      </div>

      {/* Table */}
      <div className="overflow-x-auto border border-slate-700 rounded-xl">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-slate-800/80 text-slate-400 text-xs uppercase">
              <th className="px-3 py-3 text-center w-12">#</th>
              <th className="px-3 py-3 text-left cursor-pointer select-none" onClick={() => toggleSort('department')}>
                담당부서{sortIcon('department')}
              </th>
              <th className="px-3 py-3 text-left cursor-pointer select-none" onClick={() => toggleSort('companyName')}>
                업체명{sortIcon('companyName')}
              </th>
              <th className="px-3 py-3 text-center cursor-pointer select-none" onClick={() => toggleSort('classification')}>
                분류{sortIcon('classification')}
              </th>
              <th className="px-3 py-3 text-center">주식종류</th>
              <th className="px-3 py-3 text-right cursor-pointer select-none" onClick={() => toggleSort('totalEquity')}>
                자본총계{sortIcon('totalEquity')}
              </th>
              <th className="px-3 py-3 text-right">지분율(%)</th>
              <th className="px-3 py-3 text-right cursor-pointer select-none" onClick={() => toggleSort('netBookValue')}>
                순장부가액{sortIcon('netBookValue')}
              </th>
              <th className="px-3 py-3 text-center">주권미발행</th>
              <th className="px-3 py-3 text-center">주주명부</th>
              <th className="px-3 py-3 text-center cursor-pointer select-none" onClick={() => toggleSort('status')}>
                상태{sortIcon('status')}
              </th>
              <th className="px-3 py-3 text-center w-28">작업</th>
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 && (
              <tr>
                <td colSpan={12} className="text-center py-12 text-slate-500">
                  등록된 업체가 없습니다
                </td>
              </tr>
            )}
            {filtered.map((company, idx) => (
              <tr
                key={company.id}
                className={`border-t border-slate-700/50 hover:bg-slate-800/50 cursor-pointer transition-colors ${
                  selectedId === company.id ? 'row-selected' : ''
                }`}
                onClick={() => onSelect(company.id)}
              >
                <td className="px-3 py-3 text-center text-slate-500">{idx + 1}</td>
                <td className="px-3 py-3 text-slate-300">{company.department}</td>
                <td className="px-3 py-3 text-white font-medium">{company.companyName}</td>
                <td className="px-3 py-3 text-center">{classBadge(company.classification)}</td>
                <td className="px-3 py-3 text-center text-slate-300">{company.stockType}</td>
                <td className="px-3 py-3 text-right text-slate-200 font-mono text-xs">
                  <span className="text-slate-500 mr-1">{getCurrencyLabel(company.currency)}</span>
                  {formatCurrency(company.totalEquity, company.currency)}
                </td>
                <td className="px-3 py-3 text-right text-slate-200 font-mono text-xs">
                  {company.shareholdingRatio > 0 ? `${company.shareholdingRatio}%` : '-'}
                </td>
                <td className="px-3 py-3 text-right text-slate-200 font-mono text-xs font-medium">
                  {company.netBookValue > 0 ? (
                    <>
                      <span className="text-slate-500 mr-1">{getCurrencyLabel(company.currency)}</span>
                      {formatCurrency(company.netBookValue, company.currency)}
                    </>
                  ) : '-'}
                </td>
                <td className="px-3 py-3 text-center text-xs text-slate-400">
                  {company.certificateInfo ? (
                    <div>
                      <div>{company.certificateInfo.date}</div>
                      <div>{company.certificateInfo.shares.toLocaleString('ko-KR')}주</div>
                    </div>
                  ) : '-'}
                </td>
                <td className="px-3 py-3 text-center text-xs text-slate-400">
                  {company.shareholderRegistry ? (
                    <div>
                      <div>{company.shareholderRegistry.date}</div>
                      <div>{company.shareholderRegistry.shares.toLocaleString('ko-KR')}주</div>
                    </div>
                  ) : '-'}
                </td>
                <td className="px-3 py-3 text-center">{statusBadge(company.status)}</td>
                <td className="px-3 py-3 text-center">
                  <div className="flex items-center justify-center gap-1" onClick={e => e.stopPropagation()}>
                    <button
                      onClick={() => onViewEvidence(company)}
                      className="p-1.5 rounded-lg hover:bg-slate-700 text-slate-400 hover:text-blue-400 transition-colors"
                      title="증빙보기"
                    >
                      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                      </svg>
                    </button>
                    <button
                      onClick={() => onEdit(company)}
                      className="p-1.5 rounded-lg hover:bg-slate-700 text-slate-400 hover:text-amber-400 transition-colors"
                      title="수정"
                    >
                      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                      </svg>
                    </button>
                    <button
                      onClick={() => {
                        if (confirm(`'${company.companyName}'을(를) 삭제하시겠습니까?`)) {
                          onDelete(company.id);
                        }
                      }}
                      className="p-1.5 rounded-lg hover:bg-slate-700 text-slate-400 hover:text-red-400 transition-colors"
                      title="삭제"
                    >
                      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                      </svg>
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
