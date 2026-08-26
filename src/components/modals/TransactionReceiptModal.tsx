import React, { useState } from 'react';
import {
  X,
  ArrowUpRight,
  ArrowDownLeft,
  Calendar,
  Clock,
  CreditCard,
  User,
  Tag,
  Share2,
  Copy,
  Check,
  Building,
  ShieldCheck,
  FileText,
  MapPin,
  Car,
} from 'lucide-react';
import { FinancialTransaction } from '../../types';
import { formatBRDate, formatTimelineDate } from '../../utils/clientUtils';

interface TransactionReceiptModalProps {
  isOpen: boolean;
  onClose: () => void;
  transaction: FinancialTransaction | null;
}

export const TransactionReceiptModal: React.FC<TransactionReceiptModalProps> = ({
  isOpen,
  onClose,
  transaction,
}) => {
  const [copied, setCopied] = useState(false);

  if (!isOpen || !transaction) return null;

  const isIncome = transaction.type === 'INCOME';
  const protocol =
    transaction.documentId ||
    `TX-${transaction.date.replace(/-/g, '')}-${transaction.id.replace(/\D/g, '').slice(-4) || '9241'}`;

  const handleCopyProtocol = () => {
    navigator.clipboard?.writeText?.(protocol);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="fixed inset-0 bg-[#0b1c30]/40 backdrop-blur-xs" onClick={onClose} />

      <div className="relative w-full max-w-sm bg-[#ebf0f7] rounded-3xl p-6 shadow-2xl z-10 space-y-4 animate-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-[#4f46e5]" />
            <span className="text-[11px] font-bold text-[#565e74] uppercase tracking-wider">
              Comprovante de Lançamento
            </span>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-xl neo-btn flex items-center justify-center text-[#565e74] hover:text-[#0b1c30] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Transaction Main Value Card */}
        <div className="p-5 rounded-2xl neo-inset text-center space-y-2">
          <div className="inline-flex items-center justify-center w-12 h-12 rounded-2xl shadow-sm mx-auto">
            {isIncome ? (
              <div className="w-12 h-12 rounded-2xl bg-emerald-100 text-emerald-700 flex items-center justify-center">
                <ArrowDownLeft className="w-6 h-6 stroke-[2.5]" />
              </div>
            ) : (
              <div className="w-12 h-12 rounded-2xl bg-rose-100 text-rose-700 flex items-center justify-center">
                <ArrowUpRight className="w-6 h-6 stroke-[2.5]" />
              </div>
            )}
          </div>

          <div>
            <span
              className={`text-[11px] font-bold uppercase tracking-wider block ${
                isIncome ? 'text-emerald-700' : 'text-rose-700'
              }`}
            >
              {isIncome ? 'Entrada / Receita Financeira' : 'Saída / Despesa Operacional'}
            </span>
            <h3
              className={`text-2xl font-extrabold tracking-tight mt-1 ${
                isIncome ? 'text-emerald-700' : 'text-rose-700'
              }`}
            >
              {isIncome ? '+' : '-'} R${' '}
              {transaction.amount.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
            </h3>
          </div>

          <div className="pt-1">
            <span
              className={`inline-flex items-center gap-1 text-[10px] font-bold px-2.5 py-0.5 rounded-full ${
                transaction.status === 'liquidado'
                  ? 'bg-emerald-100 text-emerald-800'
                  : transaction.status === 'previsto'
                  ? 'bg-indigo-100 text-indigo-800'
                  : transaction.status === 'pendente'
                  ? 'bg-amber-100 text-amber-800'
                  : 'bg-rose-100 text-rose-800'
              }`}
            >
              {transaction.status === 'liquidado' && '✓ Lançamento Liquidado'}
              {transaction.status === 'previsto' && '⏳ Agendamento Futuro / Previsto'}
              {transaction.status === 'pendente' && '⚠️ Aguardando Confirmação'}
              {transaction.status === 'cancelado' && '✕ Cancelado'}
            </span>
          </div>
        </div>

        {/* Detailed Fields */}
        <div className="space-y-2 text-xs">
          <div className="flex items-start justify-between py-1.5 border-b border-slate-200/80">
            <span className="text-[#565e74]">Descrição / Título</span>
            <span className="font-bold text-[#0b1c30] text-right max-w-[200px]">
              {transaction.title}
            </span>
          </div>

          {transaction.clientName && (
            <div className="flex items-center justify-between py-1.5 border-b border-slate-200/80">
              <span className="text-[#565e74]">Cliente / Paciente</span>
              <span className="font-bold text-[#0b1c30]">{transaction.clientName}</span>
            </div>
          )}

          <div className="flex items-center justify-between py-1.5 border-b border-slate-200/80">
            <span className="text-[#565e74]">Categoria</span>
            <span className="font-semibold text-[#4f46e5] bg-[#4f46e5]/10 px-2 py-0.5 rounded-md text-[11px]">
              {transaction.category}
            </span>
          </div>

          <div className="flex items-center justify-between py-1.5 border-b border-slate-200/80">
            <span className="text-[#565e74]">Data do Lançamento</span>
            <span className="font-medium text-[#0b1c30]">
              {formatBRDate(transaction.date)} ({formatTimelineDate(transaction.date)})
            </span>
          </div>

          {transaction.time && (
            <div className="flex items-center justify-between py-1.5 border-b border-slate-200/80">
              <span className="text-[#565e74]">Horário</span>
              <span className="font-medium text-[#0b1c30]">{transaction.time}</span>
            </div>
          )}

          <div className="flex items-center justify-between py-1.5 border-b border-slate-200/80">
            <span className="text-[#565e74]">Forma de Pagamento</span>
            <span className="font-bold text-[#0b1c30]">{transaction.paymentMethod}</span>
          </div>

          {transaction.address && (
            <div className="flex items-start justify-between py-1.5 border-b border-slate-200/80">
              <span className="text-[#565e74] flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5 text-[#4f46e5]" />
                Local em Domicílio
              </span>
              <span className="font-medium text-[#0b1c30] text-right text-[11px] max-w-[180px] truncate">
                {transaction.address}
              </span>
            </div>
          )}

          {transaction.travelFee !== undefined && transaction.travelFee > 0 && (
            <div className="flex items-center justify-between py-1.5 border-b border-slate-200/80">
              <span className="text-[#565e74] flex items-center gap-1">
                <Car className="w-3.5 h-3.5 text-[#4f46e5]" />
                Taxa de Deslocamento
              </span>
              <span className="font-bold text-emerald-700">
                + R$ {transaction.travelFee.toFixed(2)}
              </span>
            </div>
          )}

          <div className="flex items-center justify-between py-1.5">
            <span className="text-[#565e74]">Protocolo / ID</span>
            <div className="flex items-center gap-1.5">
              <span className="font-mono text-[10px] text-[#64748b]">{protocol}</span>
              <button
                onClick={handleCopyProtocol}
                className="p-1 rounded-md hover:bg-slate-200 text-[#565e74] cursor-pointer"
                title="Copiar código"
              >
                {copied ? <Check className="w-3 h-3 text-emerald-600" /> : <Copy className="w-3 h-3" />}
              </button>
            </div>
          </div>
        </div>

        {/* Action Button */}
        <div className="pt-2">
          <button
            onClick={onClose}
            className="w-full py-2.5 rounded-2xl neo-btn text-xs font-bold text-[#4f46e5] hover:text-[#4338ca] cursor-pointer"
          >
            Fechar Comprovante
          </button>
        </div>
      </div>
    </div>
  );
};
