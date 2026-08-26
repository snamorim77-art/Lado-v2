import React, { useState, useMemo } from 'react';
import {
  Calendar as CalendarIcon,
  CalendarDays,
  CalendarRange,
  ChevronLeft,
  ChevronRight,
  MessageSquare,
  Sparkles,
  Clock,
  Plus,
  CheckCircle2,
  AlertCircle,
  TrendingUp,
  Filter,
  Search,
  User,
  Car,
  MapPin,
  X,
  ExternalLink,
  ArrowRight,
} from 'lucide-react';
import { Appointment } from '../types';
import { getInitials, formatBRDate, formatTimelineDate } from '../utils/clientUtils';

interface AgendaViewProps {
  appointments: Appointment[];
  selectedDate: string;
  onSelectDate: (date: string) => void;
  onSelectAppointment: (appointment: Appointment) => void;
  onConfirmAppointment: (appointment: Appointment) => void;
  onOpenNewAppointment: () => void;
}

type AgendaMode = 'semana' | 'mes';
type StatusFilter = 'all' | 'Confirmado' | 'Pendente';

const MONTH_NAMES = [
  'Janeiro',
  'Fevereiro',
  'Março',
  'Abril',
  'Maio',
  'Junho',
  'Julho',
  'Agosto',
  'Setembro',
  'Outubro',
  'Novembro',
  'Dezembro',
];

const WEEKDAY_NAMES_SHORT = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];
const WEEKDAY_NAMES_WEEK_VIEW = ['Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb', 'Dom'];

