import React, { useState, useMemo } from 'react';
import {
  X,
  Phone,
  Mail,
  Calendar,
  MapPin,
  UserCheck,
  MessageCircle,
  Plus,
  Sparkles,
  Clock,
  CheckCircle2,
  AlertCircle,
  ArrowUpDown,
  History,
  Activity,
  CheckCheck,
  CalendarCheck,
  XCircle,
  Filter,
  FileText,
  ShieldAlert,
  Sliders,
  Stethoscope,
  Eye,
  FilePlus,
  Shield,
  FileSpreadsheet,
} from 'lucide-react';
import { Client, Appointment, ClientAnamneseRecord, ClientAuditLog } from '../../types';
import {
  getInitials,
  formatBRDate,
  formatTimelineDate,
  calculateAge,
  calculateDuration,
  getAppointmentTimelineState,
  TimelineAppointmentState,
} from '../../utils/clientUtils';
import { AnamneseFormModal } from '../anamnese/AnamneseFormModal';
import { AnamneseViewModal } from '../anamnese/AnamneseViewModal';

interface ClientDetailsModalProps {
  isOpen: boolean;
  onClose: () => void;
  client: Client | null;
  appointments: Appointment[];
  onOpenNewAppointmentForClient: (client: Client) => void;
  onUpdateClient?: (updatedClient: Client) => void;
}

type ModalTab = 'timeline' | 'anamneses' | 'audit';
type TimelineOrder = 'desc' | 'asc';
type FilterState = 'all' | 'upcoming' | 'done' | 'pending';

