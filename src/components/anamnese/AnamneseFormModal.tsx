import React, { useState } from 'react';
import {
  X,
  FileText,
  Save,
  Activity,
  AlertCircle,
  CheckCircle2,
  Sliders,
  ChevronRight,
  ShieldCheck,
  Stethoscope,
} from 'lucide-react';
import { Client, ClientAnamneseRecord, AnamneseTemplate } from '../../types';
import { INITIAL_ANAMNESE_TEMPLATES } from '../../data/initialData';

interface AnamneseFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  client: Client;
  onSaveAnamnese: (record: ClientAnamneseRecord) => void;
  professionalName?: string;
}

export const AnamneseFormModal: React.FC<AnamneseFormModalProps> = ({
  isOpen,
  onClose,
  client,
  onSaveAnamnese,
  professionalName = 'Isabela',
}) => {
  if (!isOpen) return null;

  const [selectedTemplateId, setSelectedTemplateId] = useState<string>(
    INITIAL_ANAMNESE_TEMPLATES[0]?.id || 'tpl-fisio'
  );

  const selectedTemplate =
    INITIAL_ANAMNESE_TEMPLATES.find((t) => t.id === selectedTemplateId) ||
    INITIAL_ANAMNESE_TEMPLATES[0];

  const [mainComplaint, setMainComplaint] = useState('');
  const [painLevel, setPainLevel] = useState<number>(0);
  const [medications, setMedications] = useState('');
  const [allergies, setAllergies] = useState('');
  const [observations, setObservations] = useState('');
  const [answers, setAnswers] = useState<Record<string, any>>({});
  const [signedByClient, setSignedByClient] = useState(true);

  const handleAnswerChange = (questionId: string, value: any) => {
    setAnswers((prev) => ({
      ...prev,
      [questionId]: value,
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const newRecord: ClientAnamneseRecord = {
      id: `anamnese-${Date.now()}`,
      templateId: selectedTemplate.id,
      templateTitle: selectedTemplate.title,
      category: selectedTemplate.category,
      date: new Date().toISOString().split('T')[0],
      professionalName,
      mainComplaint: mainComplaint || 'Avaliação geral e acompanhamento inicial',
      painLevel,
      medications: medications ? medications.split(',').map((s) => s.trim()) : [],
      allergies: allergies ? allergies.split(',').map((s) => s.trim()) : [],
      answers,
      observations,
      signedByClient,
      status: 'Finalizada',
    };

    onSaveAnamnese(newRecord);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-60 flex items-center justify-center p-4">
      <div className="fixed inset-0 bg-[#0b1c30]/50 backdrop-blur-xs" onClick={onClose} />

      <div className="relative w-full max-w-2xl bg-[#ebf0f7] rounded-3xl p-6 shadow-2xl z-10 space-y-5 max-h-[92vh] overflow-y-auto animate-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-200/80 pb-3">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-2xl neo-inset flex items-center justify-center text-[#4f46e5]">
              <Stethoscope className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-extrabold text-[#0b1c30]">
                Nova Ficha de Anamnese
              </h3>
              <p className="text-xs text-[#565e74]">
                Cliente: <strong className="text-[#0b1c30]">{client.name}</strong>
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-9 h-9 rounded-xl neo-btn flex items-center justify-center text-[#565e74] hover:text-[#0b1c30] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Template Selection */}
          <div className="space-y-2">
            <label className="block text-xs font-bold text-[#0b1c30] uppercase tracking-wider">
              1. Selecione o Modelo / Especialidade
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              {INITIAL_ANAMNESE_TEMPLATES.map((tpl) => {
                const isSelected = selectedTemplateId === tpl.id;
                return (
                  <button
                    key={tpl.id}
                    type="button"
                    onClick={() => setSelectedTemplateId(tpl.id)}
                    className={`p-3 rounded-2xl text-left transition-all cursor-pointer ${
                      isSelected
                        ? 'bg-[#4f46e5] text-white shadow-md'
                        : 'neo-raised text-[#0b1c30] hover:text-[#4f46e5]'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold truncate">{tpl.title}</span>
                      {isSelected && <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />}
                    </div>
                    <span
                      className={`text-[10px] block mt-1 ${
                        isSelected ? 'text-white/80' : 'text-[#64748b]'
                      }`}
                    >
                      {tpl.category}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Main Complaint */}
          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-[#0b1c30] uppercase tracking-wider">
              2. Queixa Principal / Motivo da Consulta *
            </label>
            <input
              type="text"
              required
              value={mainComplaint}
              onChange={(e) => setMainComplaint(e.target.value)}
              placeholder="Ex: Dor lombar intensa após exercício, rigidez matinal..."
              className="w-full px-3.5 py-2.5 rounded-xl neo-input text-xs font-medium text-[#0b1c30]"
            />
          </div>

          {/* EVA Pain Scale Slider (0 to 10) */}
          <div className="p-4 rounded-2xl neo-inset space-y-3">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold text-[#0b1c30] uppercase tracking-wider flex items-center gap-1.5">
                <Activity className="w-4 h-4 text-[#4f46e5]" />
                Escala Visual Analógica de Dor (EVA: 0 a 10)
              </label>
              <span
                className={`text-xs font-extrabold px-2.5 py-0.5 rounded-full ${
                  painLevel === 0
                    ? 'bg-emerald-100 text-emerald-800'
                    : painLevel <= 3
                    ? 'bg-emerald-200 text-emerald-900'
                    : painLevel <= 6
                    ? 'bg-amber-100 text-amber-900'
                    : 'bg-rose-100 text-rose-900'
                }`}
              >
                Nível: {painLevel}/10{' '}
                {painLevel === 0
                  ? '(Sem Dor)'
                  : painLevel <= 3
                  ? '(Leve)'
                  : painLevel <= 6
                  ? '(Moderada)'
                  : '(Intensa)'}
              </span>
            </div>

            <input
              type="range"
              min="0"
              max="10"
              step="1"
              value={painLevel}
              onChange={(e) => setPainLevel(parseInt(e.target.value, 10))}
              className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-[#4f46e5]"
            />

            <div className="flex justify-between text-[10px] font-bold text-[#64748b] px-1">
              <span>0 (Sem dor)</span>
              <span>3 (Leve)</span>
              <span>6 (Moderada)</span>
              <span>8 (Severa)</span>
              <span>10 (Insuportável)</span>
            </div>
          </div>

          {/* Dynamic Template Questions */}
          <div className="space-y-3">
            <label className="block text-xs font-bold text-[#0b1c30] uppercase tracking-wider">
              3. Perguntas Específicas do Questionário ({selectedTemplate.title})
            </label>

            <div className="space-y-3 p-4 rounded-2xl neo-raised">
              {selectedTemplate.questions.map((q) => (
                <div key={q.id} className="space-y-1.5">
                  <label className="block text-xs font-semibold text-[#0b1c30]">
                    {q.label} {q.required && <span className="text-rose-500">*</span>}
                  </label>

                  {q.type === 'textarea' && (
                    <textarea
                      rows={2}
                      value={answers[q.id] || ''}
                      onChange={(e) => handleAnswerChange(q.id, e.target.value)}
                      placeholder="Descreva detalhadamente..."
                      required={q.required}
                      className="w-full px-3.5 py-2 rounded-xl neo-input text-xs text-[#0b1c30]"
                    />
                  )}

                  {q.type === 'text' && (
                    <input
                      type="text"
                      value={answers[q.id] || ''}
                      onChange={(e) => handleAnswerChange(q.id, e.target.value)}
                      placeholder="Digite a resposta..."
                      required={q.required}
                      className="w-full px-3.5 py-2 rounded-xl neo-input text-xs text-[#0b1c30]"
                    />
                  )}

                  {q.type === 'select' && (
                    <select
                      value={answers[q.id] || ''}
                      onChange={(e) => handleAnswerChange(q.id, e.target.value)}
                      required={q.required}
                      className="w-full px-3.5 py-2 rounded-xl neo-input text-xs font-semibold text-[#0b1c30]"
                    >
                      <option value="">Selecione uma opção...</option>
                      {q.options?.map((opt) => (
                        <option key={opt} value={opt}>
                          {opt}
                        </option>
                      ))}
                    </select>
                  )}

                  {q.type === 'checkbox' && (
                    <label className="flex items-center gap-2 text-xs font-medium text-[#0b1c30] cursor-pointer">
                      <input
                        type="checkbox"
                        checked={Boolean(answers[q.id])}
                        onChange={(e) => handleAnswerChange(q.id, e.target.checked)}
                        className="w-4 h-4 rounded text-[#4f46e5] focus:ring-[#4f46e5]"
                      />
                      <span>Sim / Aplicável</span>
                    </label>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Medical History: Medications & Allergies */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] font-bold text-[#0b1c30] uppercase tracking-wider mb-1">
                Medicamentos em Uso (separar por vírgula)
              </label>
              <input
                type="text"
                value={medications}
                onChange={(e) => setMedications(e.target.value)}
                placeholder="Ex: Anti-inflamatório, Paracetamol..."
                className="w-full px-3 py-2 rounded-xl neo-input text-xs text-[#0b1c30]"
              />
            </div>
            <div>
              <label className="block text-[11px] font-bold text-[#0b1c30] uppercase tracking-wider mb-1">
                Alergias ou Restrições
              </label>
              <input
                type="text"
                value={allergies}
                onChange={(e) => setAllergies(e.target.value)}
                placeholder="Ex: Iodo, látex, óleos aromáticos..."
                className="w-full px-3 py-2 rounded-xl neo-input text-xs text-[#0b1c30]"
              />
            </div>
          </div>

          {/* General Observations & Clinical Conduct */}
          <div>
            <label className="block text-xs font-bold text-[#0b1c30] uppercase tracking-wider mb-1">
              Conduta Clínica / Observações Gerais
            </label>
            <textarea
              rows={2}
              value={observations}
              onChange={(e) => setObservations(e.target.value)}
              placeholder="Ex: Plano terapêutico em 5 sessões, exercícios domiciliares..."
              className="w-full px-3.5 py-2.5 rounded-xl neo-input text-xs text-[#0b1c30]"
            />
          </div>

          {/* Digital Signature Confirmation */}
          <div className="p-3 rounded-2xl neo-inset flex items-center justify-between">
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-[#4f46e5]" />
              <div>
                <span className="text-xs font-bold text-[#0b1c30] block leading-tight">
                  Consentimento & Assinatura do Cliente
                </span>
                <span className="text-[10px] text-[#64748b]">
                  Cliente declara a veracidade das informações fornecidas
                </span>
              </div>
            </div>
            <label className="relative inline-flex items-center cursor-pointer">
              <input
                type="checkbox"
                checked={signedByClient}
                onChange={(e) => setSignedByClient(e.target.checked)}
                className="sr-only peer"
              />
              <div className="w-10 h-6 bg-slate-300 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[#4f46e5]" />
            </label>
          </div>

          {/* Submit Button */}
          <div className="pt-2">
            <button
              type="submit"
              className="w-full py-3.5 rounded-2xl bg-[#4f46e5] hover:bg-[#4338ca] text-white font-bold text-sm shadow-md active:scale-[0.99] transition-all cursor-pointer flex items-center justify-center gap-2"
            >
              <Save className="w-4 h-4" />
              <span>Salvar Ficha no Prontuário</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
