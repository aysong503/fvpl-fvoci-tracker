'use client';

import { Company, Department, Classification } from '@/types';

interface Props {
  companies: Company[];
}

export default function Dashboard({ companies }: Props) {
  const total = companies.length;
  const completed = companies.filter(c => c.status === '완료').length;
  const needCheck = companies.filter(c => c.status === '확인필요').length;
  const notReceived = companies.filter(c => c.status === '미수신').length;

  const departments: Department[] = ['재무팀', '디지털전략팀', '그룹경영기획팀', 'OBM', '영업관리'];
  const deptCounts = departments.map(dept => ({
    dept,
    count: companies.filter(c => c.department === dept).length,
  })).filter(d => d.count > 0);

  const fvplCount = companies.filter(c => c.classification === 'FVPL').length;
  const fvociCount = companies.filter(c => c.classification === 'FVOCI').length;

  const progressPct = total > 0 ? Math.round((completed / total) * 100) : 0;

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
      {/* Progress */}
      <div className="bg-slate-800/50 border border-slate-700 rounded-xl p-4">
        <div className="text-xs text-slate-400 mb-1">진행률</div>
        <div className="text-2xl font-bold text-white mb-2">{progressPct}%</div>
        <div className="w-full bg-slate-700 rounded-full h-2">
          <div
            className="bg-blue-500 h-2 rounded-full transition-all duration-500"
            style={{ width: `${progressPct}%` }}
          />
        </div>
        <div className="flex justify-between mt-2 text-xs text-slate-500">
          <span>{completed}/{total} 완료</span>
        </div>
      </div>

      {/* Status breakdown */}
      <div className="bg-slate-800/50 border border-slate-700 rounded-xl p-4">
        <div className="text-xs text-slate-400 mb-3">상태별 현황</div>
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
              <span className="text-sm text-slate-300">완료</span>
            </div>
            <span className="text-sm font-medium text-white">{completed}</span>
          </div>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-2.5 h-2.5 rounded-full bg-amber-500" />
              <span className="text-sm text-slate-300">확인필요</span>
            </div>
            <span className="text-sm font-medium text-white">{needCheck}</span>
          </div>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-2.5 h-2.5 rounded-full bg-red-500" />
              <span className="text-sm text-slate-300">미수신</span>
            </div>
            <span className="text-sm font-medium text-white">{notReceived}</span>
          </div>
        </div>
      </div>

      {/* Department breakdown */}
      <div className="bg-slate-800/50 border border-slate-700 rounded-xl p-4">
        <div className="text-xs text-slate-400 mb-3">담당부서별</div>
        <div className="space-y-2">
          {deptCounts.map(d => (
            <div key={d.dept} className="flex items-center justify-between">
              <span className="text-sm text-slate-300">{d.dept}</span>
              <span className="text-sm font-medium text-white">{d.count}</span>
            </div>
          ))}
          {deptCounts.length === 0 && (
            <div className="text-sm text-slate-500">데이터 없음</div>
          )}
        </div>
      </div>

      {/* Classification */}
      <div className="bg-slate-800/50 border border-slate-700 rounded-xl p-4">
        <div className="text-xs text-slate-400 mb-3">분류별</div>
        <div className="space-y-3">
          <div>
            <div className="flex justify-between mb-1">
              <span className="text-sm text-slate-300">FVPL</span>
              <span className="text-sm font-medium text-white">{fvplCount}</span>
            </div>
            <div className="w-full bg-slate-700 rounded-full h-1.5">
              <div
                className="bg-violet-500 h-1.5 rounded-full"
                style={{ width: total > 0 ? `${(fvplCount / total) * 100}%` : '0%' }}
              />
            </div>
          </div>
          <div>
            <div className="flex justify-between mb-1">
              <span className="text-sm text-slate-300">FVOCI</span>
              <span className="text-sm font-medium text-white">{fvociCount}</span>
            </div>
            <div className="w-full bg-slate-700 rounded-full h-1.5">
              <div
                className="bg-cyan-500 h-1.5 rounded-full"
                style={{ width: total > 0 ? `${(fvociCount / total) * 100}%` : '0%' }}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
