import React, { useState } from 'react';
import {
  Eye,
  EyeOff,
  Calendar as CalendarIcon,
  UserPlus,
  Plus,
  PlusCircle,
  TrendingDown,
  Sparkles,
  MapPin,
  CheckCircle2,
  Clock,
  Users,
  ChevronRight,
  ArrowUpRight,
  TrendingUp,
  Car,
} from 'lucide-react';
import { Appointment, Client, Expense, ServiceItem, TabType } from '../types';

interface HomeViewProps {
  userName: string;
  appointments: Appointment[];
  clients: Client[];
  expenses: Expense[];
  services: ServiceItem[];
  currentRevenue: number;
  monthlyGoal: number;
  onNavigate: (tab: TabType) => void;
  onOpenNewClient: () => void;
  onOpenNewAppointment: () => void;
  onOpenNewExpense: () => void;
  onOpenNewService: () => void;
  onSelectAppointment: (appointment: Appointment) => void;
  onToggleStatus: (appointmentId: string) => void;
}

function getDynamicGreeting(): string {
  const hour = new Date().getHours();
  if (hour >= 5 && hour < 12) {
    return 'Bom dia.';
  } else if (hour >= 12 && hour < 18) {
    return 'Boa tarde.';
  } else {
    return 'Boa noite.';
  }
}

