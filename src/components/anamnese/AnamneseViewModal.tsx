import React from 'react';
import {
  X,
  Printer,
  FileText,
  Activity,
  Calendar,
  User,
  ShieldCheck,
  Stethoscope,
  AlertCircle,
  Pill,
} from 'lucide-react';
import { Client, ClientAnamneseRecord } from '../../types';
import { formatBRDate } from '../../utils/clientUtils';

interface AnamneseViewModalProps {
  isOpen: boolean;
  onClose: () => void;
  client: Client;
  record: ClientAnamneseRecord | null;
}

export const AnamneseViewModal: React.FC<AnamneseViewModalProps> = ({
  isOpen,
  onClose,
  client,
  record,
}) => {
  if (!isOpen || !record) return null;

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-60 flex items-center justify-center p-4">
      <div className="fixed inset-0 bg-[#0b1c30]/50 backdrop-blur-xs" onClick={onClose} />

      <div className="relative w-full max-w-2xl bg-[#ebf0f7] rounded-3xl p-6 shadow-2xl z-10 space-y-4 max-h-[92vh] overflow-y-auto animate-in zoom-in-95 duration-200 print:bg-white print:p-0 print:shadow-none">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-200/80 pb-3 print:hidden">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-2xl neo-inset flex items-center justify-center text-[#4f46e5]">
              <FileText className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-extrabold text-[#0b1c30]">
                {record.templateTitle}
              </h3>
              <p className="text-xs text-[#565e74]">
                Prontuário de <strong className="text-[#0b1c30]">{client.name}</strong> • Realizado em {formatBRDate(record.date)}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={handlePrint}
              className="p-2 rounded-xl neo-btn text-xs font-bold text-[#0b1c30] hover:text-[#4f46e5] flex items-center gap-1.5 cursor-pointer"
              title="Imprimir / Salvar em PDF"
            >
              <Printer className="w-4 h-4" />
              <span className="hidden sm:inline">Imprimir / PDF</span>
            </button>
            <button
              onClick={onClose}
              className="w-9 h-9 rounded-xl neo-btn flex items-center justify-center text-[#565e74] hover:text-[#0b1c30] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Printable Sheet */}
        <div className="p-5 rounded-2xl neo-raised bg-white space-y-4 text-xs text-[#0b1c30] shadow-sm border border-slate-200/60">
          {/* Top Sheet Header */}
          <div className="flex items-start justify-between border-b border-slate-200 pb-3">
            <div>
              <span className="text-[10px] font-bold text-[#4f46e5] uppercase tracking-wider block">
                Ficha Clínica de Anamnese
              </span>
              <h2 className="text-base font-extrabold text-[#0b1c30]">
                {record.templateTitle}
              </h2>
              <p className="text-xs text-[#64748b] mt-0.5">
                Especialidade: {record.category} • Profissional Responsável: {record.professionalName}
              </p>
            </div>
            <div className="text-right">
              <span className="text-xs font-bold text-[#0b1c30] block">
                Data: {formatBRDate(record.date)}
              </span>
              <span className="text-[10px] font-semibold text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded-full inline-block mt-1">
                {record.status}
              </span>
            </div>
          </div>

          {/* Client Bio Info */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 p-3 rounded-xl bg-slate-50 border border-slate-100 text-[11px]">
            <div>
              <span className="text-[10px] font-bold text-[#64748b] block uppercase">Paciente</span>
              <span className="font-bold text-[#0b1c30] truncate block">{client.name}</span>
            </div>
            <div>
              <span className="text-[10px] font-bold text-[#64748b] block uppercase">Telefone</span>
              <span className="font-semibold text-[#0b1c30]">{client.phone}</span>
            </div>
            <div>
              <span className="text-[10px] font-bold text-[#64748b] block uppercase">Nascimento</span>
              <span className="font-semibold text-[#0b1c30]">
                {client.birthDate ? formatBRDate(client.birthDate) : 'Não informado'}
              </span>
            </div>
            <div>
              <span className="text-[10px] font-bold text-[#64748b] block uppercase">Endereço</span>
              <span className="font-semibold text-[#0b1c30] truncate block">
                {client.address || 'Consultório'}
              </span>
            </div>
          </div>

          {/* Main Complaint & Pain Scale */}
          <div className="space-y-2">
            <h4 className="text-xs font-extrabold text-[#0b1c30] uppercase tracking-wider flex items-center gap-1.5">
              <Stethoscope className="w-3.5 h-3.5 text-[#4f46e5]" />
              Queixa Principal
            </h4>
            <div className="p-3 rounded-xl bg-slate-50 border border-slate-100 text-xs leading-relaxed">
              {record.mainComplaint}
            </div>

            {/* Pain Scale Bar */}
            {record.painLevel !== undefined && (
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-100 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Activity className="w-4 h-4 text-[#4f46e5]" />
                  <span className="font-bold text-xs">Escala Visual Analógica (EVA):</span>
                </div>
                <span
                  className={`text-xs font-extrabold px-3 py-1 rounded-full ${
                    record.painLevel === 0
                      ? 'bg-emerald-100 text-emerald-800'
                      : record.painLevel <= 3
                      ? 'bg-emerald-200 text-emerald-900'
                      : record.painLevel <= 6
                      ? 'bg-amber-100 text-amber-900'
                      : 'bg-rose-100 text-rose-900'
                  }`}
                >
                  Nível {record.painLevel}/10
                </span>
              </div>
            )}
          </div>

          {/* Answers to Questions */}
          {record.answers && Object.keys(record.answers).length > 0 && (
            <div className="space-y-2">
              <h4 className="text-xs font-extrabold text-[#0b1c30] uppercase tracking-wider">
                Questionário & Respostas Clínicas
              </h4>
              <div className="divide-y divide-slate-100 border border-slate-200/80 rounded-xl overflow-hidden">
                {Object.entries(record.answers).map(([key, val]) => (
                  <div key={key} className="p-2.5 bg-slate-50/50 flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                    <span className="font-semibold text-xs text-[#0b1c30] capitalize">
                      {key.replace(/-/g, ' ')}:
                    </span>
                    <span className="text-xs text-[#4f46e5] font-bold">
                      {typeof val === 'boolean' ? (val ? 'Sim / Aplicável' : 'Não') : String(val)}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Medications and Allergies */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="p-3 rounded-xl bg-slate-50 border border-slate-100 space-y-1">
              <span className="text-[10px] font-bold text-[#64748b] uppercase flex items-center gap-1">
                <Pill className="w-3 h-3 text-[#4f46e5]" />
                Medicamentos em Uso
              </span>
              <p className="text-xs text-[#0b1c30] font-medium">
                {record.medications && record.medications.length > 0
                  ? record.medications.join(', ')
                  : 'Nenhum medicamento declarado.'}
              </p>
            </div>

            <div className="p-3 rounded-xl bg-slate-50 border border-slate-100 space-y-1">
              <span className="text-[10px] font-bold text-[#64748b] uppercase flex items-center gap-1">
                <AlertCircle className="w-3 h-3 text-rose-500" />
                Alergias & Restrições
              </span>
              <p className="text-xs text-[#0b1c30] font-medium">
                {record.allergies && record.allergies.length > 0
                  ? record.allergies.join(', ')
                  : 'Nenhuma alergia ou restrição relatada.'}
              </p>
            </div>
          </div>

          {/* Observations */}
          {record.observations && (
            <div className="space-y-1">
              <h4 className="text-xs font-extrabold text-[#0b1c30] uppercase tracking-wider">
                Conduta & Observações Terapêuticas
              </h4>
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-100 text-xs italic text-[#565e74] leading-relaxed">
                "{record.observations}"
              </div>
            </div>
          )}

          {/* Digital Signature Footer */}
          <div className="pt-4 border-t border-slate-200 flex items-center justify-between text-[11px] text-[#64748b]">
            <div className="flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-emerald-600" />
              <span className="font-semibold text-emerald-800">
                {record.signedByClient
                  ? 'Ficha assinada digitalmente pelo paciente.'
                  : 'Assinatura pendente.'}
              </span>
            </div>
            <span>
              Registrado por: <strong>{record.professionalName}</strong>
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
