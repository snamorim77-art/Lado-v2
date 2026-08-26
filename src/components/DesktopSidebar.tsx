import React from 'react';
import {
  Home,
  Calendar,
  Users,
  CreditCard,
  PlusCircle,
  Sparkles,
  Building,
  Phone,
  Mail,
  RefreshCw,
  LogOut,
} from 'lucide-react';
import { BrandLogo } from './BrandLogo';
import { TabType, User as UserType } from '../types';

interface DesktopSidebarProps {
  activeTab: TabType;
  onTabChange: (tab: TabType) => void;
  user: UserType;
  onOpenProfile: () => void;
  onOpenNewAppointment: () => void;
  onResetData: () => void;
}

export const DesktopSidebar: React.FC<DesktopSidebarProps> = ({
  activeTab,
  onTabChange,
  user,
  onOpenProfile,
  onOpenNewAppointment,
  onResetData,
}) => {
  const navItems = [
    {
      id: 'inicio' as TabType,
      label: 'Painel Principal',
      shortLabel: 'Início',
      icon: Home,
    },
    {
      id: 'agenda' as TabType,
      label: 'Agenda de Atendimentos',
      shortLabel: 'Agenda',
      icon: Calendar,
    },
    {
      id: 'clientes' as TabType,
      label: 'Gestão de Clientes',
      shortLabel: 'Clientes',
      icon: Users,
    },
    {
      id: 'financeiro' as TabType,
      label: 'Financeiro & Extrato',
      shortLabel: 'Financeiro',
      icon: CreditCard,
    },
  ];

  return (
    <aside
      id="desktop-sidebar"
      className="hidden lg:flex flex-col justify-between w-72 xl:w-80 h-screen sticky top-0 bg-[#ebf0f7] border-r border-slate-200/70 p-6 select-none shrink-0 overflow-y-auto"
    >
      <div className="space-y-6">
        {/* Brand Header */}
        <div className="flex items-center justify-between">
          <BrandLogo size="md" />
          <span className="text-[10px] font-bold tracking-wider text-[#4f46e5] bg-[#4f46e5]/10 px-2.5 py-1 rounded-full uppercase">
            Web Desktop
          </span>
        </div>

        {/* Slogan Manifesto Card */}
        <div className="p-4 rounded-2xl neo-inset">
          <p className="text-[10px] font-bold text-[#64748b] tracking-wider uppercase">
            Manifesto
          </p>
          <p className="text-xs font-bold text-[#0b1c30] mt-1 leading-snug">
            &ldquo;Seu negócio tem você. Você tem o Lado.&rdquo;
          </p>
          <p className="text-[11px] text-[#565e74] mt-0.5">
            Gestão simplificada e inteligente para seu consultório.
          </p>
        </div>

        {/* Quick Add CTA */}
        <button
          id="btn-sidebar-new-appointment"
          onClick={onOpenNewAppointment}
          className="w-full py-3 px-4 rounded-2xl bg-[#4f46e5] hover:bg-[#4338ca] text-white font-bold text-xs flex items-center justify-center gap-2 shadow-md hover:shadow-lg transition-all cursor-pointer active:scale-[0.99]"
        >
          <PlusCircle className="w-4 h-4" />
          <span>Novo Agendamento</span>
        </button>

        {/* Navigation Section */}
        <div className="space-y-1.5">
          <p className="text-[10px] font-extrabold text-[#64748b] tracking-wider uppercase px-2 mb-2">
            Menu de Navegação
          </p>
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;

            return (
              <button
                key={item.id}
                id={`desktop-nav-${item.id}`}
                onClick={() => onTabChange(item.id)}
                className={`w-full flex items-center gap-3.5 px-4 py-3 rounded-2xl text-xs font-bold transition-all duration-200 cursor-pointer ${
                  isActive
                    ? 'neo-inset text-[#4f46e5] shadow-inner font-extrabold'
                    : 'neo-btn text-[#565e74] hover:text-[#0b1c30]'
                }`}
              >
                <div
                  className={`w-8 h-8 rounded-xl flex items-center justify-center transition-colors ${
                    isActive ? 'text-[#4f46e5]' : 'text-[#64748b]'
                  }`}
                >
                  <Icon className="w-4 h-4" strokeWidth={isActive ? 2.5 : 2} />
                </div>
                <span className="tracking-tight">{item.label}</span>
              </button>
            );
          })}
        </div>

        {/* Clinic Info */}
        <div className="p-3.5 rounded-2xl neo-inset space-y-2 text-xs text-[#565e74]">
          <div className="flex items-center gap-2">
            <Building className="w-3.5 h-3.5 text-[#4f46e5] shrink-0" />
            <span className="font-semibold text-[#0b1c30] truncate">{user.clinicName}</span>
          </div>
          <div className="flex items-center gap-2">
            <Phone className="w-3.5 h-3.5 text-[#4f46e5] shrink-0" />
            <span className="truncate">{user.phone}</span>
          </div>
          <div className="flex items-center gap-2">
            <Mail className="w-3.5 h-3.5 text-[#4f46e5] shrink-0" />
            <span className="truncate">{user.email}</span>
          </div>
        </div>
      </div>

      {/* Bottom User Card & Reset */}
      <div className="pt-4 border-t border-slate-200/70 space-y-3 mt-4">
        <div
          id="btn-sidebar-profile"
          onClick={onOpenProfile}
          className="p-3 rounded-2xl neo-raised flex items-center gap-3 cursor-pointer hover:scale-[1.02] transition-transform"
          title="Ver perfil completo"
        >
          <img
            src={user.avatar}
            alt={user.name}
            referrerPolicy="no-referrer"
            className="w-10 h-10 rounded-full object-cover border-2 border-white shadow-xs"
          />
          <div className="flex-1 min-w-0">
            <h4 className="font-bold text-xs text-[#0b1c30] truncate">{user.name}</h4>
            <p className="text-[11px] text-[#64748b] truncate">{user.title}</p>
          </div>
        </div>

        <button
          onClick={() => {
            if (window.confirm('Deseja restaurar os dados de demonstração originais?')) {
              onResetData();
            }
          }}
          className="w-full flex items-center justify-center gap-2 py-2 px-3 rounded-xl neo-inset text-[11px] font-semibold text-[#64748b] hover:text-[#0b1c30] cursor-pointer transition-colors"
        >
          <RefreshCw className="w-3 h-3" />
          Restaurar Demonstração
        </button>

        <div className="text-center text-[10px] text-[#8b95a5]">
          Lado Web v2.4 • Silk Soft UI
        </div>
      </div>
    </aside>
  );
};