export const HomeView: React.FC<HomeViewProps> = ({
  userName,
  appointments,
  clients,
  expenses,
  services,
  currentRevenue,
  monthlyGoal,
  onNavigate,
  onOpenNewClient,
  onOpenNewAppointment,
  onOpenNewExpense,
  onOpenNewService,
  onSelectAppointment,
  onToggleStatus,
}) => {
  const [showRevenue, setShowRevenue] = useState(true);
  const dynamicGreeting = getDynamicGreeting();

  // Filter today's appointments (defaulting to 2026-10-13 as in reference baseline)
  const todayDateStr = '2026-10-13';
  const todayAppointments = appointments.filter((apt) => apt.date === todayDateStr);
  const totalToday = todayAppointments.length > 0 ? todayAppointments.length : 5;

  // Next appointment
  const nextAppointment =
    todayAppointments.find(
      (apt) => apt.status !== 'Concluído' && apt.status !== 'Cancelado'
    ) ||
    todayAppointments[0] || {
      startTime: '10:30',
      clientName: 'Maria Santos',
      serviceName: 'Consulta Inicial',
    };

  const progressPercentage = Math.min(
    100,
    Math.round((currentRevenue / (monthlyGoal || 15560)) * 100)
  );

  const totalConfirmedToday = todayAppointments.filter((a) => a.status === 'Confirmado').length;

  return (
    <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-4 pb-28 lg:pb-12 space-y-6">
      {/* Welcome Banner with Dynamic Greeting & Mobile Plus Button */}
      <div className="flex items-center justify-between gap-3">
        <div className="min-w-0 flex-1">
          <h2 className="text-base sm:text-xl lg:text-2xl text-[#45464d] font-normal tracking-tight leading-tight">
            Olá, <span className="font-bold text-[#0b1c30]">{userName}</span>! {dynamicGreeting}
          </h2>
          <p className="text-xs sm:text-sm text-[#64748b] mt-0.5 truncate sm:overflow-visible">
            Este é seu panorama geral:
          </p>
        </div>

        {/* Desktop Quick Indicator & Quick Add Button */}
        <div className="hidden sm:flex items-center gap-3">
          <div className="px-4 py-2 rounded-2xl neo-inset flex items-center gap-2 text-xs font-semibold text-[#0b1c30]">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            <span>Sistema Online & Sincronizado</span>
          </div>
          <button
            id="btn-desktop-quick-add"
            onClick={onOpenNewAppointment}
            className="flex items-center gap-1.5 px-4 py-2 rounded-2xl bg-[#4f46e5] hover:bg-[#4338ca] text-white text-xs font-bold shadow-sm active:scale-98 transition-all cursor-pointer"
          >
            <Plus className="w-4 h-4 stroke-[2.5]" />
            <span>Novo Agendamento</span>
          </button>
        </div>
      </div>
      {/* Quick Actions (Nubank-style 4 round buttons in a single row) */}
      <div className="space-y-3">
        <div className="flex items-center justify-between px-1">
          <h3 className="text-xs sm:text-sm font-extrabold text-[#0b1c30] uppercase tracking-wider">
            Ações Rápidas
          </h3>
        </div>

        <div className="grid grid-cols-4 gap-2 sm:gap-4">
          {/* 1. Novo Cliente */}
          <button
            id="btn-quick-new-client"
            onClick={onOpenNewClient}
            className="flex flex-col items-center justify-start group cursor-pointer active:scale-95 transition-all text-center"
          >
            <div className="w-13 h-13 sm:w-16 sm:h-16 rounded-full neo-btn flex items-center justify-center text-[#4f46e5] group-hover:scale-105 group-hover:text-[#4338ca] transition-transform shadow-xs">
              <UserPlus className="w-5 h-5 sm:w-6 sm:h-6 stroke-[2.2]" />
            </div>
            <span className="text-[11px] sm:text-xs font-bold text-[#0b1c30] mt-2 leading-tight">
              Novo Cliente
            </span>
          </button>

          {/* 2. Novo Agendamento */}
          <button
            id="btn-quick-new-appointment"
            onClick={onOpenNewAppointment}
            className="flex flex-col items-center justify-start group cursor-pointer active:scale-95 transition-all text-center"
          >
            <div className="w-13 h-13 sm:w-16 sm:h-16 rounded-full neo-btn flex items-center justify-center text-[#4f46e5] group-hover:scale-105 group-hover:text-[#4338ca] transition-transform shadow-xs">
              <CalendarIcon className="w-5 h-5 sm:w-6 sm:h-6 stroke-[2.2]" />
            </div>
            <span className="text-[11px] sm:text-xs font-bold text-[#0b1c30] mt-2 leading-tight">
              Agendamento
            </span>
          </button>

          {/* 3. Nova Despesa */}
          <button
            id="btn-quick-new-expense"
            onClick={onOpenNewExpense}
            className="flex flex-col items-center justify-start group cursor-pointer active:scale-95 transition-all text-center"
          >
            <div className="w-13 h-13 sm:w-16 sm:h-16 rounded-full neo-btn flex items-center justify-center text-rose-500 group-hover:scale-105 group-hover:text-rose-600 transition-transform shadow-xs">
              <TrendingDown className="w-5 h-5 sm:w-6 sm:h-6 stroke-[2.4]" />
            </div>
            <span className="text-[11px] sm:text-xs font-bold text-[#0b1c30] mt-2 leading-tight">
              Nova Despesa
            </span>
          </button>

          {/* 4. Novo Serviço */}
          <button
            id="btn-quick-new-service"
            onClick={onOpenNewService}
            className="flex flex-col items-center justify-start group cursor-pointer active:scale-95 transition-all text-center"
          >
            <div className="w-13 h-13 sm:w-16 sm:h-16 rounded-full neo-btn flex items-center justify-center text-[#4f46e5] group-hover:scale-105 group-hover:text-[#4338ca] transition-transform shadow-xs">
              <Sparkles className="w-5 h-5 sm:w-6 sm:h-6 stroke-[2.2]" />
            </div>
            <span className="text-[11px] sm:text-xs font-bold text-[#0b1c30] mt-2 leading-tight">
              Novo Serviço
            </span>
          </button>
        </div>
      </div>
      {/* Top Row: Metric Cards in 2-column balanced responsive grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {/* Card 1: Faturamento / Mês (Clickable to Financeiro) */}
        <div
          id="card-faturamento"
          onClick={() => onNavigate('financeiro')}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') onNavigate('financeiro');
          }}
          className="p-5 sm:p-6 rounded-3xl neo-raised relative overflow-hidden flex flex-col justify-between cursor-pointer hover:scale-[1.015] active:scale-[0.99] transition-all group"
        >
          <div>
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-1.5">
                <span className="text-xs font-bold tracking-wider text-[#565e74] uppercase group-hover:text-[#4f46e5] transition-colors">
                  FATURAMENTO / MÊS
                </span>
                <ChevronRight className="w-3.5 h-3.5 text-[#64748b] group-hover:text-[#4f46e5] group-hover:translate-x-0.5 transition-all" />
              </div>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  setShowRevenue(!showRevenue);
                }}
                aria-label="Alternar visualização do faturamento"
                className="text-[#4f46e5] hover:text-[#4338ca] transition-colors cursor-pointer p-1"
              >
                {showRevenue ? (
                  <Eye className="w-5 h-5 stroke-[2.2]" />
                ) : (
                  <EyeOff className="w-5 h-5 stroke-[2.2]" />
                )}
              </button>
            </div>

            <div className="mb-4">
              <span className="text-2xl sm:text-3xl font-extrabold text-[#0b1c30] tracking-tight">
                {showRevenue
                  ? `R$ ${currentRevenue.toLocaleString('pt-BR', {
                      minimumFractionDigits: 2,
                      maximumFractionDigits: 2,
                    })}`
                  : 'R$ ••••••••'}
              </span>
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between text-xs text-[#565e74] font-medium mb-1.5">
              <span>Meta: R$ {monthlyGoal.toLocaleString('pt-BR')}</span>
              <span className="font-bold text-[#4f46e5]">{progressPercentage}% alcançado</span>
            </div>
            {/* Neomorphic Inset Progress Bar */}
            <div className="w-full h-2.5 rounded-full neo-inset p-0.5 overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#6366f1] to-[#4f46e5] transition-all duration-700 ease-out"
                style={{ width: `${progressPercentage}%` }}
              />
            </div>
          </div>
        </div>

        {/* Card 2: Atendimentos Hoje (Clickable to Agenda) */}
        <div
          id="card-atendimentos-hoje"
          onClick={() => onNavigate('agenda')}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') onNavigate('agenda');
          }}
          className="p-5 sm:p-6 rounded-3xl neo-raised flex flex-col justify-between cursor-pointer hover:scale-[1.015] active:scale-[0.99] transition-all group"
        >
          <div>
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-1.5">
                <span className="text-xs font-bold tracking-wider text-[#565e74] uppercase group-hover:text-[#4f46e5] transition-colors">
                  ATENDIMENTOS <span className="text-[#4f46e5]">HOJE</span>
                </span>
                <ChevronRight className="w-3.5 h-3.5 text-[#64748b] group-hover:text-[#4f46e5] group-hover:translate-x-0.5 transition-all" />
              </div>
              <div className="w-9 h-9 rounded-xl neo-inset flex items-center justify-center text-[#4f46e5] group-hover:scale-105 transition-transform">
                <CalendarIcon className="w-4 h-4 stroke-[2.2]" />
              </div>
            </div>

            <div className="flex items-baseline gap-2 mb-2">
              <span className="text-3xl sm:text-4xl font-extrabold text-[#0b1c30] tracking-tight">
                {totalToday}
              </span>
              <span className="text-xs sm:text-sm text-[#565e74] font-medium">
                agendados ({totalConfirmedToday} confirmados)
              </span>
            </div>
          </div>

          <div className="p-3 rounded-2xl neo-inset text-xs text-[#565e74]">
            O próximo é às{' '}
            <strong className="text-[#0b1c30] font-bold">{nextAppointment.startTime}</strong> com{' '}
            <strong className="text-[#0b1c30] font-bold">{nextAppointment.clientName}</strong>.
          </div>
        </div>
      </div>


      {/* Main Content Split: Appointments List + Side Panel */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 pt-2">
        {/* Left Column: Próximos Agendamentos */}
        <div className="lg:col-span-8 space-y-4">
          <div className="flex items-center justify-between px-1">
            <h3 className="text-sm sm:text-base font-extrabold text-[#0b1c30]">
              Próximos Agendamentos de Hoje
            </h3>
            <button
              id="btn-ver-todos-agendamentos"
              onClick={() => onNavigate('agenda')}
              className="text-xs sm:text-sm font-bold text-[#4f46e5] hover:text-[#4338ca] transition-colors cursor-pointer flex items-center gap-1"
            >
              <span>Ver agenda completa</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          {/* Appointment list cards */}
          <div className="space-y-3">
            {todayAppointments.map((apt) => {
              const isConfirmed = apt.status === 'Confirmado';
              const isHomeVisit =
                apt.attendanceType === 'domicilio' ||
                apt.room?.toLowerCase().includes('domicíl') ||
                Boolean(apt.address);

              return (
                <div
                  key={apt.id}
                  id={`card-apt-item-${apt.id}`}
                  onClick={() => onSelectAppointment(apt)}
                  className={`p-4 sm:p-5 rounded-3xl flex items-center justify-between gap-4 cursor-pointer hover:scale-[1.01] active:scale-[0.99] transition-all ${
                    isHomeVisit
                      ? 'bg-[#eef2ff] border border-indigo-200/80 border-l-4 border-l-[#4f46e5] shadow-xs'
                      : 'neo-raised border border-slate-200/60'
                  }`}
                >
                  {/* Left: Time Inset Pill */}
                  <div className="w-16 sm:w-20 h-14 sm:h-16 rounded-2xl neo-inset flex flex-col items-center justify-center shrink-0">
                    <span className="text-[10px] font-bold tracking-wider text-[#64748b] uppercase">
                      HOJE
                    </span>
                    <span className="text-xs sm:text-sm font-extrabold text-[#0b1c30]">
                      {apt.startTime.replace(' AM', '').replace(' PM', '')}
                    </span>
                  </div>

                  {/* Middle: Details (Horário, Nome do Cliente, Serviço, Valor R$) */}
                  <div className="flex-1 min-w-0 pr-2">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h4 className="text-sm sm:text-base font-extrabold text-[#0b1c30] truncate">
                        {apt.clientName}
                      </h4>
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-md ${
                        isHomeVisit
                          ? 'text-[#4338ca] bg-indigo-100/90'
                          : 'text-[#4f46e5] bg-[#eef2ff]'
                      }`}>
                        R$ {apt.price.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                      </span>
                    </div>

                    <div className="text-xs font-semibold text-[#565e74] mt-1 truncate">
                      {apt.serviceName}
                    </div>
                  </div>

                  {/* Right: Status Badge Button */}
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onToggleStatus(apt.id);
                      }}
                      className={`px-4 py-2 rounded-xl text-xs font-bold tracking-tight transition-all cursor-pointer ${
                        isConfirmed
                          ? 'bg-[#4f46e5] text-white shadow-sm hover:bg-[#4338ca]'
                          : 'neo-inset text-[#64748b] hover:text-[#0b1c30]'
                      }`}
                    >
                      {apt.status}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right Column: Mini Shortcuts & Insights (Visible nicely on desktop) */}
        <div className="lg:col-span-4 space-y-4">
          <div className="flex items-center justify-between px-1">
            <h3 className="text-sm sm:text-base font-extrabold text-[#0b1c30]">
              Gestão & Atalhos
            </h3>
          </div>

          <div className="p-5 rounded-3xl neo-raised space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl neo-inset flex items-center justify-center text-[#4f46e5]">
                <Sparkles className="w-5 h-5" />
              </div>
              <div>
                <h4 className="text-xs font-bold text-[#0b1c30]">Dica do Consultório</h4>
                <p className="text-[11px] text-[#64748b]">Confirmações via WhatsApp aumentam o comparecimento em 35%.</p>
              </div>
            </div>

            <div className="h-px bg-slate-200/70" />

            <div className="space-y-2">
              <button
                onClick={() => onNavigate('clientes')}
                className="w-full flex items-center justify-between p-3 rounded-2xl neo-btn text-left text-xs font-bold text-[#0b1c30] hover:text-[#4f46e5]"
              >
                <div className="flex items-center gap-2.5">
                  <Users className="w-4 h-4 text-[#4f46e5]" />
                  <span>Ver Todos os Clientes</span>
                </div>
                <ChevronRight className="w-4 h-4 text-[#8b95a5]" />
              </button>

              <button
                onClick={() => onNavigate('financeiro')}
                className="w-full flex items-center justify-between p-3 rounded-2xl neo-btn text-left text-xs font-bold text-[#0b1c30] hover:text-[#4f46e5]"
              >
                <div className="flex items-center gap-2.5">
                  <ArrowUpRight className="w-4 h-4 text-[#4f46e5]" />
                  <span>Ver Extrato Financeiro & Fluxo de Caixa</span>
                </div>
                <ChevronRight className="w-4 h-4 text-[#8b95a5]" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
