import React, { useState } from 'react';
import { X, UserPlus, Phone, Mail, Calendar, MapPin, FileText, UserCheck } from 'lucide-react';
import { Client } from '../../types';

interface NewClientModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAddClient: (client: Omit<Client, 'id' | 'totalAppointments' | 'totalSpent' | 'lastVisit'>) => void;
}

export const NewClientModal: React.FC<NewClientModalProps> = ({
  isOpen,
  onClose,
  onAddClient,
}) => {
  if (!isOpen) return null;

  // Default registration date to today (2026-10-13 or current date)
  const defaultToday = '2026-10-13';

  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [birthDate, setBirthDate] = useState('');
  const [address, setAddress] = useState('');
  const [createdAt, setCreatedAt] = useState(defaultToday);
  const [notes, setNotes] = useState('');

  const handlePhoneChange = (val: string) => {
    // Keep only digits
    const digits = val.replace(/\D/g, '').slice(0, 11);
    let formatted = digits;
    if (digits.length > 2 && digits.length <= 6) {
      formatted = `(${digits.slice(0, 2)}) ${digits.slice(2)}`;
    } else if (digits.length > 6 && digits.length <= 10) {
      formatted = `(${digits.slice(0, 2)}) ${digits.slice(2, 6)}-${digits.slice(6)}`;
    } else if (digits.length > 10) {
      formatted = `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7, 11)}`;
    } else if (digits.length > 0) {
      formatted = `(${digits}`;
    }
    setPhone(formatted);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    onAddClient({
      name: name.trim(),
      phone: phone.trim() || '(11) 99999-0000',
      email: email.trim() || `${name.toLowerCase().replace(/\s+/g, '.')}@email.com`,
      birthDate: birthDate.trim() || undefined,
      address: address.trim() || undefined,
      createdAt: createdAt.trim() || defaultToday,
      notes: notes.trim(),
      tags: ['Novo Cliente'],
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="fixed inset-0 bg-[#0b1c30]/40 backdrop-blur-xs" onClick={onClose} />

      <div className="relative w-full max-w-md bg-[#ebf0f7] rounded-3xl p-6 shadow-2xl z-10 space-y-4 animate-in zoom-in-95 duration-200 max-h-[92vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-2xl neo-inset flex items-center justify-center text-[#5551ff]">
              <UserPlus className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-[#0b1c30]">Novo Cliente</h3>
              <p className="text-xs text-[#565e74]">Cadastre as informações do paciente</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-9 h-9 rounded-xl neo-btn flex items-center justify-center text-[#565e74] hover:text-[#0b1c30]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3.5">
          {/* Nome Completo */}
          <div>
            <label className="block text-xs font-bold text-[#0b1c30] uppercase tracking-wider mb-1">
              Nome Completo *
            </label>
            <input
              type="text"
              required
              placeholder="Ex: Beatriz Lima"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl neo-input text-xs font-medium text-[#0b1c30]"
            />
          </div>

          {/* Telefone & E-mail */}
          <div className="grid grid-cols-2 gap-2.5">
            <div>
              <label className="block text-xs font-bold text-[#0b1c30] uppercase tracking-wider mb-1 flex items-center gap-1">
                <Phone className="w-3 h-3 text-[#5551ff]" />
                <span>Telefone</span>
              </label>
              <input
                type="text"
                placeholder="(11) 99999-8888"
                value={phone}
                onChange={(e) => handlePhoneChange(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl neo-input text-xs text-[#0b1c30]"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-[#0b1c30] uppercase tracking-wider mb-1 flex items-center gap-1">
                <Mail className="w-3 h-3 text-[#5551ff]" />
                <span>E-mail</span>
              </label>
              <input
                type="email"
                placeholder="cliente@email.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl neo-input text-xs text-[#0b1c30]"
              />
            </div>
          </div>

          {/* Data de Nascimento & Data do Cadastro */}
          <div className="grid grid-cols-2 gap-2.5">
            <div>
              <label className="block text-xs font-bold text-[#0b1c30] uppercase tracking-wider mb-1 flex items-center gap-1">
                <Calendar className="w-3 h-3 text-[#5551ff]" />
                <span>Nascimento</span>
              </label>
              <input
                type="date"
                value={birthDate}
                onChange={(e) => setBirthDate(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl neo-input text-xs text-[#0b1c30] cursor-pointer"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-[#0b1c30] uppercase tracking-wider mb-1 flex items-center gap-1">
                <UserCheck className="w-3 h-3 text-[#5551ff]" />
                <span>Data Cadastro</span>
              </label>
              <input
                type="date"
                value={createdAt}
                onChange={(e) => setCreatedAt(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl neo-input text-xs text-[#0b1c30] cursor-pointer"
              />
            </div>
          </div>

          {/* Endereço */}
          <div>
            <label className="block text-xs font-bold text-[#0b1c30] uppercase tracking-wider mb-1 flex items-center gap-1">
              <MapPin className="w-3 h-3 text-[#5551ff]" />
              <span>Endereço Completo</span>
            </label>
            <input
              type="text"
              placeholder="Rua, número, complemento, bairro, cidade - UF"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl neo-input text-xs font-medium text-[#0b1c30]"
            />
          </div>

          {/* Observações / Histórico Clínico */}
          <div>
            <label className="block text-xs font-bold text-[#0b1c30] uppercase tracking-wider mb-1 flex items-center gap-1">
              <FileText className="w-3 h-3 text-[#5551ff]" />
              <span>Histórico & Observações</span>
            </label>
            <textarea
              rows={2}
              placeholder="Informações importantes sobre o paciente, histórico clínico..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full px-3.5 py-2 rounded-xl neo-input text-xs text-[#0b1c30]"
            />
          </div>

          {/* Submit */}
          <div className="pt-2">
            <button
              type="submit"
              className="w-full py-3 rounded-2xl bg-[#5551ff] text-white font-bold text-sm shadow-md hover:bg-[#4338ca] active:scale-[0.99] transition-all cursor-pointer"
            >
              Salvar Cadastro do Cliente
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