export const ClientDetailsModal: React.FC<ClientDetailsModalProps> = ({
  isOpen,
  onClose,
  client,
  appointments,
  onOpenNewAppointmentForClient,
  onUpdateClient,
}) => {
  if (!isOpen || !client) return null;

  const [activeTab, setActiveTab] = useState<ModalTab>('timeline');
  const [sortOrder, setSortOrder] = useState<TimelineOrder>('desc');
  const [filterState, setFilterState] = useState<FilterState>('all');

  // Anamnese modal states
  const [isAnamneseFormOpen, setIsAnamneseFormOpen] = useState(false);
  const [selectedAnamneseForView, setSelectedAnamneseForView] = useState<ClientAnamneseRecord | null>(null);

  const rawPhone = client.phone.replace(/\D/g, '');
  const initials = getInitials(client.name);
  const age = calculateAge(client.birthDate);
  const benchmarkToday = '2026-10-13'; // Reference app date
  const relationshipDuration = calculateDuration(client.createdAt, benchmarkToday);

  const clientAnamneses = client.anamneses || [];
  const clientAuditLogs = client.auditLogs || [];

  const handleSaveAnamnese = (newRecord: ClientAnamneseRecord) => {
    const updatedAnamneses = [newRecord, ...clientAnamneses];
    const newLog: ClientAuditLog = {
      id: `audit-${Date.now()}`,
      action: 'anamnese_created',
      timestamp: new Date().toISOString().replace('T', ' ').substring(0, 16),
      description: `Nova ficha de anamnese (${newRecord.templateTitle}) preenchida e assinada.`,
      author: newRecord.professionalName,
    };
    const updatedLogs = [newLog, ...clientAuditLogs];

    if (onUpdateClient) {
      onUpdateClient({
        ...client,
        anamneses: updatedAnamneses,
        auditLogs: updatedLogs,
      });
    }
  };

  // Client appointments sorted chronologically
  const clientAppointments = useMemo(() => {
    const list = appointments.filter((a) => a.clientName === client.name);
    return list.sort((a, b) => {
      if (a.date !== b.date) {
        return a.date.localeCompare(b.date);
      }
      return a.startTime.localeCompare(b.startTime);
    });
  }, [appointments, client.name]);

  // Classified counts
  const stats = useMemo(() => {
    let doneCount = 0;
    let upcomingCount = 0;
    let pendingCount = 0;

    clientAppointments.forEach((apt) => {
      const stateInfo = getAppointmentTimelineState(apt, benchmarkToday);
      if (stateInfo.type === 'confirmed_done') doneCount++;
      else if (stateInfo.type === 'confirmed_upcoming') upcomingCount++;
      else if (stateInfo.type === 'pending') pendingCount++;
    });

    return { doneCount, upcomingCount, pendingCount, total: clientAppointments.length };
  }, [clientAppointments, benchmarkToday]);

  // Filtered appointments
  const filteredAppointments = useMemo(() => {
    if (filterState === 'upcoming') {
      return clientAppointments.filter(
        (a) => getAppointmentTimelineState(a, benchmarkToday).type === 'confirmed_upcoming'
      );
    }
    if (filterState === 'done') {
      return clientAppointments.filter(
        (a) => getAppointmentTimelineState(a, benchmarkToday).type === 'confirmed_done'
      );
    }
    if (filterState === 'pending') {
      return clientAppointments.filter(
        (a) => getAppointmentTimelineState(a, benchmarkToday).type === 'pending'
      );
    }
    return clientAppointments;
  }, [clientAppointments, filterState, benchmarkToday]);

  // Appointments today
  const appointmentsToday = useMemo(() => {
    return clientAppointments.filter((a) => a.date === benchmarkToday);
  }, [clientAppointments, benchmarkToday]);

  // Build timeline events
  const timelineEvents = useMemo(() => {
    const registrationEvent = {
      id: 'event-registration',
      type: 'registration' as const,
      date: client.createdAt || '2025-06-10',
      title: 'Cadastro Realizado',
      subtitle: 'Início do acompanhamento no consultório',
      details: client.notes ? `Observações iniciais: ${client.notes}` : 'Cliente cadastrado no sistema.',
      badgeText: 'Marco Zero',
      badgeColor: 'bg-[#4f46e5] text-white',
    };

    const appointmentEvents = filteredAppointments.map((apt) => {
      const isPast = apt.date < benchmarkToday;
      const isToday = apt.date === benchmarkToday;
      const isFuture = apt.date > benchmarkToday;
      const stateInfo = getAppointmentTimelineState(apt, benchmarkToday);

      return {
        id: `event-${apt.id}`,
        type: 'appointment' as const,
        appointment: apt,
        date: apt.date,
        time: `${apt.startTime} - ${apt.endTime}`,
        title: apt.serviceName,
        subtitle: `${apt.category} • ${apt.room}`,
        price: apt.price,
        status: apt.status,
        stateInfo,
        notes: apt.notes,
        isPast,
        isToday,
        isFuture,
      };
    });

    const todayEvent = {
      id: 'event-today',
      type: 'today' as const,
      date: benchmarkToday,
      title: 'Dia Atual (Hoje)',
      subtitle: formatTimelineDate(benchmarkToday),
      details:
        appointmentsToday.length > 0
          ? `${appointmentsToday.length} atendimento(s) agendado(s) para o dia de hoje.`
          : 'Acompanhamento ativo e sem sessões para hoje.',
      badgeText: 'Hoje',
      badgeColor: 'bg-emerald-600 text-white',
    };

    let events: any[] = [...appointmentEvents];

    if (filterState === 'all') {
      events.push(registrationEvent);
      const hasAppointmentToday = appointmentEvents.some((e) => e.isToday);
      if (!hasAppointmentToday) {
        events.push(todayEvent);
      }
    }

    events.sort((a, b) => {
      if (a.date !== b.date) {
        return sortOrder === 'desc'
          ? b.date.localeCompare(a.date)
          : a.date.localeCompare(b.date);
      }
      if (a.type === 'registration') return sortOrder === 'desc' ? 1 : -1;
      if (b.type === 'registration') return sortOrder === 'desc' ? -1 : 1;
      return 0;
    });

    return events;
  }, [client, filteredAppointments, benchmarkToday, appointmentsToday, sortOrder, filterState]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="fixed inset-0 bg-[#0b1c30]/40 backdrop-blur-xs" onClick={onClose} />

      <div className="relative w-full max-w-lg bg-[#ebf0f7] rounded-3xl p-5 shadow-2xl z-10 space-y-4 animate-in zoom-in-95 duration-200 max-h-[92vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-3">
            {/* Initials Neomorphic Avatar */}
            <div className="w-13 h-13 rounded-2xl neo-inset flex items-center justify-center text-base font-extrabold text-[#4f46e5] shrink-0 shadow-inner">
              {initials}
            </div>
            <div className="min-w-0">
              <h3 className="text-base font-bold text-[#0b1c30] truncate">{client.name}</h3>
              <p className="text-xs text-[#565e74]">{client.phone}</p>
              <div className="flex items-center gap-1.5 mt-1 flex-wrap">
                {client.tags?.map((tag, idx) => (
                  <span
                    key={idx}
                    className="text-[10px] font-semibold text-[#4f46e5] bg-[#eef2ff] px-2 py-0.5 rounded-full"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-9 h-9 rounded-xl neo-btn flex items-center justify-center text-[#565e74] hover:text-[#0b1c30] cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Quick Contact & Schedule Buttons */}
        <div className="grid grid-cols-2 gap-2.5">
          <a
            href={`https://wa.me/55${rawPhone}`}
            target="_blank"
            rel="noopener noreferrer"
            className="py-2 px-3 rounded-2xl neo-btn flex items-center justify-center gap-2 text-xs font-bold text-[#10b981] hover:text-[#059669]"
          >
            <MessageCircle className="w-4 h-4" />
            <span>WhatsApp</span>
          </a>
          <button
            onClick={() => {
              onClose();
              onOpenNewAppointmentForClient(client);
            }}
            className="py-2 px-3 rounded-2xl bg-[#4f46e5] hover:bg-[#4338ca] text-white flex items-center justify-center gap-2 text-xs font-bold shadow-md cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Novo Agendamento</span>
          </button>
        </div>

        {/* Client Registration Details Card */}
        <div className="p-3.5 rounded-2xl neo-inset space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-[#565e74] uppercase tracking-wider block">
              Dados Cadastrais
            </span>
            <span className="text-[10px] font-bold text-[#4f46e5] bg-[#eef2ff] px-2 py-0.5 rounded-md">
              {relationshipDuration}
            </span>
          </div>

          <div className="space-y-1.5 text-xs">
            {client.email && (
              <div className="flex items-center gap-2 text-[#0b1c30]">
                <Mail className="w-3.5 h-3.5 text-[#4f46e5] shrink-0" />
                <span className="truncate">{client.email}</span>
              </div>
            )}

            {client.birthDate && (
              <div className="flex items-center gap-2 text-[#0b1c30]">
                <Calendar className="w-3.5 h-3.5 text-[#4f46e5] shrink-0" />
                <span>
                  Nascimento: <strong>{formatBRDate(client.birthDate)}</strong>
                  {age !== null && (
                    <span className="text-[#565e74] ml-1">({age} anos)</span>
                  )}
                </span>
              </div>
            )}

            {client.address && (
              <div className="flex items-start gap-2 text-[#0b1c30]">
                <MapPin className="w-3.5 h-3.5 text-[#4f46e5] shrink-0 mt-0.5" />
                <span className="leading-snug text-[11px]">{client.address}</span>
              </div>
            )}

            {client.createdAt && (
              <div className="flex items-center gap-2 text-[#565e74] text-[11px] pt-0.5">
                <UserCheck className="w-3.5 h-3.5 text-[#4f46e5] shrink-0" />
                <span>
                  Cadastrado em <strong>{formatBRDate(client.createdAt)}</strong> ({formatTimelineDate(client.createdAt)})
                </span>
              </div>
            )}
          </div>
        </div>

        {/* Sub-Navigation Tabs inside Client Profile */}
        <div className="grid grid-cols-3 gap-1.5 p-1 rounded-2xl neo-inset">
          <button
            type="button"
            onClick={() => setActiveTab('timeline')}
            className={`py-2 px-2 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
              activeTab === 'timeline'
                ? 'bg-[#4f46e5] text-white shadow-xs'
                : 'text-[#565e74] hover:text-[#0b1c30]'
            }`}
          >
            <History className="w-3.5 h-3.5" />
            <span>Sessões</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('anamneses')}
            className={`py-2 px-2 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
              activeTab === 'anamneses'
                ? 'bg-[#4f46e5] text-white shadow-xs'
                : 'text-[#565e74] hover:text-[#0b1c30]'
            }`}
          >
            <FileText className="w-3.5 h-3.5" />
            <span>Anamnese ({clientAnamneses.length})</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('audit')}
            className={`py-2 px-2 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
              activeTab === 'audit'
                ? 'bg-[#4f46e5] text-white shadow-xs'
                : 'text-[#565e74] hover:text-[#0b1c30]'
            }`}
          >
            <Shield className="w-3.5 h-3.5" />
            <span>Auditoria</span>
          </button>
        </div>

        {/* ========================================================================= */}
        {/* TAB 1: SESSÕES & LINHA DO TEMPO                                           */}
        {/* ========================================================================= */}
        {activeTab === 'timeline' && (
          <div className="space-y-3 pt-1 animate-in fade-in-50 duration-200">
            {/* Key Metrics: Separated by Realizados vs A Realizar */}
            <div className="grid grid-cols-3 gap-2">
              <div className="p-2.5 rounded-2xl neo-raised text-center">
                <span className="text-[10px] font-bold text-emerald-700 uppercase block">Realizados</span>
                <p className="text-sm font-extrabold text-emerald-700 mt-0.5">
                  {stats.doneCount}
                </p>
              </div>
              <div className="p-2.5 rounded-2xl neo-raised text-center">
                <span className="text-[10px] font-bold text-[#4f46e5] uppercase block">A Realizar</span>
                <p className="text-sm font-extrabold text-[#4f46e5] mt-0.5">
                  {stats.upcomingCount}
                </p>
              </div>
              <div className="p-2.5 rounded-2xl neo-raised text-center">
                <span className="text-[10px] font-bold text-[#565e74] uppercase block">Total Investido</span>
                <p className="text-sm font-extrabold text-[#0b1c30] mt-0.5">
                  R$ {client.totalSpent.toLocaleString('pt-BR')}
                </p>
              </div>
            </div>

            {/* Timeline Header & Sorting Toggle */}
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5">
                <History className="w-4 h-4 text-[#4f46e5]" />
                <h4 className="text-xs font-bold text-[#0b1c30] uppercase tracking-wider">
                  Linha do Tempo
                </h4>
              </div>

              <button
                onClick={() => setSortOrder(sortOrder === 'desc' ? 'asc' : 'desc')}
                className="flex items-center gap-1 px-2.5 py-1 rounded-xl neo-btn text-[11px] font-bold text-[#565e74] hover:text-[#4f46e5] transition-colors cursor-pointer"
              >
                <ArrowUpDown className="w-3 h-3" />
                <span>{sortOrder === 'desc' ? 'Mais recentes' : 'Do cadastro a hoje'}</span>
              </button>
            </div>

            {/* Quick Filter Tabs & Visual Legend */}
            <div className="flex items-center gap-1.5 p-1 rounded-2xl neo-inset overflow-x-auto">
              <button
                onClick={() => setFilterState('all')}
                className={`px-2.5 py-1 rounded-xl text-[10px] font-bold transition-all shrink-0 cursor-pointer ${
                  filterState === 'all'
                    ? 'bg-[#4f46e5] text-white shadow-xs'
                    : 'text-[#565e74] hover:text-[#0b1c30]'
                }`}
              >
                Todos ({stats.total})
              </button>
              <button
                onClick={() => setFilterState('upcoming')}
                className={`px-2.5 py-1 rounded-xl text-[10px] font-bold transition-all shrink-0 flex items-center gap-1 cursor-pointer ${
                  filterState === 'upcoming'
                    ? 'bg-[#4f46e5] text-white shadow-xs'
                    : 'text-[#4f46e5] hover:bg-[#eef2ff]'
                }`}
              >
                <span className="w-1.5 h-1.5 rounded-full bg-[#4f46e5] inline-block" />
                A Realizar ({stats.upcomingCount})
              </button>
              <button
                onClick={() => setFilterState('done')}
                className={`px-2.5 py-1 rounded-xl text-[10px] font-bold transition-all shrink-0 flex items-center gap-1 cursor-pointer ${
                  filterState === 'done'
                    ? 'bg-emerald-600 text-white shadow-xs'
                    : 'text-emerald-700 hover:bg-emerald-50'
                }`}
              >
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 inline-block" />
                Realizados ({stats.doneCount})
              </button>
              {stats.pendingCount > 0 && (
                <button
                  onClick={() => setFilterState('pending')}
                  className={`px-2.5 py-1 rounded-xl text-[10px] font-bold transition-all shrink-0 flex items-center gap-1 cursor-pointer ${
                    filterState === 'pending'
                      ? 'bg-amber-500 text-white shadow-xs'
                      : 'text-amber-700 hover:bg-amber-50'
                  }`}
                >
                  <span className="w-1.5 h-1.5 rounded-full bg-amber-500 inline-block" />
                  Pendentes ({stats.pendingCount})
                </button>
              )}
            </div>

            {/* Timeline Nodes */}
            <div className="p-4 rounded-3xl neo-raised space-y-4">
              <div className="relative pl-6 space-y-5 before:content-[''] before:absolute before:left-2.5 before:top-2 before:bottom-2 before:w-0.5 before:bg-gradient-to-b before:from-[#4f46e5] before:via-slate-300 before:to-emerald-600">
                {timelineEvents.length === 0 ? (
                  <div className="p-4 text-center text-xs text-[#565e74]">
                    Nenhum atendimento corresponde ao filtro selecionado.
                  </div>
                ) : (
                  timelineEvents.map((event) => {
                    if (event.type === 'registration') {
                      return (
                        <div key={event.id} className="relative group">
                          <div className="absolute -left-6 top-0.5 w-5 h-5 rounded-full bg-[#4f46e5] border-2 border-[#ebf0f7] shadow-sm flex items-center justify-center text-white">
                            <Sparkles className="w-2.5 h-2.5" />
                          </div>
                          <div className="p-3 rounded-2xl neo-inset space-y-1 border-l-3 border-[#4f46e5]">
                            <div className="flex items-center justify-between gap-1 flex-wrap">
                              <span className="text-[10px] font-bold text-[#4f46e5] uppercase tracking-wider flex items-center gap-1">
                                <Sparkles className="w-2.5 h-2.5" />
                                {event.badgeText}
                              </span>
                              <span className="text-[10px] text-[#64748b] font-medium">
                                {formatTimelineDate(event.date)}
                              </span>
                            </div>
                            <h5 className="text-xs font-bold text-[#0b1c30]">{event.title}</h5>
                            <p className="text-[11px] text-[#565e74]">{event.subtitle}</p>
                          </div>
                        </div>
                      );
                    }

                    if (event.type === 'today') {
                      return (
                        <div key={event.id} className="relative group">
                          <div className="absolute -left-6 top-0.5 w-5 h-5 rounded-full bg-emerald-500 border-2 border-[#ebf0f7] shadow-sm flex items-center justify-center text-white">
                            <Activity className="w-2.5 h-2.5" />
                          </div>
                          <div className="p-3 rounded-2xl neo-inset space-y-1 border border-emerald-400/30 border-l-4 border-l-emerald-500">
                            <div className="flex items-center justify-between gap-1">
                              <span className="text-[10px] font-bold text-emerald-700 uppercase tracking-wider flex items-center gap-1">
                                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                                {event.badgeText}
                              </span>
                              <span className="text-[10px] text-[#64748b] font-medium">
                                {formatTimelineDate(event.date)}
                              </span>
                            </div>
                            <h5 className="text-xs font-bold text-[#0b1c30]">{event.title}</h5>
                            <p className="text-[11px] text-[#565e74]">{event.details}</p>
                          </div>
                        </div>
                      );
                    }

                    const stateInfo = event.stateInfo;
                    const isDone = stateInfo.type === 'confirmed_done';
                    const isUpcoming = stateInfo.type === 'confirmed_upcoming';
                    const isPending = stateInfo.type === 'pending';

                    return (
                      <div key={event.id} className="relative group">
                        <div
                          className={`absolute -left-6 top-1 w-5 h-5 rounded-full border-2 border-[#ebf0f7] shadow-md flex items-center justify-center text-white ${
                            isDone
                              ? 'bg-emerald-600 ring-2 ring-emerald-200'
                              : isUpcoming
                              ? 'bg-[#4f46e5] ring-2 ring-[#4f46e5]/30 animate-pulse'
                              : isPending
                              ? 'bg-amber-500 ring-2 ring-amber-200'
                              : 'bg-rose-500'
                          }`}
                        >
                          {isDone ? (
                            <CheckCheck className="w-3 h-3 stroke-[2.5]" />
                          ) : isUpcoming ? (
                            <CalendarCheck className="w-2.5 h-2.5" />
                          ) : isPending ? (
                            <Clock className="w-2.5 h-2.5" />
                          ) : (
                            <XCircle className="w-2.5 h-2.5" />
                          )}
                        </div>

                        <div
                          className={`p-3.5 rounded-2xl space-y-2 transition-all shadow-xs ${
                            isUpcoming
                              ? 'neo-raised border-l-4 border-l-[#4f46e5] bg-gradient-to-r from-indigo-50/40 to-transparent'
                              : isDone
                              ? 'neo-inset border-l-4 border-l-emerald-600 bg-gradient-to-r from-emerald-50/30 to-transparent'
                              : isPending
                              ? 'neo-inset border-l-4 border-l-amber-500'
                              : 'neo-inset border-l-4 border-l-rose-500'
                          }`}
                        >
                          <div className="flex items-start justify-between gap-2">
                            <div className="min-w-0 flex-1">
                              <div className="flex items-center gap-1.5 flex-wrap">
                                <span className="text-xs font-bold text-[#0b1c30]">
                                  {event.title}
                                </span>
                                {event.isToday && (
                                  <span className="text-[9px] font-bold text-white bg-indigo-600 px-1.5 py-0.2 rounded-full">
                                    Hoje
                                  </span>
                                )}
                              </div>
                              <span className="text-[10px] text-[#64748b] block mt-0.5">
                                {formatTimelineDate(event.date)} • {event.time}
                              </span>
                            </div>

                            <div className="shrink-0">
                              {isDone ? (
                                <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-lg bg-emerald-100 text-emerald-800 border border-emerald-300">
                                  <CheckCheck className="w-3 h-3 text-emerald-600" />
                                  <span>Confirmado • Realizado</span>
                                </span>
                              ) : isUpcoming ? (
                                <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-lg bg-[#4f46e5] text-white shadow-xs">
                                  <CalendarCheck className="w-3 h-3 text-white" />
                                  <span>{event.isToday ? 'Confirmado (Hoje)' : 'Confirmado • A Realizar'}</span>
                                </span>
                              ) : isPending ? (
                                <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-lg bg-amber-100 text-amber-800 border border-amber-300">
                                  <Clock className="w-3 h-3 text-amber-600" />
                                  <span>Pendente</span>
                                </span>
                              ) : (
                                <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-lg bg-rose-100 text-rose-700 border border-rose-200">
                                  <XCircle className="w-3 h-3 text-rose-600" />
                                  <span>Cancelado</span>
                                </span>
                              )}
                            </div>
                          </div>

                          <div className="flex items-center justify-between text-[11px] text-[#565e74] pt-1 border-t border-slate-200/60">
                            <span className="truncate">{event.subtitle}</span>
                            {event.price && (
                              <span className="font-bold text-[#0b1c30] shrink-0 ml-2">
                                R$ {event.price}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          </div>
        )}

        {/* ========================================================================= */}
        {/* TAB 2: FICHAS DE ANAMNESE (SUB-MÓDULO DO CLIENTE)                         */}
        {/* ========================================================================= */}
        {activeTab === 'anamneses' && (
          <div className="space-y-3.5 pt-1 animate-in fade-in-50 duration-200">
            {/* Anamnese Header with New Form Trigger */}
            <div className="flex items-center justify-between">
              <div>
                <h4 className="text-xs font-bold text-[#0b1c30] uppercase tracking-wider">
                  Fichas de Anamnese & Avaliações
                </h4>
                <p className="text-[11px] text-[#64748b]">
                  Histórico clínico, evolução da dor e questionários
                </p>
              </div>

              <button
                type="button"
                onClick={() => setIsAnamneseFormOpen(true)}
                className="px-3 py-1.5 rounded-xl bg-[#4f46e5] hover:bg-[#4338ca] text-white text-xs font-bold flex items-center gap-1.5 shadow-xs cursor-pointer"
              >
                <FilePlus className="w-3.5 h-3.5" />
                <span>Nova Ficha</span>
              </button>
            </div>

            {/* List of Client Anamneses */}
            {clientAnamneses.length === 0 ? (
              <div className="p-8 rounded-3xl neo-inset text-center space-y-2">
                <FileText className="w-8 h-8 text-[#a5b4fc] mx-auto" />
                <h5 className="text-xs font-bold text-[#0b1c30]">
                  Nenhuma ficha de anamnese cadastrada
                </h5>
                <p className="text-[11px] text-[#64748b]">
                  Clique em "Nova Ficha" para registrar a avaliação inicial, escala de dor e questionários do paciente.
                </p>
                <button
                  type="button"
                  onClick={() => setIsAnamneseFormOpen(true)}
                  className="mt-2 px-3.5 py-2 rounded-xl neo-btn text-xs font-bold text-[#4f46e5] inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Preencher Primeira Anamnese</span>
                </button>
              </div>
            ) : (
              <div className="space-y-3">
                {clientAnamneses.map((record) => (
                  <div
                    key={record.id}
                    className="p-4 rounded-3xl neo-raised space-y-2.5 border border-white/60 hover:shadow-md transition-all"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="flex items-center gap-1.5">
                          <span className="text-xs font-extrabold text-[#0b1c30]">
                            {record.templateTitle}
                          </span>
                          <span className="text-[10px] font-semibold text-[#4f46e5] bg-[#eef2ff] px-2 py-0.5 rounded-full">
                            {record.category}
                          </span>
                        </div>
                        <span className="text-[10px] text-[#64748b] block mt-0.5">
                          Realizado em <strong>{formatBRDate(record.date)}</strong> por {record.professionalName}
                        </span>
                      </div>

                      <button
                        type="button"
                        onClick={() => setSelectedAnamneseForView(record)}
                        className="px-2.5 py-1.5 rounded-xl neo-btn text-[11px] font-bold text-[#4f46e5] hover:text-[#4338ca] flex items-center gap-1 cursor-pointer shrink-0"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        <span>Ver / Imprimir</span>
                      </button>
                    </div>

                    {/* Main Complaint */}
                    <div className="p-2.5 rounded-xl bg-white/70 border border-slate-200/60 text-xs">
                      <span className="text-[10px] font-bold text-[#64748b] uppercase block">
                        Queixa Principal
                      </span>
                      <p className="text-[#0b1c30] mt-0.5 line-clamp-2">
                        {record.mainComplaint}
                      </p>
                    </div>

                    {/* EVA Pain Scale & Signature Status */}
                    <div className="flex items-center justify-between text-xs pt-1 border-t border-slate-200/60">
                      <div className="flex items-center gap-1.5">
                        <Activity className="w-3.5 h-3.5 text-[#4f46e5]" />
                        <span className="text-[11px] text-[#565e74]">
                          Dor EVA:{' '}
                          <strong className="text-[#0b1c30]">
                            {record.painLevel !== undefined ? `${record.painLevel}/10` : 'N/A'}
                          </strong>
                        </span>
                      </div>

                      <span className="text-[10px] font-bold text-emerald-700 flex items-center gap-1">
                        <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                        <span>Assinado</span>
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* ========================================================================= */}
        {/* TAB 3: AUDITORIA & LOG DE ATIVIDADES                                      */}
        {/* ========================================================================= */}
        {activeTab === 'audit' && (
          <div className="space-y-3 pt-1 animate-in fade-in-50 duration-200">
            <div className="flex items-center justify-between">
              <h4 className="text-xs font-bold text-[#0b1c30] uppercase tracking-wider">
                Auditoria & Rastreabilidade
              </h4>
              <span className="text-[10px] text-[#64748b]">
                {clientAuditLogs.length} eventos registrados
              </span>
            </div>

            {clientAuditLogs.length === 0 ? (
              <div className="p-6 rounded-3xl neo-inset text-center text-xs text-[#565e74]">
                Nenhuma alteração registrada recentemente.
              </div>
            ) : (
              <div className="space-y-2.5">
                {clientAuditLogs.map((log) => (
                  <div
                    key={log.id}
                    className="p-3 rounded-2xl neo-raised text-xs space-y-1 border border-white/60"
                  >
                    <div className="flex items-center justify-between text-[10px] text-[#64748b]">
                      <span className="font-semibold">{log.timestamp}</span>
                      <span className="font-bold text-[#4f46e5]">{log.author}</span>
                    </div>
                    <p className="text-[#0b1c30] font-medium leading-snug">
                      {log.description}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Sub Modals */}
      <AnamneseFormModal
        isOpen={isAnamneseFormOpen}
        onClose={() => setIsAnamneseFormOpen(false)}
        client={client}
        onSaveAnamnese={handleSaveAnamnese}
      />

      <AnamneseViewModal
        isOpen={!!selectedAnamneseForView}
        onClose={() => setSelectedAnamneseForView(null)}
        client={client}
        record={selectedAnamneseForView}
      />
    </div>
  );
};

