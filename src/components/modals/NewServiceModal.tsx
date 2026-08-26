import React, { useState } from 'react';
import { X, Sparkles, Clock, DollarSign, Tag } from 'lucide-react';
import { ServiceItem } from '../../types';

interface NewServiceModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAddService: (service: Omit<ServiceItem, 'id'>) => void;
}

export const NewServiceModal: React.FC<NewServiceModalProps> = ({
  isOpen,
  onClose,
  onAddService,
}) => {
  if (!isOpen) return null;

  const [name, setName] = useState('');
  const [durationMinutes, setDurationMinutes] = useState('60');
  const [price, setPrice] = useState('');
  const [category, setCategory] = useState('Fisioterapia');
  const [description, setDescription] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const numPrice = parseFloat(price);
    const numDuration = parseInt(durationMinutes, 10);
    if (!name.trim() || isNaN(numPrice) || isNaN(numDuration)) return;

    onAddService({
      name: name.trim(),
      durationMinutes: numDuration,
      price: numPrice,
      category,
      description: description.trim(),
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="fixed inset-0 bg-[#0b1c30]/40 backdrop-blur-xs" onClick={onClose} />

      <div className="relative w-full max-w-md bg-[#ebf0f7] rounded-3xl p-6 shadow-2xl z-10 space-y-5 animate-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl neo-inset flex items-center justify-center text-[#5551ff]">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-[#0b1c30]">Novo Serviço</h3>
              <p className="text-xs text-[#565e74]">Cadastre um procedimento ou atendimento</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-9 h-9 rounded-xl neo-btn flex items-center justify-center text-[#565e74] hover:text-[#0b1c30]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-[#0b1c30] uppercase tracking-wider mb-1">
              Nome do Serviço *
            </label>
            <input
              type="text"
              required
              placeholder="Ex: Ventosaterapia & Dry Needling"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl neo-input text-xs font-medium text-[#0b1c30]"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-[#0b1c30] uppercase tracking-wider mb-1">
                Preço Padrão (R$) *
              </label>
              <input
                type="number"
                step="0.01"
                required
                placeholder="200,00"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl neo-input text-xs font-bold text-[#0b1c30]"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-[#0b1c30] uppercase tracking-wider mb-1">
                Duração (minutos)
              </label>
              <select
                value={durationMinutes}
                onChange={(e) => setDurationMinutes(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl neo-input text-xs font-semibold text-[#0b1c30]"
              >
                <option value="30">30 min</option>
                <option value="45">45 min</option>
                <option value="60">60 min (1h)</option>
                <option value="90">90 min (1h30)</option>
                <option value="120">120 min (2h)</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-[#0b1c30] uppercase tracking-wider mb-1">
              Categoria
            </label>
            <input
              type="text"
              placeholder="Ex: Fisioterapia, Massoterapia, Estética"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl neo-input text-xs text-[#0b1c30]"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-[#0b1c30] uppercase tracking-wider mb-1">
              Descrição
            </label>
            <textarea
              rows={2}
              placeholder="Descreva detalhes, benefícios e recomendações..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full px-3.5 py-2 rounded-xl neo-input text-xs text-[#0b1c30]"
            />
          </div>

          <div className="pt-2">
            <button
              type="submit"
              className="w-full py-3 rounded-2xl bg-[#5551ff] text-white font-bold text-sm shadow-md hover:bg-[#4338ca] active:scale-[0.99] transition-all cursor-pointer"
            >
              Salvar Serviço
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
