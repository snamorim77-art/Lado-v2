import React, { useState, useMemo } from 'react';
import {
  Search,
  UserPlus,
  MessageCircle,
  Calendar,
  MapPin,
  ChevronRight,
  User,
  Users,
  CreditCard,
  Sparkles,
  TrendingUp,
} from 'lucide-react';
import { Client, Appointment } from '../types';
import { getInitials } from '../utils/clientUtils';

interface ClientsViewProps {
  clients: Client[];
  appointments: Appointment[];
  onOpenNewClient: () => void;
  onSelectClient: (client: Client) => void;
}

export const ClientsView: React.FC<ClientsViewProps> = ({
  clients,
  appointments,
  onOpenNewClient,
  onSelectClient,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [sortBy, setSortBy] = useState<'name' | 'appointments' | 'spent'>('name');

  const totalSpentAll = useMemo(() => {
    return clients.reduce((acc, curr) => acc + (curr.totalSpent || 0), 0);
  }, [clients]);

  const totalSessionsAll = useMemo(() => {
    return clients.reduce((acc, curr) => acc + (curr.totalAppointments || 0), 0);
  }, [clients]);

  const filteredClients = useMemo(() => {
    let result = clients.filter(
      (c) =>
        c.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        c.phone.includes(searchTerm) ||
        c.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (c.address && c.address.toLowerCase().includes(searchTerm.toLowerCase()))
    );

    if (sortBy === 'appointments') {
      result = [...result].sort((a, b) => b.totalAppointments - a.totalAppointments);
    } else if (sortBy === 'spent') {
      result = [...result].sort((a, b) => b.totalSpent - a.totalSpent);
    } else {
      result = [...result].sort((a, b) => a.name.localeCompare(b.name));
    }

    return result;
  }, [clients, searchTerm, sortBy]);

  return (
    <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-4 pb-28 lg:pb-12 space-y-6">
      {/* Top Metric Cards (Desktop-First Grid) */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-4 sm:p-5 rounded-3xl neo-raised flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl neo-inset flex items-center justify-center text-[#4f46e5] shrink-0">
            <Users className="w-6 h-6" />
          </div>
          <div>
            <span className="text-xs font-semibold text-[#64748b] block">Total de Clientes</span>
            <span className="text-xl sm:text-2xl font-extrabold text-[#0b1c30]">
              {clients.length} cadastrados
            </span>
          </div>
        </div>

        <div className="p-4 sm:p-5 rounded-3xl neo-raised flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl neo-inset flex items-center justify-center text-emerald-600 shrink-0">
            <CreditCard className="w-6 h-6" />
          </div>
          <div>
            <span className="text-xs font-semibold text-[#64748b] block">Faturamento Gerado</span>
            <span className="text-xl sm:text-2xl font-extrabold text-[#0b1c30]">
              R$ {totalSpentAll.toLocaleString('pt-BR')}
            </span>
          </div>
        </div>

        <div className="p-4 sm:p-5 rounded-3xl neo-raised flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl neo-inset flex items-center justify-center text-[#6366f1] shrink-0">
            <Sparkles className="w-6 h-6" />
          </div>
          <div>
            <span className="text-xs font-semibold text-[#64748b] block">Total de Sessões</span>
            <span className="text-xl sm:text-2xl font-extrabold text-[#0b1c30]">
              {totalSessionsAll} realizadas
            </span>
          </div>
        </div>
      </div>

      {/* Header & Controls */}
      <div className="p-5 sm:p-6 rounded-3xl neo-raised space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-lg sm:text-xl font-extrabold text-[#0b1c30] tracking-tight">
              Base de Clientes
            </h2>
            <p className="text-xs text-[#565e74]">
              Gerencie contatos, histórico de atendimentos e informações cadastrais.
            </p>
          </div>

          <button
            id="btn-add-client-top"
            onClick={onOpenNewClient}
            className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-2xl bg-[#4f46e5] hover:bg-[#4338ca] text-white text-xs font-bold transition-all shadow-sm cursor-pointer shrink-0"
          >
            <UserPlus className="w-4 h-4" />
            <span>Novo Cliente</span>
          </button>
        </div>

        {/* Search & Filter Bar */}
        <div className="flex flex-col md:flex-row items-center gap-3">
          <div className="relative flex-1 w-full">
            <input
              type="text"
              placeholder="Buscar cliente por nome, telefone ou endereço..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-11 pr-4 py-2.5 rounded-2xl neo-input text-xs sm:text-sm text-[#0b1c30] placeholder-[#64748b]"
            />
            <Search className="w-4 h-4 text-[#64748b] absolute left-4 top-1/2 -translate-y-1/2" />
          </div>

          {/* Sort Buttons */}
          <div className="flex items-center gap-1.5 p-1 rounded-2xl neo-inset w-full md:w-auto shrink-0 overflow-x-auto">
            <span className="text-[10px] font-bold text-[#64748b] uppercase px-2 hidden sm:inline">
              Ordenar:
            </span>
            <button
              onClick={() => setSortBy('name')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                sortBy === 'name' ? 'bg-[#4f46e5] text-white shadow-xs' : 'text-[#565e74]'
              }`}
            >
              Nome (A-Z)
            </button>
            <button
              onClick={() => setSortBy('spent')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                sortBy === 'spent' ? 'bg-[#4f46e5] text-white shadow-xs' : 'text-[#565e74]'
              }`}
            >
              Maior Valor
            </button>
            <button
              onClick={() => setSortBy('appointments')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                sortBy === 'appointments' ? 'bg-[#4f46e5] text-white shadow-xs' : 'text-[#565e74]'
              }`}
            >
              Mais Sessões
            </button>
          </div>
        </div>
      </div>

      {/* Client List / Grid (Multi-column responsive grid) */}
      <div className="space-y-4">
        {filteredClients.length === 0 ? (
          <div className="p-12 rounded-3xl neo-inset text-center space-y-3">
            <User className="w-10 h-10 text-[#64748b] mx-auto opacity-60" />
            <p className="text-base font-bold text-[#0b1c30]">Nenhum cliente encontrado</p>
            <p className="text-xs text-[#565e74]">
              Tente buscar com outro termo ou cadastre um novo cliente.
            </p>
            <button
              onClick={onOpenNewClient}
              className="mt-2 inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#4f46e5] text-white text-xs font-bold"
            >
              <UserPlus className="w-4 h-4" />
              Cadastrar Cliente
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {filteredClients.map((client) => {
              const initials = getInitials(client.name);
              const rawPhone = client.phone.replace(/\D/g, '');

              return (
                <div
                  key={client.id}
                  id={`client-card-${client.id}`}
                  onClick={() => onSelectClient(client)}
                  className="p-5 rounded-3xl neo-raised flex flex-col justify-between gap-4 cursor-pointer hover:scale-[1.01] active:scale-[0.99] transition-all"
                >
                  <div className="flex items-start justify-between gap-3">
                    {/* Neomorphic Initials Badge */}
                    <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-2xl neo-inset flex items-center justify-center text-sm sm:text-base font-extrabold text-[#4f46e5] shrink-0">
                      {initials}
                    </div>

                    {/* Client Info */}
                    <div className="flex-1 min-w-0">
                      <h4 className="font-extrabold text-sm sm:text-base text-[#0b1c30] truncate">
                        {client.name}
                      </h4>
                      <p className="text-xs text-[#565e74] truncate mt-0.5">{client.phone}</p>

                      {client.address && (
                        <p className="text-[11px] text-[#8b95a5] truncate mt-1 flex items-center gap-1">
                          <MapPin className="w-3 h-3 shrink-0 text-[#4f46e5]" />
                          <span className="truncate">{client.address}</span>
                        </p>
                      )}
                    </div>

                    {/* WhatsApp Action Button */}
                    <a
                      href={`https://wa.me/55${rawPhone}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={(e) => e.stopPropagation()}
                      className="w-10 h-10 rounded-xl neo-btn flex items-center justify-center text-[#10b981] hover:text-[#059669] transition-colors shrink-0"
                      title="Conversar no WhatsApp"
                    >
                      <MessageCircle className="w-5 h-5" />
                    </a>
                  </div>

                  {/* Bottom Stats Row */}
                  <div className="pt-3 border-t border-slate-200/70 flex items-center justify-between text-xs">
                    <div className="flex items-center gap-1.5 text-[#64748b]">
                      <Calendar className="w-3.5 h-3.5 text-[#4f46e5]" />
                      <span>
                        <strong>{client.totalAppointments}</strong> sessões
                      </span>
                    </div>

                    <div className="text-right">
                      <span className="text-[11px] text-[#64748b] block">Total Investido</span>
                      <span className="font-extrabold text-xs text-[#0b1c30]">
                        R$ {client.totalSpent.toLocaleString('pt-BR')}
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
