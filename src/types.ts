export type RiskLevel = 'LOW' | 'MEDIUM' | 'HIGH';
export type StudentStatus = 'ACTIVE' | 'DROPPED' | 'RECOVERED';
export type CallOutcome = 'ANSWERED' | 'UNANSWERED' | 'WILL_COME' | 'BUSY' | 'DROPPED_OUT' | 'ENGAGEMENT';

export type RiskReason = 'FINANCIAL' | 'FAMILY' | 'INTEREST' | 'DISTANCE' | 'HEALTH' | 'OTHER';

export type EngagementType = 'WELCOME_KIT' | 'ORIENTATION' | 'WHATSAPP_ADD' | 'STUDY_MATERIAL' | 'COUNSELING';

export interface CallRecord {
  id: string;
  timestamp: string;
  outcome: CallOutcome;
  engagementType?: EngagementType;
  note: string;
}

export interface Student {
  id: string;
  name: string;
  phone: string;
  fatherName?: string;
  fatherPhone?: string;
  traineeCode?: string;
  riskLevel: RiskLevel;
  status: StudentStatus;
  unansweredCalls: number;
  lastContactedAt?: string;
  courseName: string;
  reasons: string[];
  history: CallRecord[];
  createdAt: string;
}

export const AT_RISK_THRESHOLD = 3; // After 3 unanswered calls, risk becomes HIGH
