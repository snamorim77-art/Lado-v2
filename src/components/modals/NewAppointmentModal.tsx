import React, { useState, useEffect } from 'react';
import {
  X,
  Calendar,
  Clock,
  User,
  Sparkles,
  MapPin,
  Car,
  DollarSign,
  Plus,
  Navigation,
  Building2,
  CreditCard,
  CheckCircle2,
  ExternalLink,
} from 'lucide-react';
import { Appointment, Client, ServiceItem, AttendanceType } from '../../types';

interface NewAppointmentModalProps {
  isOpen: boolean;
  onClose: () => void;
  clients: Client[];
  services: ServiceItem[];
  defaultDate?: string;
  onAddAppointment: (appointment: Omit<Appointment, 'id'>) => void;
  onOpenNewClient: () => void;
}

// Helper to clean & standardize phone display
function formatCleanPhone(phoneStr?: string): string {
  if (!phoneStr) return '';
  let cleaned = phoneStr.trim();
  // Remove outer parens if double wrapped
  while (cleaned.startsWith('(') && cleaned.endsWith(')') && cleaned.slice(1, -1).includes('(')) {
    cleaned = cleaned.slice(1, -1).trim();
  }
  return cleaned;
}

// Helper to auto-calculate end time given start time and duration in minutes
function calculateEndTime(startTimeStr: string, durationMinutes: number): string {
  if (!startTimeStr || !durationMinutes) return startTimeStr;
  const match = startTimeStr.match(/(\d{1,2}):(\d{2})(?:\s*(AM|PM))?/i);
  if (!match) return startTimeStr;

  let hours = parseInt(match[1], 10);
  const minutes = parseInt(match[2], 10);
  const period = match[3]?.toUpperCase();

  if (period === 'PM' && hours < 12) hours += 12;
  if (period === 'AM' && hours === 12) hours = 0;

  const totalMinutes = hours * 60 + minutes + durationMinutes;
  const newHours24 = Math.floor(totalMinutes / 60) % 24;
  const newMinutes = totalMinutes % 60;

  const pad = (n: number) => String(n).padStart(2, '0');

  if (period) {
    const isPM = newHours24 >= 12;
    let h12 = newHours24 % 12;
    if (h12 === 0) h12 = 12;
    return `${pad(h12)}:${pad(newMinutes)} ${isPM ? 'PM' : 'AM'}`;
  } else {
    return `${pad(newHours24)}:${pad(newMinutes)}`;
  }
}

