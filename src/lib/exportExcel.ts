import * as XLSX from 'xlsx';
import { QuarterData, Company, Department } from '@/types';
import { formatCurrency } from './format';

export function exportToExcel(data: QuarterData) {
  const wb = XLSX.utils.book_new();
  const title = `${data.year}년 ${data.quarter}Q`;

  // Sheet 1: Summary
  const departments: Department[] = ['재무팀', '디지털전략팀', '그룹경영기획팀', 'OBM', '영업관리'];
  const summaryRows: any[][] = [
    [`${title} FVPL/FVOCI 순장부가액 현황`],
    [],
    ['구분', '업체수', '완료', '확인필요', '미수신'],
    ['전체', data.companies.length,
      data.companies.filter(c => c.status === '완료').length,
      data.companies.filter(c => c.status === '확인필요').length,
      data.companies.filter(c => c.status === '미수신').length],
    [],
    ['담당부서별'],
  ];
  departments.forEach(dept => {
    const deptCompanies = data.companies.filter(c => c.department === dept);
    if (deptCompanies.length > 0) {
      summaryRows.push([
        dept,
        deptCompanies.length,
        deptCompanies.filter(c => c.status === '완료').length,
        deptCompanies.filter(c => c.status === '확인필요').length,
        deptCompanies.filter(c => c.status === '미수신').length,
      ]);
    }
  });
  summaryRows.push([]);
  summaryRows.push(['분류별']);
  const fvpl = data.companies.filter(c => c.classification === 'FVPL');
  const fvoci = data.companies.filter(c => c.classification === 'FVOCI');
  summaryRows.push(['FVPL', fvpl.length]);
  summaryRows.push(['FVOCI', fvoci.length]);

  const ws1 = XLSX.utils.aoa_to_sheet(summaryRows);
  ws1['!cols'] = [{ wch: 20 }, { wch: 10 }, { wch: 10 }, { wch: 10 }, { wch: 10 }];
  XLSX.utils.book_append_sheet(wb, ws1, '요약');

  // Sheet 2: Company Details
  const headers = [
    '번호', '담당부서', '업체명', '분류', '주식종류', '통화',
    '자본총계', '지분율(%)', '순장부가액',
    '주권미발행확인서 일자', '주권미발행확인서 주식수',
    '주주명부 일자', '주주명부 주식수',
    '상태', '비고'
  ];
  const detailRows: any[][] = [headers];
  data.companies.forEach((c, i) => {
    detailRows.push([
      i + 1,
      c.department,
      c.companyName,
      c.classification,
      c.stockType,
      c.currency,
      c.totalEquity,
      c.shareholdingRatio,
      c.netBookValue,
      c.certificateInfo?.date || '',
      c.certificateInfo?.shares || '',
      c.shareholderRegistry?.date || '',
      c.shareholderRegistry?.shares || '',
      c.status,
      c.notes,
    ]);
  });

  const ws2 = XLSX.utils.aoa_to_sheet(detailRows);
  ws2['!cols'] = [
    { wch: 5 }, { wch: 16 }, { wch: 20 }, { wch: 8 }, { wch: 10 }, { wch: 6 },
    { wch: 18 }, { wch: 10 }, { wch: 18 },
    { wch: 14 }, { wch: 14 }, { wch: 14 }, { wch: 14 },
    { wch: 10 }, { wch: 20 }
  ];
  XLSX.utils.book_append_sheet(wb, ws2, '업체별 상세');

  // Sheet 3: Evidence Status
  const evidenceHeaders = ['번호', '업체명', '재무제표', '주권미발행확인서', '주주명부'];
  const evidenceRows: any[][] = [evidenceHeaders];
  data.companies.forEach((c, i) => {
    const hasFS = c.evidenceFiles.some(e => e.type === 'financial_statement') ? 'O' : 'X';
    const hasCert = c.evidenceFiles.some(e => e.type === 'certificate') ? 'O' : 'X';
    const hasReg = c.evidenceFiles.some(e => e.type === 'shareholder_registry') ? 'O' : 'X';
    evidenceRows.push([i + 1, c.companyName, hasFS, hasCert, hasReg]);
  });

  const ws3 = XLSX.utils.aoa_to_sheet(evidenceRows);
  ws3['!cols'] = [{ wch: 5 }, { wch: 20 }, { wch: 14 }, { wch: 18 }, { wch: 12 }];
  XLSX.utils.book_append_sheet(wb, ws3, '증빙현황');

  XLSX.writeFile(wb, `FVPL_FVOCI_${data.year}_${data.quarter}Q.xlsx`);
}
