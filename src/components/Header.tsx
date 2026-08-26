import React from 'react';
import { Menu, Calendar as CalendarIcon, UserPlus, Sparkles, TrendingDown } from 'lucide-react';
import { BrandLogo } from './BrandLogo';
import { INITIAL_USER } from '../data/initialData';

interface HeaderProps {
  title?: string;
  subtitle?: string;
  onOpenMenu: () => void;
  onOpenProfile: () => void;
  onOpenNewClient?: () => void;
  onOpenNewExpense?: () => void;
  onOpenNewService?: () => void;
  userAvatar?: string;
  userName?: string;
}

export const Header: React.FC<HeaderProps> = ({
  title = 'Lado',
  subtitle = 'Gestão Inteligente',
  onOpenMenu,
  onOpenProfile,
  onOpenNewClient,
  onOpenNewExpense,
  onOpenNewService,
  userAvatar = INITIAL_USER.avatar,
  userName = INITIAL_USER.name,
}) => {
  const isDashboard = title === 'Painel Principal' || title === 'Lado';

  return (
    <header className="sticky top-0 z-30 bg-[#ebf0f7]/95 backdrop-blur-md border-b border-slate-200/60 shadow-xs">
      {/* ========================================================================= */}
      {/* MOBILE HEADER (< lg)                                                      */}
      {/* ========================================================================= */}
      <div className="flex lg:hidden items-center justify-between px-5 pt-4 pb-3">
        {/* Left Menu Button */}
        <button
          id="btn-header-menu"
          onClick={onOpenMenu}
          aria-label="Abrir menu de navegação"
          className="w-11 h-11 rounded-2xl neo-btn flex items-center justify-center text-[#565e74] hover:text-[#0b1c30] transition-colors cursor-pointer"
        >
          <Menu className="w-5 h-5" strokeWidth={2.2} />
        </button>

        {/* Center Title or Brand Logo */}
        <div className="flex items-center justify-center">
          <BrandLogo size="sm" />
        </div>

        {/* Right User Avatar */}
        <button
          id="btn-header-profile"
          onClick={onOpenProfile}
          aria-label="Ver perfil do profissional"
          className="w-11 h-11 rounded-full neo-raised-sm p-0.5 flex items-center justify-center transition-transform hover:scale-105 active:scale-95 cursor-pointer overflow-hidden border border-white/60"
        >
          <img
            src={userAvatar}
            alt={userName}
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover rounded-full"
          />
        </button>
      </div>

      {/* ========================================================================= */}
      {/* DESKTOP TOP BAR (>= lg)                                                   */}
      {/* ========================================================================= */}
      <div className="hidden lg:flex items-center justify-between px-8 py-3.5">
        {/* Left: Lado Logo on Home or Section Title & Subtitle */}
        <div>
          {isDashboard ? (
            <div className="flex items-center gap-3">
              <BrandLogo size="md" />
              <div className="h-6 w-px bg-slate-300/80 mx-0.5" />
              <p className="text-xs text-[#64748b] font-medium leading-none">
                {subtitle || 'Gestão Inteligente'}
              </p>
            </div>
          ) : (
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-xl xl:text-2xl font-extrabold text-[#0b1c30] tracking-tight">
                  {title}
                </h1>
              </div>
              <p className="text-xs text-[#64748b] mt-0.5">{subtitle}</p>
            </div>
          )}
        </div>

        {/* Right: Quick actions + Date Indicator + Profile Trigger */}
        <div className="flex items-center gap-3">
          {/* Quick Buttons on Desktop */}
          {onOpenNewClient && (
            <button
              id="btn-desktop-header-new-client"
              onClick={onOpenNewClient}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl neo-btn text-xs font-bold text-[#0b1c30] hover:text-[#4f46e5] transition-colors cursor-pointer"
            >
              <UserPlus className="w-3.5 h-3.5 text-[#4f46e5]" />
              <span>Novo Cliente</span>
            </button>
          )}

          {onOpenNewExpense && (
            <button
              id="btn-desktop-header-new-expense"
              onClick={onOpenNewExpense}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl neo-btn text-xs font-bold text-[#0b1c30] hover:text-rose-600 transition-colors cursor-pointer"
            >
              <TrendingDown className="w-3.5 h-3.5 text-rose-500" />
              <span>Nova Despesa</span>
            </button>
          )}

          {onOpenNewService && (
            <button
              id="btn-desktop-header-new-service"
              onClick={onOpenNewService}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl neo-btn text-xs font-bold text-[#0b1c30] hover:text-[#4f46e5] transition-colors cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5 text-[#4f46e5]" />
              <span>Novo Serviço</span>
            </button>
          )}

          {/* Date Indicator Pill */}
          <div className="flex items-center gap-2 px-3.5 py-2 rounded-xl neo-inset text-xs text-[#565e74] font-semibold">
            <CalendarIcon className="w-3.5 h-3.5 text-[#4f46e5]" />
            <span>Terça-feira, 13 de Outubro</span>
          </div>

          {/* Desktop User Avatar Trigger */}
          <button
            id="btn-desktop-header-profile"
            onClick={onOpenProfile}
            className="flex items-center gap-2.5 pl-2 pr-3.5 py-1.5 rounded-2xl neo-raised hover:scale-102 active:scale-98 transition-all cursor-pointer border border-white/60"
          >
            <img
              src={userAvatar}
              alt={userName}
              referrerPolicy="no-referrer"
              className="w-8 h-8 rounded-full object-cover border border-white"
            />
            <div className="text-left">
              <span className="block text-xs font-bold text-[#0b1c30] leading-none">
                {userName.split(' ')[0]}
              </span>
              <span className="block text-[10px] text-[#64748b] leading-none mt-0.5">
                Ver perfil
              </span>
            </div>
          </button>
        </div>
      </div>
    </header>
  );
};
