import React, { useState } from 'react';
import { X, TrendingDown, DollarSign, Tag, Calendar, CreditCard } from 'lucide-react';
import { Expense } from '../../types';

interface NewExpenseModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAddExpense: (expense: Omit<Expense, 'id'>) => void;
}

export const NewExpenseModal: React.FC<NewExpenseModalProps> = ({
  isOpen,
  onClose,
  onAddExpense,
}) => {
  if (!isOpen) return null;

  const [description, setDescription] = useState('');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState<Expense['category']>('Materiais');
  const [paymentMethod, setPaymentMethod] = useState('PIX');
  const [date, setDate] = useState('2026-10-13');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const numAmount = parseFloat(amount);
    if (!description.trim() || isNaN(numAmount) || numAmount <= 0) return;

    onAddExpense({
      description: description.trim(),
      amount: numAmount,
      category,
      paymentMethod,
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
            <div className="w-9 h-9 rounded-xl neo-inset flex items-center justify-center text-[#ef4444]">
              <TrendingDown className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-[#0b1c30]">Nova Despesa</h3>
              <p className="text-xs text-[#565e74]">Lance gastos e custos da clínica</p>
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
              Descrição da Despesa *
            </label>
            <input
              type="text"
              required
              placeholder="Ex: Compra de óleos de massagem"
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
                onChange={(e) => setCategory(e.target.value as Expense['category'])}
                className="w-full px-3 py-2.5 rounded-xl neo-input text-xs font-semibold text-[#0b1c30]"
              >
                <option value="Materiais">Materiais</option>
                <option value="Aluguel">Aluguel</option>
                <option value="Marketing">Marketing</option>
                <option value="Equipamentos">Equipamentos</option>
                <option value="Outros">Outros</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-[#0b1c30] uppercase tracking-wider mb-1">
                Forma de Pagamento
              </label>
              <select
                value={paymentMethod}
                onChange={(e) => setPaymentMethod(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl neo-input text-xs font-semibold text-[#0b1c30]"
              >
                <option value="PIX">PIX</option>
                <option value="Cartão de Crédito">Cartão de Crédito</option>
                <option value="Cartão de Débito">Cartão de Débito</option>
                <option value="Dinheiro">Dinheiro</option>
                <option value="Boleto">Boleto</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold text-[#0b1c30] uppercase tracking-wider mb-1">
                Data
              </label>
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full px-3 py-2 rounded-xl neo-input text-xs text-[#0b1c30]"
              />
            </div>
          </div>

          <div className="pt-2">
            <button
              type="submit"
              className="w-full py-3 rounded-2xl bg-[#ef4444] text-white font-bold text-sm shadow-md hover:bg-[#dc2626] active:scale-[0.99] transition-all cursor-pointer"
            >
              Registrar Despesa
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
