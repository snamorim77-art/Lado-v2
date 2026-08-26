import React, { useState } from 'react';
import { X, TrendingUp, DollarSign, Tag, Calendar, CreditCard, User } from 'lucide-react';
import { Income, Client } from '../../types';

interface NewIncomeModalProps {
  isOpen: boolean;
  onClose: () => void;
  clients: Client[];
  onAddIncome: (income: Omit<Income, 'id'>) => void;
}

export const NewIncomeModal: React.FC<NewIncomeModalProps> = ({
  isOpen,
  onClose,
  clients,
  onAddIncome,
}) => {
  if (!isOpen) return null;

  const [description, setDescription] = useState('');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState<Income['category']>('Atendimento');
  const [paymentMethod, setPaymentMethod] = useState('PIX');
  const [clientName, setClientName] = useState('');
  const [date, setDate] = useState('2026-10-13');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const numAmount = parseFloat(amount);
    if (!description.trim() || isNaN(numAmount) || numAmount <= 0) return;

    onAddIncome({
      description: description.trim(),
      amount: numAmount,
      category,
      paymentMethod,
      clientName: clientName.trim() || undefined,
      date,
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
            <div className="w-9 h-9 rounded-xl neo-inset flex items-center justify-center text-emerald-600">
              <TrendingUp className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-[#0b1c30]">Nova Entrada</h3>
              <p className="text-xs text-[#565e74]">Registre recebimentos e receitas avulsas</p>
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
          <div>
            <label className="block text-xs font-bold text-[#0b1c30] uppercase tracking-wider mb-1">
              Descrição do Recebimento *
            </label>
            <input
              type="text"
              required
              placeholder="Ex: Pacote de 5 sessões ou Venda de Óleo"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl neo-input text-xs font-medium text-[#0b1c30]"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-[#0b1c30] uppercase tracking-wider mb-1">
                Valor (R$) *
              </label>
              <input
                type="number"
                step="0.01"
                required
                placeholder="0,00"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl neo-input text-xs font-bold text-[#0b1c30]"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-[#0b1c30] uppercase tracking-wider mb-1">
                Categoria
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as Income['category'])}
                className="w-full px-3 py-2.5 rounded-xl neo-input text-xs font-semibold text-[#0b1c30]"
              >
                <option value="Atendimento">Atendimento</option>
                <option value="Venda de Produtos">Venda de Produtos</option>
                <option value="Pacotes">Pacotes & Planos</option>
                <option value="Consultoria">Consultoria</option>
                <option value="Outros">Outros Recebimentos</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-[#0b1c30] uppercase tracking-wider mb-1">
              Cliente (Opcional)
            </label>
            <div className="relative">
              <input
                type="text"
                list="client-suggestions"
                placeholder="Selecione ou digite o nome do cliente"
                value={clientName}
                onChange={(e) => setClientName(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl neo-input text-xs font-medium text-[#0b1c30]"
              />
              <datalist id="client-suggestions">
                {clients.map((c) => (
                  <option key={c.id} value={c.name} />
                ))}
              </datalist>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-[#0b1c30] uppercase tracking-wider mb-1">
                Forma de Recebimento
              </label>
              <select
                value={paymentMethod}
                onChange={(e) => setPaymentMethod(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl neo-input text-xs font-semibold text-[#0b1c30]"
              >
                <option value="PIX">PIX</option>
                <option value="Cartão de Crédito">Cartão de Crédito</option>
                <option value="Cartão de Débito">Cartão de Débito</option>
                <option value="Dinheiro">Dinheiro em Espécie</option>
                <option value="Transferência Bancária">Transferência Bancária</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold text-[#0b1c30] uppercase tracking-wider mb-1">
                Data do Recebimento
              </label>
              <input
                type="date"
                required
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl neo-input text-xs font-semibold text-[#0b1c30]"
              />
            </div>
          </div>

          <div className="pt-2 flex gap-3">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-3 rounded-2xl neo-btn text-xs font-bold text-[#565e74] hover:text-[#0b1c30] cursor-pointer"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="flex-1 py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-md cursor-pointer transition-colors"
            >
              Confirmar Entrada
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
