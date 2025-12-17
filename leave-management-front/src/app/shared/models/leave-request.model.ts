export interface Attachment {
  id: string;
  leaveRequestId: string;
  fileName: string;
  fileType: string;
  fileSize: number;
  uploadedAt: string;      
  uploadedBy: string;
}


export interface LeaveRequest {
  id?: string;
  userId?: string;
  userFullName?: string;
  type: LeaveType;
  startDate: string;
  endDate: string;
  halfDayStart: boolean;
  halfDayEnd: boolean;
  totalDays?: number;
  status?: LeaveStatus;
  reason: string;
  managerComment?: string;
  validatedByName?: string;
  validatedAt?: string;
  createdAt?: string;
  attachments?: Attachment[]
}

export type LeaveType = 'CP' | 'RTT' | 'SANS_SOLDE' | 'EXCEPTIONNEL' | 'MALADIE';
export type LeaveStatus = 'EN_ATTENTE' | 'VALIDEE' | 'REJETEE' | 'ANNULEE';

export const LEAVE_TYPE_LABELS: Record<LeaveType, string> = {
  CP: 'Congés Payés',
  RTT: 'RTT',
  SANS_SOLDE: 'Sans Solde',
  EXCEPTIONNEL: 'Exceptionnel',
  MALADIE: 'Maladie'
};

export const LEAVE_STATUS_LABELS: Record<LeaveStatus, string> = {
  EN_ATTENTE: 'En attente',
  VALIDEE: 'Validée',
  REJETEE: 'Rejetée',
  ANNULEE: 'Annulée'
};