export type UserRole = 'admin' | 'user' | 'guest';

export interface ChatMessage {
  role: 'user' | 'model';
  text: string;
  confidence?: number;
}

export interface AuditCheck {
  ar: string;
  en: string;
}

export interface AuditReport {
  readinessScore: number;
  complianceLevel: 'HIGH' | 'MEDIUM' | 'LOW';
  summary?: {
    ar: string;
    en: string;
  };
  inconsistencies: AuditCheck[];
  missingData: AuditCheck[];
  recommendations: AuditCheck[];
  savingsAndEfficiency: {
    financial: AuditCheck;
    operational: AuditCheck;
  };
}

export interface Message {
  role: 'user' | 'model';
  content: string;
  timestamp: string;
}

export interface Chat {
  id?: string;
  uid: string;
  title: string;
  createdAt: any;
  messages: Message[];
}

export interface AuditIssue {
  type: 'error' | 'warning' | 'info';
  message: string;
}

export interface Audit {
  id?: string;
  uid: string;
  type: 'document' | 'legal' | 'gold';
  fileName: string;
  fileType?: string;
  readiness: number;
  riskScore: number;
  riskReason?: string;
  suggestion?: string;
  issues: AuditIssue[];
  valueValidation?: { status: 'valid' | 'invalid' | 'suspicious'; details: string };
  weightConsistency?: { status: 'consistent' | 'inconsistent'; details: string };
  hsCodeValidity?: { status: 'valid' | 'invalid' | 'uncertain'; code?: string; description?: string; details: string };
  mandatoryFields?: { status: 'complete' | 'incomplete'; missingFields: string[] };
  legalReport?: LegalAuditReport;
  goldReport?: any; // Using any for GICSReport as it's complex and defined in the component
  createdAt: any;
}

export interface LegalDocumentData {
  type: 'trade_license' | 'representative_card' | 'activity_permit';
  status: 'valid' | 'expiring_soon' | 'expired' | 'missing';
  expiryDate?: string;
  daysUntilExpiry?: number;
  extractedData: Record<string, string>;
  issues: string[];
}

export interface LegalAuditAlert {
  type: 'info' | 'warning' | 'critical';
  message: string;
  daysRemaining?: number;
}

export interface LegalAuditReport {
  overallStatus: 'accepted' | 'needs_completion' | 'rejected';
  complianceScore: number;
  documents: {
    tradeLicense: LegalDocumentData;
    representativeCard: LegalDocumentData;
    activityPermit: LegalDocumentData;
  };
  requirements: string[];
  recommendations: string[];
  alerts: LegalAuditAlert[];
  locationAnalysis?: {
    status: 'verified' | 'mismatch' | 'uncertain';
    details: string;
    recommendations: string[];
  };
}

export type View = 'home' | 'services' | 'serviceDetails' | 'requestService' | 'statistics' | 'notifications' | 'profile' | 'settings' | 'dashboard' | 'chat' | 'audit' | 'history' | 'gold' | 'files' | 'auditorTool' | 'advisorTool' | 'tradeAdvisor' | 'legalAuditor' | 'goldIntelligence' | 'customsDeclaration';