export const NewAppointmentModal: React.FC<NewAppointmentModalProps> = ({
  isOpen,
  onClose,
  clients,
  services,
  defaultDate = '2026-10-13',
  onAddAppointment,
  onOpenNewClient,
}) => {
  if (!isOpen) return null;

  const [clientId, setClientId] = useState(clients[0]?.id || '');
  const [serviceId, setServiceId] = useState(services[0]?.id || '');
  const [date, setDate] = useState(defaultDate);
  const [startTime, setStartTime] = useState('09:00 AM');
  const [endTime, setEndTime] = useState('10:00 AM');
  const [room, setRoom] = useState('Consultório 1');
  const [notes, setNotes] = useState('');

  // Home Visit & Travel Fee States
  const [attendanceType, setAttendanceType] = useState<AttendanceType>('consultorio');
  const [customAddress, setCustomAddress] = useState('');
  const [distanceKm, setDistanceKm] = useState<number>(6);
  const [travelFee, setTravelFee] = useState<number>(25);
  const [autoCalculateTravelFee, setAutoCalculateTravelFee] = useState(true);
  const [paymentMethod, setPaymentMethod] = useState('PIX');

  const selectedClient = clients.find((c) => c.id === clientId) || clients[0];
  const selectedService = services.find((s) => s.id === serviceId) || services[0];

  // Whenever client changes or attendanceType switches to domicilio, pre-fill address
  useEffect(() => {
    if (selectedClient && selectedClient.address) {
      setCustomAddress(selectedClient.address);
    } else {
      setCustomAddress('');
    }
  }, [clientId, selectedClient]);

  // Recalculate travel fee when distance changes (Base R$ 15 + R$ 2.50 per km)
  useEffect(() => {
    if (autoCalculateTravelFee && attendanceType === 'domicilio') {
      const calculated = Math.round(15 + distanceKm * 2.5);
      setTravelFee(calculated);
    }
  }, [distanceKm, autoCalculateTravelFee, attendanceType]);

  // Automatically calculate End Time when Service or Start Time changes
  const handleServiceChange = (newServiceId: string) => {
    setServiceId(newServiceId);
    const targetService = services.find((s) => s.id === newServiceId);
    if (targetService && startTime) {
      const calculatedEnd = calculateEndTime(startTime, targetService.durationMinutes);
      setEndTime(calculatedEnd);
    }
  };

  const handleStartTimeChange = (newStartTime: string) => {
    setStartTime(newStartTime);
    if (selectedService && newStartTime) {
      const calculatedEnd = calculateEndTime(newStartTime, selectedService.durationMinutes);
      setEndTime(calculatedEnd);
    }
  };

  const servicePrice = selectedService ? selectedService.price : 0;
  const finalTravelFee = attendanceType === 'domicilio' ? travelFee : 0;
  const totalPrice = servicePrice + finalTravelFee;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedClient || !selectedService) return;

    const finalRoom =
      attendanceType === 'domicilio' ? 'Atendimento em Domicílio' : room;

    onAddAppointment({
      clientName: selectedClient.name,
      clientAvatar: selectedClient.avatar || '',
      clientPhone: selectedClient.phone,
      serviceName: selectedService.name,
      category: selectedService.category,
      date,
      startTime,
      endTime,
      room: finalRoom,
      status: 'Confirmado',
      price: totalPrice,
      notes,
      attendanceType,
      address: attendanceType === 'domicilio' ? customAddress : undefined,
      travelFee: attendanceType === 'domicilio' ? finalTravelFee : undefined,
      distanceKm: attendanceType === 'domicilio' ? distanceKm : undefined,
      paymentMethod,
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="fixed inset-0 bg-[#0b1c30]/40 backdrop-blur-xs" onClick={onClose} />

      <div className="relative w-full max-w-lg bg-[#ebf0f7] rounded-3xl p-6 sm:p-7 shadow-2xl z-10 space-y-4 max-h-[92vh] overflow-y-auto animate-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="flex items-center justify-between pb-1 border-b border-slate-200/60">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-2xl neo-inset flex items-center justify-center text-[#4f46e5]">
              <Calendar className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-extrabold text-[#0b1c30]">Novo Agendamento</h3>
              <p className="text-xs text-[#565e74]">Preencha os detalhes e horário da sessão</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-9 h-9 rounded-xl neo-btn flex items-center justify-center text-[#565e74] hover:text-[#0b1c30] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Attendance Type Selector (Consultório vs Domicílio) */}
          <div>
            <label className="block text-xs font-bold text-[#0b1c30] uppercase tracking-wider mb-1.5">
              Tipo de Atendimento
            </label>
            <div className="grid grid-cols-2 gap-2 p-1 rounded-2xl neo-inset">
              <button
                type="button"
                id="btn-type-consultorio"
                onClick={() => setAttendanceType('consultorio')}
                className={`py-2 px-3 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2 cursor-pointer ${
                  attendanceType === 'consultorio'
                    ? 'bg-[#4f46e5] text-white shadow-sm font-extrabold'
                    : 'text-[#565e74] hover:text-[#0b1c30]'
                }`}
              >
                <Building2 className="w-4 h-4" />
                <span>No Consultório</span>
              </button>

              <button
                type="button"
                id="btn-type-domicilio"
                onClick={() => {
                  setAttendanceType('domicilio');
                  if (selectedClient?.address) {
                    setCustomAddress(selectedClient.address);
                  }
                }}
                className={`py-2 px-3 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2 cursor-pointer ${
                  attendanceType === 'domicilio'
                    ? 'bg-[#4f46e5] text-white shadow-sm font-extrabold'
                    : 'text-[#565e74] hover:text-[#0b1c30]'
                }`}
              >
                <Car className="w-4 h-4" />
                <span>Em Domicílio</span>
              </button>
            </div>
          </div>

          {/* Client Selection with Fixed Clean Phone Mask */}
          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="text-xs font-bold text-[#0b1c30] uppercase tracking-wider">
                Cliente
              </label>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenNewClient();
                }}
                className="text-[11px] font-bold text-[#4f46e5] hover:underline inline-flex items-center gap-1 cursor-pointer"
              >
                <Plus className="w-3 h-3" />
                Cadastrar Novo
              </button>
            </div>
            <select
              value={clientId}
              onChange={(e) => setClientId(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl neo-input text-xs font-semibold text-[#0b1c30] cursor-pointer"
            >
              {clients.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name} - {formatCleanPhone(c.phone)}
                </option>
              ))}
            </select>
          </div>

          {/* Conditional Attendance Fields */}
          {attendanceType === 'consultorio' ? (
            /* Room / Location (if Consultório) */
            <div className="animate-in fade-in-50 duration-150">
              <label className="block text-xs font-bold text-[#0b1c30] uppercase tracking-wider mb-1">
                Sala no Consultório
              </label>
              <select
                value={room}
                onChange={(e) => setRoom(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl neo-input text-xs font-semibold text-[#0b1c30] cursor-pointer"
              >
                <option value="Consultório 1">Consultório 1</option>
                <option value="Consultório 2">Consultório 2</option>
                <option value="Sala de Exames">Sala de Exames</option>
                <option value="Espaço Terapêutico">Espaço Terapêutico</option>
              </select>
            </div>
          ) : (
            /* Home Visit Specific Fields: Address, Maps Link & Travel Fee */
            <div className="p-4 rounded-2xl neo-inset space-y-3.5 animate-in fade-in-50 duration-200">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-[#4f46e5] flex items-center gap-1.5 uppercase tracking-wider">
                  <MapPin className="w-3.5 h-3.5" />
                  Local do Atendimento em Domicílio
                </span>
                {customAddress && (
                  <a
                    href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(customAddress)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-[11px] font-bold text-[#4f46e5] hover:underline inline-flex items-center gap-1 cursor-pointer"
                  >
                    <ExternalLink className="w-3 h-3" />
                    <span>Ver no Maps</span>
                  </a>
                )}
              </div>

              {/* Editable Address Input */}
              <div>
                <label className="block text-[11px] font-semibold text-[#565e74] mb-1">
                  Endereço Completo do Atendimento
                </label>
                <input
                  type="text"
                  value={customAddress}
                  onChange={(e) => setCustomAddress(e.target.value)}
                  placeholder="Ex: Av. Paulista, 1200 - Apto 82, Bela Vista - São Paulo, SP"
                  required={attendanceType === 'domicilio'}
                  className="w-full px-3.5 py-2.5 rounded-xl neo-raised text-xs text-[#0b1c30] font-medium placeholder:text-[#8b95a5]"
                />
                <p className="text-[10px] text-[#8b95a5] mt-1">
                  * Editável para este atendimento específico sem alterar o cadastro principal.
                </p>
              </div>

              {/* Travel Fee & Distance Calculation */}
              <div className="pt-2 border-t border-slate-200/80 space-y-2.5">
                <div className="flex items-center justify-between">
                  <label className="text-[11px] font-bold text-[#0b1c30] flex items-center gap-1.5">
                    <Car className="w-3.5 h-3.5 text-[#4f46e5]" />
                    Taxa de Deslocamento / Transporte
                  </label>
                  <button
                    type="button"
                    onClick={() => setAutoCalculateTravelFee(!autoCalculateTravelFee)}
                    className="text-[10px] font-bold text-[#4f46e5] hover:underline cursor-pointer"
                  >
                    {autoCalculateTravelFee ? 'Editar valor manual' : 'Cálculo por distância'}
                  </button>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <span className="text-[10px] font-semibold text-[#64748b] block mb-1">
                      Distância Estimada
                    </span>
                    <div className="flex items-center gap-1.5">
                      <input
                        type="number"
                        min="0"
                        max="100"
                        step="0.5"
                        value={distanceKm}
                        onChange={(e) => setDistanceKm(parseFloat(e.target.value) || 0)}
                        className="w-full px-3 py-1.5 rounded-xl neo-raised text-xs font-bold text-[#0b1c30]"
                      />
                      <span className="text-xs font-bold text-[#565e74]">km</span>
                    </div>
                  </div>

                  <div>
                    <span className="text-[10px] font-semibold text-[#64748b] block mb-1">
                      Valor da Taxa (R$)
                    </span>
                    <input
                      type="number"
                      min="0"
                      step="1"
                      disabled={autoCalculateTravelFee}
                      value={travelFee}
                      onChange={(e) => setTravelFee(parseFloat(e.target.value) || 0)}
                      className={`w-full px-3 py-1.5 rounded-xl text-xs font-bold ${
                        autoCalculateTravelFee
                          ? 'bg-slate-200/60 text-[#0b1c30] cursor-not-allowed'
                          : 'neo-raised text-[#0b1c30]'
                      }`}
                    />
                  </div>
                </div>

                {/* Subtotal Formula */}
                <div className="p-2.5 rounded-xl bg-white/70 border border-slate-200 text-xs flex items-center justify-between">
                  <span className="text-[#565e74]">
                    Serviço (R$ {servicePrice}) + Deslocamento (R$ {finalTravelFee})
                  </span>
                  <span className="font-extrabold text-[#4f46e5]">
                    Total: R$ {totalPrice.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                  </span>
                </div>
              </div>
            </div>
          )}

          {/* Service Selection */}
          <div>
            <label className="block text-xs font-bold text-[#0b1c30] uppercase tracking-wider mb-1">
              Serviço
            </label>
            <select
              value={serviceId}
              onChange={(e) => handleServiceChange(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl neo-input text-xs font-semibold text-[#0b1c30] cursor-pointer"
            >
              {services.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name} - R$ {s.price} ({s.durationMinutes} min)
                </option>
              ))}
            </select>
          </div>

          {/* Date and Times with Wide Date Input and Auto-calculated End Time */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="sm:col-span-1">
              <label className="block text-[11px] font-bold text-[#0b1c30] uppercase tracking-wider mb-1">
                Data
              </label>
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                required
                className="w-full min-w-[130px] px-3 py-2.5 rounded-xl neo-input text-xs font-semibold text-[#0b1c30]"
              />
            </div>
            <div>
              <label className="block text-[11px] font-bold text-[#0b1c30] uppercase tracking-wider mb-1">
                Horário Início
              </label>
              <input
                type="text"
                value={startTime}
                onChange={(e) => handleStartTimeChange(e.target.value)}
                placeholder="09:00 AM"
                required
                className="w-full px-3 py-2.5 rounded-xl neo-input text-xs font-semibold text-[#0b1c30]"
              />
            </div>
            <div>
              <label className="block text-[11px] font-bold text-[#0b1c30] uppercase tracking-wider mb-1">
                Término (Auto)
              </label>
              <input
                type="text"
                value={endTime}
                onChange={(e) => setEndTime(e.target.value)}
                placeholder="10:00 AM"
                required
                className="w-full px-3 py-2.5 rounded-xl neo-input text-xs font-semibold text-[#0b1c30]"
              />
            </div>
          </div>

          {/* Forma de Pagamento (Clean single dropdown without duplicate pills) */}
          <div>
            <label className="block text-xs font-bold text-[#0b1c30] uppercase tracking-wider mb-1">
              Forma de Pagamento
            </label>
            <select
              value={paymentMethod}
              onChange={(e) => setPaymentMethod(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl neo-input text-xs font-semibold text-[#0b1c30] cursor-pointer"
            >
              <option value="PIX">PIX (Chave Instantânea)</option>
              <option value="Cartão de Crédito">Cartão de Crédito</option>
              <option value="Cartão de Débito">Cartão de Débito</option>
              <option value="Dinheiro">Dinheiro em Espécie</option>
              <option value="Transferência">Transferência Bancária / TED</option>
              <option value="Boleto">Boleto Bancário</option>
            </select>
          </div>

          {/* Observações */}
          <div>
            <label className="block text-xs font-bold text-[#0b1c30] uppercase tracking-wider mb-1">
              Observações
            </label>
            <input
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Ex: levar maca portátil, foco lombar..."
              className="w-full px-3.5 py-2.5 rounded-xl neo-input text-xs text-[#0b1c30]"
            />
          </div>

          {/* Botão de Ação Principal (CTA) */}
          <div className="pt-3">
            <button
              id="btn-confirmar-agendamento-modal"
              type="submit"
              className="w-full py-3.5 sm:py-4 rounded-2xl bg-[#4f46e5] hover:bg-[#4338ca] text-white font-extrabold text-sm shadow-md active:scale-[0.99] transition-all cursor-pointer flex items-center justify-center gap-2"
            >
              <span>Confirmar Agendamento</span>
              <span className="opacity-90 font-medium text-xs">
                • R$ {totalPrice.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
              </span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

