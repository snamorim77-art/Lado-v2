export type AppointmentStatus = 'Confirmado' | 'Pendente' | 'Concluído' | 'Cancelado';
export type AttendanceType = 'consultorio' | 'domicilio';

export interface Appointment {
  id: string;
  clientName: string;
  clientAvatar: string;
  clientPhone?: string;
  serviceName: string;
  category: string;
  date: string; // YYYY-MM-DD
  startTime: string; // e.g. "09:00 AM" or "10:30"
  endTime: string; // e.g. "10:00 AM" or "11:30"
  room: string; // e.g. "Consultório 1", "Atendimento em Domicílio"
  status: AppointmentStatus;
  price: number;
  notes?: string;
  // Home visit & Financial checkout fields
  attendanceType?: AttendanceType;
  address?: string;
  travelFee?: number;
  distanceKm?: number;
  paymentMethod?: string;
}

export interface AnamneseQuestion {
  id: string;
  label: string;
  type: 'text' | 'textarea' | 'select' | 'checkbox' | 'scale' | 'multiselect';
  options?: string[];
  placeholder?: string;
  required?: boolean;
}

export interface AnamneseTemplate {
  id: string;
  title: string;
  category: string;
  description: string;
  questions: AnamneseQuestion[];
}

export interface ClientAnamneseRecord {
  id: string;
  clientId?: string;
  templateId: string;
  templateTitle: string;
  category: string;
  date: string; // YYYY-MM-DD
  answers: Record<string, any>;
  painLevel?: number; // 0-10 scale
  mainComplaint?: string;
  allergies?: string | string[];
  medications?: string | string[];
  observations?: string;
  signedByClient?: boolean;
  signatureDate?: string;
  professionalName?: string;
  status?: string;
}

export interface ClientAuditLog {
  id: string;
  clientId?: string;
  action:
    | 'appointment_created'
    | 'appointment_updated'
    | 'appointment_completed'
    | 'appointment_deleted'
    | 'anamnese_created'
    | 'anamnese_updated'
    | 'client_updated'
    | 'profile_created'
    | string;
  title?: string;
  description: string;
  timestamp: string; // ISO date-time or formatted
  user?: string;
  author?: string;
}

export interface Client {
  id: string;
  name: string;
  phone: string;
  email: string;
  birthDate?: string; // YYYY-MM-DD
  address?: string;
  createdAt: string; // YYYY-MM-DD
  avatar?: string;
  totalAppointments: number;
  totalSpent: number;
  lastVisit: string;
  notes?: string;
  tags?: string[];
  anamneses?: ClientAnamneseRecord[];
  auditLogs?: ClientAuditLog[];
}

export interface Expense {
  id: string;
  description: string;
  amount: number;
  category: 'Aluguel' | 'Materiais' | 'Marketing' | 'Equipamentos' | 'Impostos' | 'Software & Gestão' | 'Outros';
  date: string;
  paymentMethod: string;
}

export interface Income {
  id: string;
  description: string;
  amount: number;
  category: 'Atendimento' | 'Venda de Produtos' | 'Pacotes' | 'Consultoria' | 'Outros';
  date: string;
  paymentMethod: string;
  clientName?: string;
}

export type TransactionType = 'INCOME' | 'EXPENSE';
export type FinancialTransactionStatus = 'liquidado' | 'previsto' | 'pendente' | 'cancelado';

export interface FinancialTransaction {
  id: string;
  type: TransactionType;
  title: string;
  description: string;
  category: string;
  amount: number;
  date: string; // YYYY-MM-DD
  time?: string;
  paymentMethod: string;
  status: FinancialTransactionStatus;
  clientName?: string;
  serviceName?: string;
  room?: string;
  address?: string;
  travelFee?: number;
  documentId?: string;
}

// Backward compatibility alias
export type BankStatementTransaction = FinancialTransaction;

export interface ServiceItem {
  id: string;
  name: string;
  durationMinutes: number;
  price: number;
  category: string;
  description?: string;
}

export interface User {
  name: string;
  title: string;
  avatar: string;
  monthlyGoal: number;
  currentRevenue: number;
  clinicName: string;
  phone: string;
  email: string;
}

export type TabType = 'inicio' | 'agenda' | 'clientes' | 'financeiro';
