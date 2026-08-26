import React, { useState } from 'react';
import {
  X,
  MessageSquare,
  Check,
  Calendar,
  Clock,
  MapPin,
  Sparkles,
  MessageCircle,
  Car,
  CreditCard,
  CheckCircle2,
  DollarSign,
  Building2,
  Navigation,
  CalendarPlus,
  Download,
  Trash2,
  ExternalLink,
  AlertTriangle,
} from 'lucide-react';
import { Appointment, AppointmentStatus } from '../../types';
import { getInitials } from '../../utils/clientUtils';
import { MapThumbnail } from '../MapThumbnail';
import {
  generateGoogleCalendarUrl,
  downloadICSFile,
  getGoogleMapsRouteUrl,
  getWazeRouteUrl,
} from '../../utils/calendarUtils';

interface ConfirmAppointmentModalProps {
  isOpen: boolean;
  onClose: () => void;
  appointment: Appointment | null;
  onUpdateStatus: (appointmentId: string, status: AppointmentStatus, paymentMethod?: string) => void;
  onDeleteAppointment?: (appointmentId: string) => void;
  professionalName?: string;
  clinicName?: string;
}

export const ConfirmAppointmentModal: React.FC<ConfirmAppointmentModalProps> = ({
  isOpen,
  onClose,
  appointment,
  onUpdateStatus,
  onDeleteAppointment,
  professionalName = 'Isabela',
  clinicName = 'Clínica Lado Saúde',
}) => {
  if (!isOpen || !appointment) return null;

  const [messageSent, setMessageSent] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [selectedPaymentMethod, setSelectedPaymentMethod] = useState<string>(
    appointment.paymentMethod || 'PIX'
  );

  const isHomeVisit =
    appointment.attendanceType === 'domicilio' ||
    appointment.room?.toLowerCase().includes('domicíl') ||
    Boolean(appointment.address);

  const basePrice = appointment.travelFee
    ? appointment.price - appointment.travelFee
    : appointment.price;
  const travelFee = appointment.travelFee || 0;
  const totalPrice = appointment.price;

  // Formatted WhatsApp confirmation message
  const locationText = isHomeVisit
    ? `em domicílio no endereço: ${appointment.address || 'Seu endereço cadastrado'}`
    : `no ${appointment.room} (${clinicName})`;

  const feeDetailsText =
    travelFee > 0
      ? ` (Valor: R$ ${basePrice.toFixed(2)} + Taxa de Deslocamento: R$ ${travelFee.toFixed(2)} = Total: R$ ${totalPrice.toFixed(2)})`
      : ` (Valor: R$ ${totalPrice.toFixed(2)})`;

  const whatsappMessage = `Olá ${appointment.clientName}! Passando para confirmar seu agendamento de *${appointment.serviceName}* no dia *${appointment.date}* às *${appointment.startTime}* com *${professionalName}* ${locationText}${feeDetailsText}. Forma de pagamento: *${selectedPaymentMethod}*. Podemos confirmar?`;

  const encodedMessage = encodeURIComponent(whatsappMessage);
  const rawPhone = appointment.clientPhone?.replace(/\D/g, '') || '';
  const whatsappUrl = `https://wa.me/55${rawPhone}?text=${encodedMessage}`;

  // Google Calendar Link generator
  const calendarEventData = {
    title: `Consulta: ${appointment.serviceName} - ${appointment.clientName}`,
    details: `Atendimento com ${professionalName}.\nProcedimento: ${appointment.serviceName} (${appointment.category})\nForma de Pagamento: ${selectedPaymentMethod}\nObservações: ${appointment.notes || 'Nenhuma'}`,
    location: isHomeVisit ? (appointment.address || 'Em Domicílio') : `${appointment.room} - ${clinicName}`,
    date: appointment.date,
    startTime: appointment.startTime,
    endTime: appointment.endTime,
  };

  const googleCalendarUrl = generateGoogleCalendarUrl(calendarEventData);

  const handleDownloadICS = () => {
    downloadICSFile(calendarEventData, `consulta-${appointment.clientName.toLowerCase().replace(/\s+/g, '-')}-${appointment.date}.ics`);
  };

  const handleConfirmInSystem = () => {
    onUpdateStatus(appointment.id, 'Confirmado', selectedPaymentMethod);
    setMessageSent(true);
    setTimeout(() => {
      onClose();
      setMessageSent(false);
    }, 1000);
  };

  const handleCompleteAndCheckout = () => {
    const nextStatus = appointment.status === 'Concluído' ? 'Confirmado' : 'Concluído';
    onUpdateStatus(appointment.id, nextStatus, selectedPaymentMethod);
    onClose();
  };

  const handleDelete = () => {
    if (onDeleteAppointment) {
      onDeleteAppointment(appointment.id);
      setShowDeleteConfirm(false);
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="fixed inset-0 bg-[#0b1c30]/40 backdrop-blur-xs" onClick={onClose} />

      <div className="relative w-full max-w-lg bg-[#ebf0f7] rounded-3xl p-6 shadow-2xl z-10 space-y-4 max-h-[90vh] overflow-y-auto animate-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl neo-inset flex items-center justify-center text-[#4f46e5]">
              <MessageSquare className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-[#0b1c30]">Confirmação & Gestão do Agendamento</h3>
              <p className="text-xs text-[#565e74]">Status, pagamento, Google Agenda e rotas</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-9 h-9 rounded-xl neo-btn flex items-center justify-center text-[#565e74] hover:text-[#0b1c30] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Appointment Card Preview */}
        <div className="p-4 rounded-2xl neo-inset space-y-3">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-11 h-11 rounded-2xl neo-raised flex items-center justify-center text-sm font-extrabold text-[#4f46e5] shrink-0">
                {getInitials(appointment.clientName)}
              </div>
              <div className="min-w-0">
                <h4 className="font-bold text-sm text-[#0b1c30] truncate">
                  {appointment.clientName}
                </h4>
                <p className="text-xs text-[#565e74]">
                  {appointment.clientPhone || '(11) 99876-1234'}
                </p>
              </div>
            </div>
            <span
              className={`px-3 py-1 rounded-xl text-xs font-bold shrink-0 ${
                appointment.status === 'Confirmado'
                  ? 'bg-[#4f46e5] text-white shadow-xs'
                  : appointment.status === 'Concluído'
                  ? 'bg-emerald-600 text-white shadow-xs'
                  : 'neo-raised text-[#64748b]'
              }`}
            >
              {appointment.status}
            </span>
          </div>

          <div className="grid grid-cols-2 gap-2 text-xs text-[#0b1c30] pt-1">
            <div className="flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5 text-[#4f46e5]" />
              <span className="font-medium">{appointment.date}</span>
            </div>
            <div className="flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-[#4f46e5]" />
              <span className="font-medium">
                {appointment.startTime} - {appointment.endTime}
              </span>
            </div>
            <div className="flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-[#4f46e5]" />
              <span className="font-medium truncate">{appointment.serviceName}</span>
            </div>
            <div className="flex items-center gap-1.5">
              {isHomeVisit ? (
                <>
                  <Car className="w-3.5 h-3.5 text-[#4f46e5]" />
                  <span className="font-bold text-[#4f46e5] truncate">Em Domicílio</span>
                </>
              ) : (
                <>
                  <Building2 className="w-3.5 h-3.5 text-[#4f46e5]" />
                  <span className="font-medium truncate">{appointment.room}</span>
                </>
              )}
            </div>
          </div>
        </div>

        {/* Google Calendar & Calendar Integration Bar */}
        <div className="p-3 rounded-2xl neo-raised flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 bg-gradient-to-r from-indigo-50/50 to-transparent">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl neo-inset flex items-center justify-center text-[#4f46e5] shrink-0">
              <CalendarPlus className="w-4 h-4" />
            </div>
            <div>
              <span className="text-xs font-bold text-[#0b1c30] block leading-tight">
                Sincronizar com Agenda
              </span>
              <span className="text-[10px] text-[#64748b]">
                Google Calendar, Apple ou Outlook
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <a
              href={googleCalendarUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex-1 sm:flex-none px-3 py-1.5 rounded-xl bg-[#4f46e5] hover:bg-[#4338ca] text-white text-xs font-bold shadow-xs flex items-center justify-center gap-1.5 cursor-pointer transition-all"
              title="Abrir no Google Agenda"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              <span>Google Agenda</span>
            </a>

            <button
              type="button"
              onClick={handleDownloadICS}
              className="px-2.5 py-1.5 rounded-xl neo-btn text-xs font-bold text-[#565e74] hover:text-[#0b1c30] flex items-center justify-center gap-1 cursor-pointer transition-all"
              title="Baixar arquivo .ics"
            >
              <Download className="w-3.5 h-3.5" />
              <span>.ICS</span>
            </button>
          </div>
        </div>

        {/* Home Visit Map Section & Navigation Routes */}
        {isHomeVisit && appointment.address && (
          <div className="space-y-2">
            <MapThumbnail
              address={appointment.address}
              clientName={appointment.clientName}
              distanceKm={appointment.distanceKm}
              travelFee={appointment.travelFee}
            />
            <div className="flex items-center gap-2 pt-1">
              <a
                href={getGoogleMapsRouteUrl(appointment.address)}
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 py-1.5 px-3 rounded-xl neo-btn text-xs font-bold text-[#0b1c30] hover:text-[#4f46e5] flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <MapPin className="w-3.5 h-3.5 text-[#4f46e5]" />
                <span>Abrir Google Maps</span>
              </a>
              <a
                href={getWazeRouteUrl(appointment.address)}
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 py-1.5 px-3 rounded-xl neo-btn text-xs font-bold text-[#0b1c30] hover:text-[#4f46e5] flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Navigation className="w-3.5 h-3.5 text-[#4f46e5]" />
                <span>Navegar via Waze</span>
              </a>
            </div>
          </div>
        )}

        {/* Forma de Pagamento & Valores (Dropdown + Quick Pills) */}
        <div className="p-4 rounded-2xl neo-inset space-y-3">
          <div className="flex items-center justify-between">
            <label className="text-xs font-bold text-[#0b1c30] uppercase tracking-wider flex items-center gap-1.5">
              <CreditCard className="w-3.5 h-3.5 text-[#4f46e5]" />
              Forma de Pagamento
            </label>
            <span className="text-[11px] font-extrabold text-[#4f46e5]">
              Total: R$ {totalPrice.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
            </span>
          </div>

          {/* Clean Dropdown */}
          <select
            value={selectedPaymentMethod}
            onChange={(e) => setSelectedPaymentMethod(e.target.value)}
            className="w-full px-3 py-2 rounded-xl neo-raised text-xs font-bold text-[#0b1c30] cursor-pointer"
          >
            <option value="PIX">PIX (Chave Instantânea)</option>
            <option value="Cartão de Crédito">Cartão de Crédito</option>
            <option value="Cartão de Débito">Cartão de Débito</option>
            <option value="Dinheiro">Dinheiro em Espécie</option>
            <option value="Transferência">Transferência Bancária / TED</option>
            <option value="Boleto">Boleto</option>
          </select>

          {/* Quick Payment Method Pills */}
          <div className="grid grid-cols-3 sm:grid-cols-5 gap-1.5">
            {['PIX', 'Crédito', 'Débito', 'Dinheiro', 'Transferência'].map((m) => {
              const fullMethodName =
                m === 'Crédito'
                  ? 'Cartão de Crédito'
                  : m === 'Débito'
                  ? 'Cartão de Débito'
                  : m;
              const isSelected =
                selectedPaymentMethod === fullMethodName ||
                selectedPaymentMethod === m;

              return (
                <button
                  key={m}
                  type="button"
                  onClick={() => setSelectedPaymentMethod(fullMethodName)}
                  className={`py-1.5 px-2 rounded-xl text-[11px] font-bold transition-all cursor-pointer text-center truncate ${
                    isSelected
                      ? 'bg-[#4f46e5] text-white shadow-xs font-extrabold'
                      : 'neo-btn text-[#565e74] hover:text-[#0b1c30]'
                  }`}
                >
                  {m}
                </button>
              );
            })}
          </div>

          {/* Value Breakdown if Travel Fee exists */}
          {travelFee > 0 && (
            <div className="pt-2 border-t border-slate-200/80 text-[11px] text-[#565e74] flex items-center justify-between">
              <span>
                Serviço: R$ {basePrice.toFixed(2)} + Taxa de Deslocamento: R$ {travelFee.toFixed(2)}
              </span>
              <span className="font-bold text-[#0b1c30]">
                R$ {totalPrice.toFixed(2)}
              </span>
            </div>
          )}
        </div>

        {/* WhatsApp Message Preview */}
        <div className="space-y-1.5">
          <label className="block text-xs font-bold text-[#0b1c30] uppercase tracking-wider">
            Mensagem Automática de Confirmação
          </label>
          <div className="p-3 rounded-2xl bg-white/70 border border-slate-200/80 text-xs text-[#0b1c30] leading-relaxed shadow-inner">
            {whatsappMessage}
          </div>
        </div>

        {/* Action Buttons */}
        <div className="space-y-2.5 pt-1">
          {/* Send on WhatsApp Link */}
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => {
              onUpdateStatus(appointment.id, 'Confirmado', selectedPaymentMethod);
            }}
            className="w-full py-3 rounded-2xl bg-[#10b981] hover:bg-[#059669] text-white font-bold text-xs flex items-center justify-center gap-2 shadow-md transition-all cursor-pointer"
          >
            <MessageCircle className="w-4 h-4 fill-white" />
            <span>Enviar Confirmação no WhatsApp</span>
          </a>

          <div className="grid grid-cols-2 gap-2">
            <button
              onClick={handleConfirmInSystem}
              className="py-2.5 px-3 rounded-2xl neo-btn text-xs font-bold text-[#4f46e5] hover:text-[#4338ca] flex items-center justify-center gap-1.5 cursor-pointer"
            >
              {messageSent ? (
                <>
                  <CheckCircle2 className="w-4 h-4 text-[#10b981]" />
                  <span className="text-[#10b981]">Confirmado!</span>
                </>
              ) : (
                <>
                  <Check className="w-4 h-4" />
                  <span>Marcar Confirmado</span>
                </>
              )}
            </button>

            <button
              onClick={handleCompleteAndCheckout}
              className={`py-2.5 px-3 rounded-2xl text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer transition-all ${
                appointment.status === 'Concluído'
                  ? 'neo-inset text-[#64748b] hover:text-[#0b1c30]'
                  : 'bg-[#4f46e5] hover:bg-[#4338ca] text-white shadow-sm'
              }`}
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>
                {appointment.status === 'Concluído'
                  ? 'Reabrir Atendimento'
                  : 'Dar Baixa / Concluir'}
              </span>
            </button>
          </div>

          {/* Discrete Delete Appointment Button */}
          {onDeleteAppointment && (
            <div className="pt-2 border-t border-slate-200/70">
              {showDeleteConfirm ? (
                <div className="p-3 rounded-2xl bg-rose-50 border border-rose-200 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-xs font-semibold text-rose-800">
                    <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0" />
                    <span>Confirmar exclusão deste agendamento?</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setShowDeleteConfirm(false)}
                      className="px-2.5 py-1 rounded-xl neo-btn text-[11px] font-bold text-[#565e74]"
                    >
                      Cancelar
                    </button>
                    <button
                      type="button"
                      onClick={handleDelete}
                      className="px-3 py-1 rounded-xl bg-rose-600 text-white text-[11px] font-bold hover:bg-rose-700 shadow-xs cursor-pointer"
                    >
                      Excluir
                    </button>
                  </div>
                </div>
              ) : (
                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={() => setShowDeleteConfirm(true)}
                    className="text-[11px] font-medium text-slate-400 hover:text-rose-600 flex items-center gap-1 py-1 px-2 rounded-lg hover:bg-rose-50/50 transition-colors cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Excluir agendamento</span>
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
