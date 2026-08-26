// Utility functions for client data formatting, initials, and age calculation
import { Appointment } from '../types';

export function getInitials(name: string): string {
  if (!name) return 'CL';
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) {
    return parts[0].substring(0, 2).toUpperCase();
  }
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export function formatBRDate(isoDateStr?: string): string {
  if (!isoDateStr) return '';
  const parts = isoDateStr.split('-');
  if (parts.length !== 3) return isoDateStr;
  const [year, month, day] = parts;
  return `${day}/${month}/${year}`;
}

export function formatTimelineDate(isoDateStr: string): string {
  if (!isoDateStr) return '';
  const parts = isoDateStr.split('-');
  if (parts.length !== 3) return isoDateStr;
  const [year, month, day] = parts.map(Number);
  
  const months = [
    'Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun',
    'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'
  ];
  
  const monthName = months[month - 1] || '';
  return `${day} de ${monthName}, ${year}`;
}

export function calculateAge(birthDateStr?: string): number | null {
  if (!birthDateStr) return null;
  const [bYear, bMonth, bDay] = birthDateStr.split('-').map(Number);
  if (!bYear || !bMonth || !bDay) return null;

  // Reference year 2026 or current year
  const today = new Date(2026, 9, 13); // Oct 13, 2026 (app benchmark)
  let age = today.getFullYear() - bYear;
  const m = today.getMonth() + 1 - bMonth;
  if (m < 0 || (m === 0 && today.getDate() < bDay)) {
    age--;
  }
  return age >= 0 ? age : null;
}

export function calculateDuration(fromIsoStr?: string, toIsoStr = '2026-10-13'): string {
  if (!fromIsoStr) return 'Recente';
  const [fromY, fromM, fromD] = fromIsoStr.split('-').map(Number);
  const [toY, toM, toD] = toIsoStr.split('-').map(Number);

  const from = new Date(fromY, fromM - 1, fromD);
  const to = new Date(toY, toM - 1, toD);

  const diffMs = to.getTime() - from.getTime();
  const diffDays = Math.max(0, Math.floor(diffMs / (1000 * 60 * 60 * 24)));

  if (diffDays === 0) return 'Cadastrado hoje';
  if (diffDays < 30) return `${diffDays} ${diffDays === 1 ? 'dia' : 'dias'} de vínculo`;
  
  const diffMonths = Math.floor(diffDays / 30);
  if (diffMonths < 12) {
    return `${diffMonths} ${diffMonths === 1 ? 'mês' : 'meses'} (${diffDays} dias)`;
  }

  const years = Math.floor(diffMonths / 12);
  const remMonths = diffMonths % 12;
  if (remMonths === 0) {
    return `${years} ${years === 1 ? 'ano' : 'anos'} (${diffDays} dias)`;
  }
  return `${years} ${years === 1 ? 'ano' : 'anos'} e ${remMonths}m (${diffDays} dias)`;
}

export type TimelineAppointmentState =
  | 'confirmed_done'       // Confirmado / Realizado (sessão já concluída no passado ou finalizada)
  | 'confirmed_upcoming'   // Confirmado / A Realizar (sessão confirmada para hoje ou data futura)
  | 'pending'              // Pendente de confirmação
  | 'cancelled';           // Cancelado

export interface TimelineStateInfo {
  type: TimelineAppointmentState;
  label: string;
  badgeLabel: string;
  badgeClass: string;
  nodeBgClass: string;
  cardBorderClass: string;
  statusIcon: 'check-done' | 'calendar-upcoming' | 'clock-pending' | 'x-cancelled';
  description: string;
}

export function getAppointmentTimelineState(
  appointment: Appointment,
  benchmarkToday = '2026-10-13'
): TimelineStateInfo {
  const isPast = appointment.date < benchmarkToday;
  const isToday = appointment.date === benchmarkToday;
  const isFuture = appointment.date > benchmarkToday;

  if (appointment.status === 'Cancelado') {
    return {
      type: 'cancelled',
      label: 'Cancelado',
      badgeLabel: 'Cancelado',
      badgeClass: 'bg-rose-100 text-rose-700 border border-rose-200/80',
      nodeBgClass: 'bg-rose-500',
      cardBorderClass: 'border-l-4 border-rose-400',
      statusIcon: 'x-cancelled',
      description: 'Atendimento cancelado',
    };
  }

  if (appointment.status === 'Pendente') {
    return {
      type: 'pending',
      label: 'Pendente (Aguardando)',
      badgeLabel: 'Pendente',
      badgeClass: 'bg-amber-100 text-amber-800 border border-amber-300/80',
      nodeBgClass: 'bg-amber-500',
      cardBorderClass: 'border-l-4 border-amber-400',
      statusIcon: 'clock-pending',
      description: 'Aguardando confirmação',
    };
  }

  // If status is 'Concluído' OR (status is 'Confirmado' and date is in past)
  if (appointment.status === 'Concluído' || isPast) {
    return {
      type: 'confirmed_done',
      label: 'Confirmado • Realizado',
      badgeLabel: 'Confirmado / Realizado',
      badgeClass: 'bg-emerald-100 text-emerald-800 border border-emerald-300 font-bold shadow-xs',
      nodeBgClass: 'bg-emerald-600',
      cardBorderClass: 'border-l-4 border-emerald-500 bg-emerald-50/20',
      statusIcon: 'check-done',
      description: 'Sessão concluída com sucesso',
    };
  }

  // If status is 'Confirmado' and date is today or future
  return {
    type: 'confirmed_upcoming',
    label: isToday ? 'Confirmado • A Realizar (Hoje)' : 'Confirmado • A Realizar',
    badgeLabel: isToday ? 'Confirmado / A Realizar (Hoje)' : 'Confirmado / A Realizar',
    badgeClass: 'bg-[#5551ff] text-white font-bold shadow-sm shadow-[#5551ff]/20',
    nodeBgClass: 'bg-[#5551ff]',
    cardBorderClass: 'border-l-4 border-[#5551ff] bg-indigo-50/25 ring-1 ring-[#5551ff]/20',
    statusIcon: 'calendar-upcoming',
    description: isToday ? 'Agendado para o dia de hoje' : 'Sessão futura confirmada',
  };
}
