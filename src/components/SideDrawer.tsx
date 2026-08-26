import React from 'react';
import { X, Calendar, Users, DollarSign, Sparkles, Building, Phone, Mail, Award, ExternalLink, RefreshCw } from 'lucide-react';
import { BrandLogo } from './BrandLogo';
import { INITIAL_USER } from '../data/initialData';
import { TabType } from '../types';

interface SideDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  onNavigate: (tab: TabType) => void;
  onOpenProfile: () => void;
  onResetData: () => void;
}

export const SideDrawer: React.FC<SideDrawerProps> = ({
  isOpen,
  onClose,
  onNavigate,
  onOpenProfile,
  onResetData,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-[#0b1c30]/40 backdrop-blur-xs transition-opacity duration-300"
        onClick={onClose}
      />

      {/* Drawer Content */}
      <div
        id="side-drawer"
        className="relative w-4/5 max-w-sm h-full bg-[#ebf0f7] text-[#0b1c30] p-6 flex flex-col justify-between shadow-2xl z-10 overflow-y-auto animate-in slide-in-from-left duration-300"
      >
        <div>
          {/* Top Row: Close button */}
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-2">
              <BrandLogo size="md" />
            </div>
            <button
              id="btn-close-drawer"
              onClick={onClose}
              className="w-10 h-10 rounded-xl neo-btn flex items-center justify-center text-[#565e74] hover:text-[#0b1c30] cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Slogan Banner */}
          <div className="p-4 rounded-2xl neo-inset mb-6">
            <p className="text-xs font-semibold text-[#64748b] tracking-wider uppercase">Manifesto</p>
            <p className="text-sm font-semibold text-[#0b1c30] mt-1 leading-snug">
              &ldquo;Seu negócio tem você. Você tem o Lado.&rdquo;
            </p>
            <p className="text-xs text-[#565e74] mt-1">
              Plataforma all-in-one para profissionais autônomos e clínicas.
            </p>
          </div>

          {/* Professional Card */}
          <div
            onClick={() => {
              onClose();
              onOpenProfile();
            }}
            className="p-4 rounded-2xl neo-raised mb-6 flex items-center gap-3 cursor-pointer hover:scale-[1.02] transition-transform"
          >
            <img
              src={INITIAL_USER.avatar}
              alt={INITIAL_USER.name}
              referrerPolicy="no-referrer"
              className="w-12 h-12 rounded-full object-cover border-2 border-white"
            />
            <div className="flex-1 min-w-0">
              <h4 className="font-bold text-sm text-[#0b1c30] truncate">{INITIAL_USER.name}</h4>
              <p className="text-xs text-[#64748b] truncate">{INITIAL_USER.title}</p>
              <span className="inline-block mt-1 text-[10px] font-semibold text-[#4f46e5] bg-[#4f46e5]/10 px-2 py-0.5 rounded-full">
                Plano Profissional
              </span>
            </div>
          </div>

          {/* Navigation Links */}
          <div className="space-y-2 mb-6">
            <p className="text-[11px] font-bold text-[#64748b] tracking-wider uppercase px-2 mb-1">
              Navegação
            </p>
            <button
              onClick={() => {
                onNavigate('inicio');
                onClose();
              }}
              className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl neo-btn text-left text-sm font-semibold text-[#0b1c30] hover:text-[#4f46e5]"
            >
              <Sparkles className="w-4 h-4 text-[#4f46e5]" />
              Painel Principal
            </button>
            <button
              onClick={() => {
                onNavigate('agenda');
                onClose();
              }}
              className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl neo-btn text-left text-sm font-semibold text-[#0b1c30] hover:text-[#4f46e5]"
            >
              <Calendar className="w-4 h-4 text-[#4f46e5]" />
              Agenda de Atendimentos
            </button>
            <button
              onClick={() => {
                onNavigate('clientes');
                onClose();
              }}
              className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl neo-btn text-left text-sm font-semibold text-[#0b1c30] hover:text-[#4f46e5]"
            >
              <Users className="w-4 h-4 text-[#4f46e5]" />
              Base de Clientes
            </button>
            <button
              onClick={() => {
                onNavigate('financeiro');
                onClose();
              }}
              className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl neo-btn text-left text-sm font-semibold text-[#0b1c30] hover:text-[#4f46e5]"
            >
              <DollarSign className="w-4 h-4 text-[#4f46e5]" />
              Financeiro & Metas
            </button>
          </div>

          {/* Quick Info */}
          <div className="space-y-2 p-3 rounded-2xl neo-inset text-xs text-[#565e74]">
            <div className="flex items-center gap-2">
              <Building className="w-3.5 h-3.5 text-[#4f46e5]" />
              <span>{INITIAL_USER.clinicName}</span>
            </div>
            <div className="flex items-center gap-2">
              <Phone className="w-3.5 h-3.5 text-[#4f46e5]" />
              <span>{INITIAL_USER.phone}</span>
            </div>
            <div className="flex items-center gap-2">
              <Mail className="w-3.5 h-3.5 text-[#4f46e5]" />
              <span className="truncate">{INITIAL_USER.email}</span>
            </div>
          </div>
        </div>

        {/* Bottom Actions */}
        <div className="pt-4 border-t border-slate-200/60 mt-4 space-y-2">
          <button
            onClick={() => {
              if (window.confirm('Deseja restaurar os dados de demonstração originais?')) {
                onResetData();
                onClose();
              }
            }}
            className="w-full flex items-center justify-center gap-2 py-2 px-3 rounded-xl neo-inset text-xs font-semibold text-[#64748b] hover:text-[#0b1c30] cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            Restaurar Dados Iniciais
          </button>
          <div className="text-center text-[10px] text-[#64748b]">
            Lado v2.4.0 • Design Neomórfico Silk
          </div>
        </div>
      </div>
    </div>
  );
};