// Helper to format date object to YYYY-MM-DD without timezone shifts
function formatDateToISO(d: Date): string {
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

// Helper to parse YYYY-MM-DD safely
function parseISODate(dateStr: string): Date {
  const [y, m, d] = dateStr.split('-').map(Number);
  return new Date(y, m - 1, d);
}

export const AgendaView: React.FC<AgendaViewProps> = ({
  appointments,
  selectedDate,
  onSelectDate,
  onSelectAppointment,
  onConfirmAppointment,
  onOpenNewAppointment,
}) => {
  const [viewMode, setViewMode] = useState<AgendaMode>('semana');
  const [showDatePickerModal, setShowDatePickerModal] = useState(false);
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [clientSearchQuery, setClientSearchQuery] = useState('');

  const benchmarkToday = '2026-10-13';

  // Parse active selected date
  const currentDateObj = useMemo(() => parseISODate(selectedDate), [selectedDate]);
  const activeYear = currentDateObj.getFullYear();
  const activeMonth = currentDateObj.getMonth();

  // Navigation handlers
  const handlePrevWeek = () => {
    const prev = new Date(currentDateObj);
    prev.setDate(prev.getDate() - 7);
    onSelectDate(formatDateToISO(prev));
  };

  const handleNextWeek = () => {
    const next = new Date(currentDateObj);
    next.setDate(next.getDate() + 7);
    onSelectDate(formatDateToISO(next));
  };

  const handlePrevMonth = () => {
    const prev = new Date(activeYear, activeMonth - 1, 1);
    onSelectDate(formatDateToISO(prev));
  };

  const handleNextMonth = () => {
    const next = new Date(activeYear, activeMonth + 1, 1);
    onSelectDate(formatDateToISO(next));
  };

  const handleGoToToday = () => {
    onSelectDate(benchmarkToday);
  };

  // Map of appointments count by date for fast dot badge lookups
  const appointmentsByDate = useMemo(() => {
    const map = new Map<string, Appointment[]>();
    appointments.forEach((apt) => {
      const existing = map.get(apt.date) || [];
      existing.push(apt);
      map.set(apt.date, existing);
    });
    return map;
  }, [appointments]);

  // Week days for the active week (Monday to Sunday)
  const currentWeekDays = useMemo(() => {
    const current = new Date(currentDateObj);
    const dayOfWeek = current.getDay(); // 0 is Sunday, 1 is Monday...
    const diffToMonday = dayOfWeek === 0 ? -6 : 1 - dayOfWeek;
    const monday = new Date(current);
    monday.setDate(current.getDate() + diffToMonday);

    const days = [];
    for (let i = 0; i < 7; i++) {
      const d = new Date(monday);
      d.setDate(monday.getDate() + i);
      const isoStr = formatDateToISO(d);
      const dayShort = WEEKDAY_NAMES_WEEK_VIEW[i];
      const dayNum = String(d.getDate()).padStart(2, '0');
      const aptsCount = (appointmentsByDate.get(isoStr) || []).length;

      days.push({
        date: isoStr,
        dayOfWeek: dayShort,
        dayNumber: dayNum,
        isCurrentMonth: d.getMonth() === activeMonth,
        aptsCount,
      });
    }
    return days;
  }, [currentDateObj, activeMonth, appointmentsByDate]);

  // Month grid calculation (Sunday to Saturday)
  const monthGridDays = useMemo(() => {
    const firstDayOfMonth = new Date(activeYear, activeMonth, 1);
    const lastDayOfMonth = new Date(activeYear, activeMonth + 1, 0);

    const startingDayOfWeek = firstDayOfMonth.getDay(); // 0 is Sun
    const totalDaysInMonth = lastDayOfMonth.getDate();

    const days = [];

    // Previous month trailing days
    const prevMonthLastDay = new Date(activeYear, activeMonth, 0).getDate();
    for (let i = startingDayOfWeek - 1; i >= 0; i--) {
      const dayNum = prevMonthLastDay - i;
      const d = new Date(activeYear, activeMonth - 1, dayNum);
      const iso = formatDateToISO(d);
      const apts = appointmentsByDate.get(iso) || [];
      days.push({
        date: iso,
        dayNumber: dayNum,
        isCurrentMonth: false,
        aptsCount: apts.length,
      });
    }

    // Current month days
    for (let i = 1; i <= totalDaysInMonth; i++) {
      const d = new Date(activeYear, activeMonth, i);
      const iso = formatDateToISO(d);
      const apts = appointmentsByDate.get(iso) || [];
      days.push({
        date: iso,
        dayNumber: i,
        isCurrentMonth: true,
        aptsCount: apts.length,
      });
    }

    // Next month leading days to fill up grid
    const remainingCells = (7 - (days.length % 7)) % 7;
    for (let i = 1; i <= remainingCells; i++) {
      const d = new Date(activeYear, activeMonth + 1, i);
      const iso = formatDateToISO(d);
      const apts = appointmentsByDate.get(iso) || [];
      days.push({
        date: iso,
        dayNumber: i,
        isCurrentMonth: false,
        aptsCount: apts.length,
      });
    }

    return days;
  }, [activeYear, activeMonth, appointmentsByDate]);

  // Filter appointments for selected day
  const selectedDayAppointments = useMemo(() => {
    return appointments
      .filter((apt) => apt.date === selectedDate)
      .filter((apt) => {
        if (statusFilter === 'all') return true;
        return apt.status === statusFilter;
      });
  }, [appointments, selectedDate, statusFilter]);

  // Month summary metrics
  const monthAppointments = useMemo(() => {
    return appointments.filter((apt) => {
      const [y, m] = apt.date.split('-').map(Number);
      return y === activeYear && m - 1 === activeMonth;
    });
  }, [appointments, activeYear, activeMonth]);

  const monthTotalRevenue = useMemo(() => {
    return monthAppointments
      .filter((a) => a.status !== 'Cancelado')
      .reduce((acc, curr) => acc + curr.price, 0);
  }, [monthAppointments]);

  const monthConfirmedCount = useMemo(() => {
    return monthAppointments.filter((a) => a.status === 'Confirmado').length;
  }, [monthAppointments]);

  // Format selected date description (e.g. "Terça-feira, 13 de Outubro")
  const selectedDateFormatted = useMemo(() => {
    const d = parseISODate(selectedDate);
    const dayName = [
      'Domingo',
      'Segunda-feira',
      'Terça-feira',
      'Quarta-feira',
      'Quinta-feira',
      'Sexta-feira',
      'Sábado',
    ][d.getDay()];
    const dayNumber = d.getDate();
    const monthName = MONTH_NAMES[d.getMonth()];
    return `${dayName}, ${dayNumber} de ${monthName}`;
  }, [selectedDate]);

  // =========================================================================
  // CLIENT SEARCH & NEXT APPOINTMENT FINDER
  // =========================================================================
  const searchResults = useMemo(() => {
    const query = clientSearchQuery.trim().toLowerCase();
    if (!query) return null;

    // Find all appointments matching client name
    const clientAppointments = appointments.filter((apt) =>
      apt.clientName.toLowerCase().includes(query)
    );

    // Group by unique client names
    const uniqueClientsMap = new Map<string, Appointment[]>();
    clientAppointments.forEach((apt) => {
      const existing = uniqueClientsMap.get(apt.clientName) || [];
      existing.push(apt);
      uniqueClientsMap.set(apt.clientName, existing);
    });

    const results = Array.from(uniqueClientsMap.entries()).map(([clientName, apts]) => {
      // Sort upcoming / future first (date >= benchmarkToday)
      const upcomingApts = apts
        .filter((a) => a.date >= benchmarkToday && a.status !== 'Cancelado')
        .sort((a, b) => {
          if (a.date !== b.date) return a.date.localeCompare(b.date);
          return a.startTime.localeCompare(b.startTime);
        });

      const nextAppointment = upcomingApts[0] || null;

      // Also get latest past appointment if no upcoming
      const pastApts = apts
        .filter((a) => a.date < benchmarkToday && a.status !== 'Cancelado')
        .sort((a, b) => b.date.localeCompare(a.date));
      const lastAppointment = pastApts[0] || null;

      return {
        clientName,
        nextAppointment,
        lastAppointment,
        totalAppointments: apts.length,
      };
    });

    return results;
  }, [appointments, clientSearchQuery, benchmarkToday]);

  return (
    <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-4 pb-28 lg:pb-12 space-y-6">
      {/* ========================================================================= */}
      {/* SEARCH BAR: BUSCA RÁPIDA DE PRÓXIMO ATENDIMENTO POR CLIENTE              */}
      {/* ========================================================================= */}
      <div className="p-4 sm:p-5 rounded-3xl neo-raised space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Search className="w-4 h-4 text-[#4f46e5]" />
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#0b1c30]">
              Buscar atendimento
            </h3>
          </div>
          {clientSearchQuery && (
            <button
              onClick={() => setClientSearchQuery('')}
              className="text-[11px] font-bold text-[#565e74] hover:text-[#0b1c30] flex items-center gap-1 cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
              <span>Limpar busca</span>
            </button>
          )}
        </div>

        <div className="relative">
          <Search className="w-4 h-4 text-[#565e74] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Digite o nome do cliente (ex: Helena, David, Maria, Carlos)..."
            value={clientSearchQuery}
            onChange={(e) => setClientSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 rounded-2xl neo-input text-xs sm:text-sm font-medium text-[#0b1c30] placeholder:text-[#565e74]"
          />
        </div>

        {/* Dynamic Search Results Box */}
        {searchResults && (
          <div className="space-y-3 pt-2 animate-in fade-in-50 duration-200">
            {searchResults.length === 0 ? (
              <div className="p-4 rounded-2xl neo-inset text-center text-xs text-[#565e74]">
                Nenhum cliente ou agendamento encontrado com o termo &ldquo;{clientSearchQuery}&rdquo;.
              </div>
            ) : (
              searchResults.map((result) => {
                const nextApt = result.nextAppointment;
                const isHomeVisit =
                  nextApt?.attendanceType === 'domicilio' ||
                  nextApt?.room?.toLowerCase().includes('domicíl') ||
                  Boolean(nextApt?.address);

                return (
                  <div
                    key={result.clientName}
                    className="p-4 sm:p-5 rounded-2xl neo-inset border border-indigo-200/60 space-y-3"
                  >
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-10 h-10 rounded-xl neo-raised flex items-center justify-center text-sm font-extrabold text-[#4f46e5] shrink-0">
                          {getInitials(result.clientName)}
                        </div>
                        <div className="min-w-0">
                          <h4 className="font-extrabold text-sm text-[#0b1c30] truncate">
                            {result.clientName}
                          </h4>
                          <span className="text-[11px] text-[#64748b]">
                            {result.totalAppointments} atendimento(s) no histórico
                          </span>
                        </div>
                      </div>

                      {nextApt ? (
                        <span className="px-2.5 py-1 rounded-xl text-[11px] font-bold bg-[#4f46e5] text-white shadow-xs shrink-0">
                          Próximo Agendamento
                        </span>
                      ) : (
                        <span className="px-2.5 py-1 rounded-xl text-[11px] font-semibold neo-raised text-[#64748b] shrink-0">
                          Sem Agendamento Futuro
                        </span>
                      )}
                    </div>

                    {/* Next Appointment Card Details */}
                    {nextApt ? (
                      <div className="p-3.5 rounded-xl neo-raised space-y-2.5 bg-gradient-to-r from-indigo-50/40 to-transparent">
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                          <div>
                            <div className="flex items-center gap-2 flex-wrap">
                              <span className="font-bold text-xs text-[#0b1c30]">
                                {nextApt.serviceName}
                              </span>
                              <span className="text-[10px] font-semibold text-[#4f46e5] bg-[#eef2ff] px-2 py-0.5 rounded-md">
                                {nextApt.category}
                              </span>
                              {isHomeVisit && (
                                <span className="text-[10px] font-bold text-[#4f46e5] bg-[#eef2ff] px-2 py-0.5 rounded-md flex items-center gap-1">
                                  <Car className="w-3 h-3" />
                                  Em Domicílio
                                </span>
                              )}
                            </div>
                            <div className="flex items-center gap-2 text-xs text-[#565e74] mt-1 flex-wrap">
                              <span className="flex items-center gap-1 font-semibold text-[#0b1c30]">
                                <CalendarIcon className="w-3.5 h-3.5 text-[#4f46e5]" />
                                {formatBRDate(nextApt.date)} ({formatTimelineDate(nextApt.date)})
                              </span>
                              <span>•</span>
                              <span className="flex items-center gap-1">
                                <Clock className="w-3.5 h-3.5 text-[#4f46e5]" />
                                {nextApt.startTime} - {nextApt.endTime}
                              </span>
                              <span>•</span>
                              <span className="font-semibold text-[#0b1c30]">
                                R$ {nextApt.price.toFixed(2)}
                              </span>
                            </div>

                            {/* Home visit address preview if available */}
                            {nextApt.address && (
                              <div className="flex items-center gap-1.5 text-[11px] text-[#565e74] mt-1">
                                <MapPin className="w-3 h-3 text-[#4f46e5] shrink-0" />
                                <span className="truncate">{nextApt.address}</span>
                              </div>
                            )}
                          </div>

                          {/* Quick Actions for this appointment */}
                          <div className="flex items-center gap-2 shrink-0">
                            <button
                              onClick={() => {
                                onSelectDate(nextApt.date);
                                setClientSearchQuery('');
                              }}
                              className="px-3 py-1.5 rounded-xl neo-btn text-xs font-bold text-[#4f46e5] hover:text-[#4338ca] flex items-center gap-1 cursor-pointer"
                              title="Visualizar data na agenda"
                            >
                              <span>Ver na Agenda</span>
                              <ArrowRight className="w-3.5 h-3.5" />
                            </button>

                            <button
                              onClick={() => {
                                onConfirmAppointment(nextApt);
                              }}
                              className="px-3 py-1.5 rounded-xl bg-[#4f46e5] hover:bg-[#4338ca] text-white text-xs font-bold shadow-xs flex items-center gap-1 cursor-pointer"
                            >
                              <MessageSquare className="w-3.5 h-3.5" />
                              <span>Confirmar</span>
                            </button>
                          </div>
                        </div>
                      </div>
                    ) : (
                      <div className="flex items-center justify-between text-xs text-[#565e74] pt-1">
                        <span>
                          {result.lastAppointment
                            ? `Último atendimento em ${formatBRDate(result.lastAppointment.date)} (${result.lastAppointment.serviceName})`
                            : 'Nenhum atendimento anterior.'}
                        </span>
                        <button
                          onClick={onOpenNewAppointment}
                          className="text-xs font-bold text-[#4f46e5] hover:underline flex items-center gap-1 cursor-pointer"
                        >
                          <Plus className="w-3.5 h-3.5" />
                          <span>Agendar Novo</span>
                        </button>
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </div>
        )}
      </div>

      {/* Desktop & Mobile Responsive 2-Column Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* ========================================================================= */}
        {/* LEFT COLUMN (CALENDAR, WEEK/MONTH SELECTOR & STATS)                       */}
        {/* ========================================================================= */}
        <div className="lg:col-span-5 space-y-5">
          {/* Top Controls: Month/Year Title & Navigation */}
          <div className="p-5 rounded-3xl neo-raised space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <h2 className="text-lg sm:text-xl font-extrabold text-[#0b1c30] tracking-tight">
                  {MONTH_NAMES[activeMonth]} {activeYear}
                </h2>
                <button
                  id="btn-agenda-today"
                  onClick={handleGoToToday}
                  className="px-2.5 py-1 rounded-xl neo-btn text-[11px] font-bold text-[#4f46e5] hover:text-[#4338ca] transition-all cursor-pointer"
                  title="Ir para data atual"
                >
                  Hoje
                </button>
              </div>

              {/* Navigation Arrows */}
              <div className="flex items-center gap-2">
                <button
                  id="btn-agenda-prev"
                  onClick={viewMode === 'semana' ? handlePrevWeek : handlePrevMonth}
                  aria-label={viewMode === 'semana' ? 'Semana anterior' : 'Mês anterior'}
                  className="w-8 h-8 sm:w-9 sm:h-9 rounded-2xl neo-btn flex items-center justify-center text-[#565e74] hover:text-[#0b1c30] transition-colors cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4 stroke-[2.5]" />
                </button>

                <button
                  id="btn-agenda-next"
                  onClick={viewMode === 'semana' ? handleNextWeek : handleNextMonth}
                  aria-label={viewMode === 'semana' ? 'Próxima semana' : 'Próximo mês'}
                  className="w-8 h-8 sm:w-9 sm:h-9 rounded-2xl neo-btn flex items-center justify-center text-[#565e74] hover:text-[#0b1c30] transition-colors cursor-pointer"
                >
                  <ChevronRight className="w-4 h-4 stroke-[2.5]" />
                </button>

                <button
                  id="btn-calendar-picker-toggle"
                  onClick={() => setShowDatePickerModal(!showDatePickerModal)}
                  aria-label="Selecionar data específica"
                  className={`w-8 h-8 sm:w-9 sm:h-9 rounded-2xl flex items-center justify-center transition-colors cursor-pointer ${
                    showDatePickerModal
                      ? 'neo-inset text-[#4f46e5]'
                      : 'neo-btn text-[#565e74] hover:text-[#0b1c30]'
                  }`}
                >
                  <CalendarIcon className="w-4 h-4 stroke-[2]" />
                </button>
              </div>
            </div>

            {/* View Switcher: Semana vs Mês */}
            <div className="p-1 rounded-2xl neo-inset flex items-center gap-1">
              <button
                id="tab-view-semana"
                onClick={() => setViewMode('semana')}
                className={`flex-1 py-2 px-3 rounded-xl text-xs font-bold transition-all duration-200 flex items-center justify-center gap-1.5 cursor-pointer ${
                  viewMode === 'semana'
                    ? 'neo-raised text-[#4f46e5] shadow-sm font-extrabold'
                    : 'text-[#565e74] hover:text-[#0b1c30]'
                }`}
              >
                <CalendarRange className="w-3.5 h-3.5" />
                <span>Semana</span>
              </button>

              <button
                id="tab-view-mes"
                onClick={() => setViewMode('mes')}
                className={`flex-1 py-2 px-3 rounded-xl text-xs font-bold transition-all duration-200 flex items-center justify-center gap-1.5 cursor-pointer ${
                  viewMode === 'mes'
                    ? 'neo-raised text-[#4f46e5] shadow-sm font-extrabold'
                    : 'text-[#565e74] hover:text-[#0b1c30]'
                }`}
              >
                <CalendarDays className="w-3.5 h-3.5" />
                <span>Mês Completo</span>
              </button>
            </div>

            {/* Date Picker Input (Drawer) */}
            {showDatePickerModal && (
              <div className="p-3.5 rounded-2xl neo-inset space-y-2 animate-in fade-in duration-200">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-bold text-[#565e74] uppercase tracking-wider">
                    Ir para data
                  </span>
                  <button
                    onClick={() => setShowDatePickerModal(false)}
                    className="text-xs font-bold text-[#4f46e5]"
                  >
                    Fechar
                  </button>
                </div>
                <input
                  type="date"
                  value={selectedDate}
                  onChange={(e) => {
                    if (e.target.value) {
                      onSelectDate(e.target.value);
                      setShowDatePickerModal(false);
                    }
                  }}
                  className="w-full px-3 py-2 rounded-xl neo-raised text-xs font-semibold text-[#0b1c30] cursor-pointer"
                />
              </div>
            )}

            {/* View Mode 1: Semana Strip */}
            {viewMode === 'semana' && (
              <div className="flex items-center justify-between gap-1 sm:gap-1.5 pt-1">
                {currentWeekDays.map((day) => {
                  const isSelected = selectedDate === day.date;
                  return (
                    <button
                      key={day.date}
                      id={`day-pill-${day.date}`}
                      onClick={() => onSelectDate(day.date)}
                      className={`flex-1 py-2 sm:py-2.5 px-1 rounded-2xl flex flex-col items-center justify-center transition-all duration-200 relative cursor-pointer ${
                        isSelected
                          ? 'neo-inset'
                          : 'neo-raised hover:scale-[1.03]'
                      }`}
                    >
                      <span
                        className={`text-[10px] sm:text-[11px] transition-colors mb-0.5 ${
                          isSelected ? 'font-semibold text-[#4f46e5]' : 'font-normal text-[#565e74]'
                        }`}
                      >
                        {day.dayOfWeek}
                      </span>
                      <span
                        className={`text-sm sm:text-base leading-none transition-colors ${
                          isSelected ? 'font-bold text-[#4f46e5]' : 'font-semibold text-[#0b1c30]'
                        }`}
                      >
                        {day.dayNumber}
                      </span>

                      {/* Dot badge */}
                      {day.aptsCount > 0 ? (
                        <div className="mt-1 flex items-center justify-center gap-0.5">
                          <span
                            className={`w-1.5 h-1.5 rounded-full ${
                              isSelected ? 'bg-[#4f46e5]' : 'bg-[#4f46e5]/70'
                            }`}
                          />
                          {day.aptsCount > 1 && (
                            <span className="text-[9px] font-bold text-[#4f46e5] leading-none">
                              {day.aptsCount}
                            </span>
                          )}
                        </div>
                      ) : (
                        <div className="h-2.5" />
                      )}
                    </button>
                  );
                })}
              </div>
            )}

            {/* View Mode 2: Mês Grid */}
            {viewMode === 'mes' && (
              <div className="space-y-3 pt-1">
                {/* Weekday Header */}
                <div className="grid grid-cols-7 gap-1 text-center">
                  {WEEKDAY_NAMES_SHORT.map((w, idx) => (
                    <span
                      key={w}
                      className={`text-[11px] font-bold ${
                        idx === 0 || idx === 6 ? 'text-[#8b95a5]' : 'text-[#565e74]'
                      }`}
                    >
                      {w}
                    </span>
                  ))}
                </div>

                {/* Days Grid */}
                <div className="grid grid-cols-7 gap-1">
                  {monthGridDays.map((cell) => {
                    const isSelected = selectedDate === cell.date;
                    const isToday = cell.date === benchmarkToday;

                    return (
                      <button
                        key={cell.date}
                        id={`month-cell-${cell.date}`}
                        onClick={() => onSelectDate(cell.date)}
                        className={`aspect-square p-1 rounded-2xl flex flex-col items-center justify-center transition-all duration-200 relative cursor-pointer ${
                          isSelected
                            ? 'neo-inset text-[#4f46e5] font-bold'
                            : cell.isCurrentMonth
                            ? 'hover:bg-slate-200/50 text-[#0b1c30] font-medium'
                            : 'opacity-35 text-[#8b95a5]'
                        }`}
                      >
                        <span
                          className={`text-xs leading-none ${
                            isToday && !isSelected
                              ? 'w-5 h-5 rounded-full bg-[#4f46e5]/15 text-[#4f46e5] flex items-center justify-center font-bold'
                              : ''
                          }`}
                        >
                          {cell.dayNumber}
                        </span>

                        {cell.aptsCount > 0 && (
                          <div className="mt-1 flex items-center justify-center">
                            <span
                              className={`w-1.5 h-1.5 rounded-full ${
                                isSelected ? 'bg-[#4f46e5]' : 'bg-[#4f46e5]'
                              }`}
                            />
                          </div>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* Monthly Mini Summary Dashboard */}
          <div className="grid grid-cols-2 gap-3">
            <div className="p-4 rounded-2xl neo-raised flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl neo-inset flex items-center justify-center text-[#4f46e5] shrink-0">
                <CheckCircle2 className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <span className="text-[11px] font-semibold text-[#565e74] block truncate">
                  Agendamentos / Mês
                </span>
                <span className="text-sm sm:text-base font-extrabold text-[#0b1c30]">
                  {monthAppointments.length}{' '}
                  <span className="text-xs font-normal text-[#565e74]">
                    ({monthConfirmedCount} conf.)
                  </span>
                </span>
              </div>
            </div>

            <div className="p-4 rounded-2xl neo-raised flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl neo-inset flex items-center justify-center text-emerald-600 shrink-0">
                <TrendingUp className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <span className="text-[11px] font-semibold text-[#565e74] block truncate">
                  Previsão no Mês
                </span>
                <span className="text-sm sm:text-base font-extrabold text-[#0b1c30] truncate block">
                  R$ {monthTotalRevenue.toLocaleString('pt-BR')}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* ========================================================================= */}
        {/* RIGHT COLUMN (DAY APPOINTMENTS LIST & ACTIONS)                            */}
        {/* ========================================================================= */}
        <div className="lg:col-span-7 space-y-4">
          {/* Day Header Row */}
          <div className="p-5 rounded-3xl neo-raised flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <span className="text-[11px] font-bold text-[#565e74] uppercase tracking-wider block">
                Atendimentos do Dia
              </span>
              <h3 className="text-base sm:text-lg font-extrabold text-[#0b1c30]">
                {selectedDateFormatted}
              </h3>
            </div>

            <div className="flex items-center gap-2">
              <button
                id="btn-agenda-new-appointment-top"
                onClick={onOpenNewAppointment}
                className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#4f46e5] hover:bg-[#4338ca] text-white text-xs font-bold transition-all shadow-sm cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>Novo Agendamento</span>
              </button>
            </div>
          </div>

          {/* Status Filter Tabs */}
          <div className="flex items-center gap-2 px-1">
            <span className="text-xs font-semibold text-[#64748b]">Filtrar:</span>
            <div className="flex items-center gap-1.5 p-1 rounded-2xl neo-inset">
              <button
                onClick={() => setStatusFilter('all')}
                className={`px-3 py-1 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                  statusFilter === 'all'
                    ? 'bg-[#4f46e5] text-white shadow-xs'
                    : 'text-[#565e74] hover:text-[#0b1c30]'
                }`}
              >
                Todos
              </button>
              <button
                onClick={() => setStatusFilter('Confirmado')}
                className={`px-3 py-1 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                  statusFilter === 'Confirmado'
                    ? 'bg-emerald-600 text-white shadow-xs'
                    : 'text-emerald-700 hover:bg-emerald-50'
                }`}
              >
                Confirmados
              </button>
              <button
                onClick={() => setStatusFilter('Pendente')}
                className={`px-3 py-1 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                  statusFilter === 'Pendente'
                    ? 'bg-amber-600 text-white shadow-xs'
                    : 'text-amber-700 hover:bg-amber-50'
                }`}
              >
                Pendentes
              </button>
            </div>
          </div>

          {/* Appointments List for the selected day */}
          <div className="space-y-3.5">
            {selectedDayAppointments.length === 0 ? (
              <div className="p-10 rounded-3xl neo-inset text-center space-y-3">
                <div className="w-14 h-14 rounded-2xl neo-raised mx-auto flex items-center justify-center text-[#4f46e5]">
                  <Clock className="w-7 h-7" />
                </div>
                <h4 className="font-extrabold text-[#0b1c30] text-base">
                  Nenhum agendamento para este dia
                </h4>
                <p className="text-xs text-[#565e74] max-w-sm mx-auto">
                  Aproveite para organizar seus horários ou cadastrar um novo atendimento para esta data.
                </p>
                <button
                  id="btn-agenda-empty-add"
                  onClick={onOpenNewAppointment}
                  className="mt-3 inline-flex items-center gap-2 px-5 py-2.5 rounded-2xl bg-[#4f46e5] text-white text-xs font-bold shadow-sm hover:bg-[#4338ca] transition-all cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  Cadastrar Atendimento
                </button>
              </div>
            ) : (
              selectedDayAppointments.map((apt) => {
                const isConfirmed = apt.status === 'Confirmado';
                const isDone = apt.status === 'Concluído';
                const isHomeVisit =
                  apt.attendanceType === 'domicilio' ||
                  apt.room?.toLowerCase().includes('domicíl') ||
                  Boolean(apt.address);

                return (
                  <div
                    key={apt.id}
                    id={`agenda-card-${apt.id}`}
                    onClick={() => onSelectAppointment(apt)}
                    className="p-5 sm:p-6 rounded-3xl neo-raised space-y-4 cursor-pointer hover:scale-[1.01] active:scale-[0.99] transition-all"
                  >
                    {/* Top Row: Time, Name, Service, Avatar */}
                    <div className="flex items-start justify-between gap-4">
                      <div className="space-y-1.5 flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="text-xs font-bold text-[#4f46e5] bg-[#eef2ff] px-2.5 py-0.5 rounded-lg tracking-wide">
                            {apt.startTime} - {apt.endTime}
                          </span>
                          {isHomeVisit ? (
                            <span className="text-xs font-bold text-[#4f46e5] bg-[#e0e7ff] px-2.5 py-0.5 rounded-lg flex items-center gap-1">
                              <Car className="w-3.5 h-3.5" />
                              Em Domicílio
                            </span>
                          ) : (
                            <span className="text-xs text-[#64748b]">• {apt.room}</span>
                          )}
                        </div>

                        <h3 className="text-base sm:text-lg font-extrabold text-[#0b1c30] tracking-tight truncate">
                          {apt.clientName}
                        </h3>

                        <div className="flex items-center gap-2 text-xs text-[#565e74] pt-0.5 flex-wrap">
                          <div className="w-4 h-4 rounded-full neo-inset flex items-center justify-center text-[#4f46e5] shrink-0">
                            <Sparkles className="w-2.5 h-2.5" />
                          </div>
                          <span className="font-semibold text-[#0b1c30]">{apt.serviceName}</span>
                          {apt.notes && (
                            <>
                              <span>•</span>
                              <span className="text-[#8b95a5] truncate text-[11px]">
                                {apt.notes}
                              </span>
                            </>
                          )}
                        </div>

                        {/* Home visit address & distance info */}
                        {isHomeVisit && apt.address && (
                          <div className="flex items-center gap-1.5 text-xs text-[#4f46e5] font-medium pt-1">
                            <MapPin className="w-3.5 h-3.5 shrink-0" />
                            <span className="truncate">{apt.address}</span>
                          </div>
                        )}
                      </div>

                      {/* Neomorphic Initials Badge */}
                      <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-2xl neo-inset flex items-center justify-center text-base font-extrabold text-[#4f46e5] shrink-0">
                        {getInitials(apt.clientName)}
                      </div>
                    </div>

                    {/* Subtle Divider */}
                    <div className="h-px bg-slate-200/70" />

                    {/* Action Row: Price info & Confirm/Checkout Button */}
                    <div className="flex items-center justify-between gap-3 pt-0.5">
                      <div className="text-xs sm:text-sm text-[#565e74]">
                        Valor:{' '}
                        <strong className="font-extrabold text-[#0b1c30]">
                          R$ {apt.price.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                        </strong>
                        {apt.travelFee !== undefined && apt.travelFee > 0 && (
                          <span className="text-[10px] text-emerald-700 font-semibold ml-1">
                            (inclui R$ {apt.travelFee.toFixed(2)} deslocamento)
                          </span>
                        )}
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          id={`btn-confirm-apt-${apt.id}`}
                          onClick={(e) => {
                            e.stopPropagation();
                            onConfirmAppointment(apt);
                          }}
                          className={`py-2 px-4 rounded-2xl flex items-center justify-center gap-1.5 text-xs font-bold transition-all cursor-pointer ${
                            isDone
                              ? 'neo-inset text-emerald-700'
                              : isConfirmed
                              ? 'neo-btn text-[#4f46e5] hover:text-[#4338ca]'
                              : 'bg-[#4f46e5] text-white hover:bg-[#4338ca] shadow-sm'
                          }`}
                        >
                          <MessageSquare className="w-3.5 h-3.5" />
                          <span>
                            {isDone
                              ? 'Concluído'
                              : isConfirmed
                              ? 'Confirmado / Detalhes'
                              : 'Confirmar no WhatsApp'}
                          </span>
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
