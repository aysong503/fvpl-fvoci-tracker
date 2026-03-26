'use client';

interface Props {
  year: number;
  quarter: number;
  onYearChange: (year: number) => void;
  onQuarterChange: (quarter: number) => void;
}

export default function QuarterSelector({ year, quarter, onYearChange, onQuarterChange }: Props) {
  const years = [2024, 2025, 2026, 2027];
  const quarters = [1, 2, 3, 4];

  return (
    <div className="flex items-center gap-3">
      <label className="text-sm text-slate-400">기준분기</label>
      <select
        value={year}
        onChange={(e) => onYearChange(Number(e.target.value))}
        className="bg-slate-800 border border-slate-600 text-slate-200 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
      >
        {years.map(y => (
          <option key={y} value={y}>{y}년</option>
        ))}
      </select>
      <div className="flex gap-1">
        {quarters.map(q => (
          <button
            key={q}
            onClick={() => onQuarterChange(q)}
            className={`px-3 py-2 text-sm rounded-lg transition-colors ${
              quarter === q
                ? 'bg-blue-600 text-white'
                : 'bg-slate-800 text-slate-400 hover:bg-slate-700 hover:text-slate-200'
            }`}
          >
            {q}Q
          </button>
        ))}
      </div>
    </div>
  );
}
