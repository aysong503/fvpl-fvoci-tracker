export type Classification = 'FVPL' | 'FVOCI';
export type Department = '재무팀' | '디지털전략팀' | '그룹경영기획팀' | 'OBM' | '영업관리';
export type StockType = '보통주' | '우선주' | '전환우선주' | 'RCPS';
export type Currency = 'KRW' | 'USD' | 'HKD';
export type Status = '완료' | '확인필요' | '미수신';

export interface CertificateInfo {
  date: string;       // YYYY-MM-DD
  shares: number;
}

export interface EvidenceFile {
  id: string;
  name: string;
  type: 'financial_statement' | 'certificate' | 'shareholder_registry';
  dataUrl: string;    // base64 data URL for image
  uploadedAt: string;
}

export interface Company {
  id: string;
  companyName: string;
  classification: Classification;
  department: Department;
  totalEquity: number;
  currency: Currency;
  stockType: StockType;
  shareholdingRatio: number;  // percentage, e.g. 16.67
  netBookValue: number;       // computed: totalEquity * shareholdingRatio / 100
  certificateInfo: CertificateInfo | null;  // 주권미발행확인서
  shareholderRegistry: CertificateInfo | null;  // 주주명부
  status: Status;
  evidenceFiles: EvidenceFile[];
  notes: string;
}

export interface QuarterData {
  year: number;
  quarter: number;   // 1-4
  companies: Company[];
  lastModified: string;
}
