'use client';

import { useState, useEffect } from 'react';
import { Company, Classification, Department, StockType, Currency, Status } from '@/types';
import { generateId, computeNetBookValue } from '@/lib/storage';

interface Props {
  isOpen: boolean;
  company: Company | null;  // null = add mode
  onSave: (company: Company) => void;
  onClose: () => void;
}

const defaultCompany: Omit<Company, 'id'> = {
  companyName: '',
  classification: 'FVPL',
  department: '재무팀',
  totalEquity: 0,
  currency: 'KRW',
  stockType: '보통주',
  shareholdingRatio: 0,
  netBookValue: 0,
  certificateInfo: null,
  shareholderRegistry: null,
  status: '미수신',
  evidenceFiles: [],
  notes: '',
};

export default function CompanyFormModal({ isOpen, company, onSave, onClose }: Props) {
  const [form, setForm] = useState<Company>({ id: '', ...defaultCompany });
  const [certEnabled, setCertEnabled] = useState(false);
  const [regEnabled, setRegEnabled] = useState(false);

  useEffect(() => {
    if (company) {
      setForm({ ...company });
      setCertEnabled(!!company.certificateInfo);
      setRegEnabled(!!company.shareholderRegistry);
    } else {
      setForm({ id: generateId(), ...defaultCompany });
      setCertEnabled(false);
      setRegEnabled(false);
    }
  }, [company, isOpen]);

  if (!isOpen) return null;

  const computed = computeNetBookValue(form);

  const handleSave = () => {
    if (!form.companyName.trim()) {
      alert('업체명을 입력해주세요.');
      return;
    }
    const saved: Company = {
      ...form,
      netBookValue: computed,
      certificateInfo: certEnabled ? form.certificateInfo : null,
      shareholderRegistry: regEnabled ? form.shareholderRegistry : null,
    };
    onSave(saved);
  };

  const updateField = <K extends keyof Company>(key: K, value: Company[K]) => {
    setForm(prev => ({ ...prev, [key]: value }));
  };

  const inputCls = "w-full bg-slate-800 border border-slate-600 text-slate-200 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none";
  const labelCls = "block text-xs text-slate-400 mb-1";

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm" onClick={onClose}>
      <div
        className="bg-slate-900 border border-slate-700 rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto p-6 shadow-2xl"
        onClick={e => e.stopPropagation()}
      >
        <h2 className="text-lg font-bold text-white mb-6">
          {company ? '업체 수정' : '업체 추가'}
        </h2>

        <div className="grid grid-cols-2 gap-4 mb-4">
          <div className="col-span-2">
            <label className={labelCls}>업체명 *</label>
            <input
              type="text"
              value={form.companyName}
              onChange={e => updateField('companyName', e.target.value)}
              className={inputCls}
              placeholder="업체명 입력"
            />
          </div>

          <div>
            <label className={labelCls}>분류</label>
            <select
              value={form.classification}
              onChange={e => updateField('classification', e.target.value as Classification)}
              className={inputCls}
            >
              <option value="FVPL">FVPL</option>
              <option value="FVOCI">FVOCI</option>
            </select>
          </div>

          <div>
            <label className={labelCls}>담당부서</label>
            <select
              value={form.department}
              onChange={e => updateField('department', e.target.value as Department)}
              className={inputCls}
            >
              <option value="재무팀">재무팀</option>
              <option value="디지털전략팀">디지털전략팀</option>
              <option value="그룹경영기획팀">그룹경영기획팀</option>
              <option value="OBM">OBM</option>
              <option value="영업관리">영업관리</option>
            </select>
          </div>

          <div>
            <label className={labelCls}>주식종류</label>
            <select
              value={form.stockType}
              onChange={e => updateField('stockType', e.target.value as StockType)}
              className={inputCls}
            >
              <option value="보통주">보통주</option>
              <option value="우선주">우선주</option>
              <option value="전환우선주">전환우선주</option>
              <option value="RCPS">RCPS</option>
            </select>
          </div>

          <div>
            <label className={labelCls}>통화</label>
            <select
              value={form.currency}
              onChange={e => updateField('currency', e.target.value as Currency)}
              className={inputCls}
            >
              <option value="KRW">KRW (원)</option>
              <option value="USD">USD ($)</option>
              <option value="HKD">HKD (HK$)</option>
            </select>
          </div>

          <div>
            <label className={labelCls}>자본총계</label>
            <input
              type="number"
              value={form.totalEquity || ''}
              onChange={e => updateField('totalEquity', Number(e.target.value) || 0)}
              className={inputCls}
              placeholder="0"
            />
            {form.totalEquity > 0 && (
              <div className="text-xs text-slate-500 mt-1">
                {form.totalEquity.toLocaleString('ko-KR')}
              </div>
            )}
          </div>

          <div>
            <label className={labelCls}>지분율 (%)</label>
            <input
              type="number"
              step="0.01"
              value={form.shareholdingRatio || ''}
              onChange={e => updateField('shareholdingRatio', Number(e.target.value) || 0)}
              className={inputCls}
              placeholder="0.00"
            />
          </div>
        </div>

        {/* Computed net book value */}
        <div className="bg-slate-800/50 border border-slate-700 rounded-xl p-4 mb-4">
          <div className="flex items-center justify-between">
            <span className="text-sm text-slate-400">순장부가액 (자동계산)</span>
            <span className="text-lg font-bold text-blue-400 font-mono">
              {computed > 0 ? computed.toLocaleString('ko-KR') : '-'}
            </span>
          </div>
          <div className="text-xs text-slate-500 mt-1">
            = 자본총계 x 지분율(%) / 100
          </div>
        </div>

        {/* Certificate info */}
        <div className="mb-4">
          <label className="flex items-center gap-2 text-sm text-slate-300 mb-2 cursor-pointer">
            <input
              type="checkbox"
              checked={certEnabled}
              onChange={e => {
                setCertEnabled(e.target.checked);
                if (e.target.checked && !form.certificateInfo) {
                  updateField('certificateInfo', { date: '', shares: 0 });
                }
              }}
              className="rounded border-slate-600 bg-slate-800 text-blue-500"
            />
            주권미발행확인서
          </label>
          {certEnabled && (
            <div className="grid grid-cols-2 gap-3 ml-6">
              <div>
                <label className={labelCls}>일자</label>
                <input
                  type="date"
                  value={form.certificateInfo?.date || ''}
                  onChange={e => updateField('certificateInfo', { ...form.certificateInfo!, date: e.target.value })}
                  className={inputCls}
                />
              </div>
              <div>
                <label className={labelCls}>주식수</label>
                <input
                  type="number"
                  value={form.certificateInfo?.shares || ''}
                  onChange={e => updateField('certificateInfo', { ...form.certificateInfo!, shares: Number(e.target.value) || 0 })}
                  className={inputCls}
                  placeholder="0"
                />
              </div>
            </div>
          )}
        </div>

        {/* Shareholder registry */}
        <div className="mb-4">
          <label className="flex items-center gap-2 text-sm text-slate-300 mb-2 cursor-pointer">
            <input
              type="checkbox"
              checked={regEnabled}
              onChange={e => {
                setRegEnabled(e.target.checked);
                if (e.target.checked && !form.shareholderRegistry) {
                  updateField('shareholderRegistry', { date: '', shares: 0 });
                }
              }}
              className="rounded border-slate-600 bg-slate-800 text-blue-500"
            />
            주주명부
          </label>
          {regEnabled && (
            <div className="grid grid-cols-2 gap-3 ml-6">
              <div>
                <label className={labelCls}>일자</label>
                <input
                  type="date"
                  value={form.shareholderRegistry?.date || ''}
                  onChange={e => updateField('shareholderRegistry', { ...form.shareholderRegistry!, date: e.target.value })}
                  className={inputCls}
                />
              </div>
              <div>
                <label className={labelCls}>주식수</label>
                <input
                  type="number"
                  value={form.shareholderRegistry?.shares || ''}
                  onChange={e => updateField('shareholderRegistry', { ...form.shareholderRegistry!, shares: Number(e.target.value) || 0 })}
                  className={inputCls}
                  placeholder="0"
                />
              </div>
            </div>
          )}
        </div>

        {/* Status */}
        <div className="grid grid-cols-2 gap-4 mb-4">
          <div>
            <label className={labelCls}>상태</label>
            <select
              value={form.status}
              onChange={e => updateField('status', e.target.value as Status)}
              className={inputCls}
            >
              <option value="완료">완료</option>
              <option value="확인필요">확인필요</option>
              <option value="미수신">미수신</option>
            </select>
          </div>
          <div>
            <label className={labelCls}>비고</label>
            <input
              type="text"
              value={form.notes}
              onChange={e => updateField('notes', e.target.value)}
              className={inputCls}
              placeholder="메모"
            />
          </div>
        </div>

        {/* Buttons */}
        <div className="flex justify-end gap-3 pt-4 border-t border-slate-700">
          <button
            onClick={onClose}
            className="px-4 py-2 text-sm rounded-lg bg-slate-800 text-slate-300 hover:bg-slate-700 transition-colors"
          >
            취소
          </button>
          <button
            onClick={handleSave}
            className="px-4 py-2 text-sm rounded-lg bg-blue-600 text-white hover:bg-blue-500 transition-colors"
          >
            {company ? '수정' : '추가'}
          </button>
        </div>
      </div>
    </div>
  );
}
