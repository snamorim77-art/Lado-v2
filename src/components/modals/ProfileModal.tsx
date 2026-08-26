import React, { useState } from 'react';
import { X, User, Image as ImageIcon, Building, Phone, Mail, Target, Check } from 'lucide-react';
import { INITIAL_USER } from '../../data/initialData';

interface ProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
  user: typeof INITIAL_USER;
  onSaveProfile: (updatedUser: typeof INITIAL_USER) => void;
}

const PROFILE_AVATAR_PRESETS = [
  'https://images.unsplash.com/photo-1594824813627-2c1b1836a0fb?w=200&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1559839734-2b71ea197ec2?w=200&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1622253692010-333f2da6031d?w=200&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1537368910025-700350fe46c7?w=200&auto=format&fit=crop&q=80',
];

export const ProfileModal: React.FC<ProfileModalProps> = ({
  isOpen,
  onClose,
  user,
  onSaveProfile,
}) => {
  if (!isOpen) return null;

  const [name, setName] = useState(user.name);
  const [title, setTitle] = useState(user.title);
  const [avatar, setAvatar] = useState(user.avatar);
  const [clinicName, setClinicName] = useState(user.clinicName);
  const [phone, setPhone] = useState(user.phone);
  const [email, setEmail] = useState(user.email);
  const [monthlyGoal, setMonthlyGoal] = useState(user.monthlyGoal.toString());

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSaveProfile({
      ...user,
      name: name.trim() || user.name,
      title: title.trim() || user.title,
      avatar: avatar.trim() || user.avatar,
      clinicName: clinicName.trim() || user.clinicName,
      phone: phone.trim() || user.phone,
      email: email.trim() || user.email,
      monthlyGoal: parseFloat(monthlyGoal) || user.monthlyGoal,
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="fixed inset-0 bg-[#0b1c30]/40 backdrop-blur-xs" onClick={onClose} />

      <div className="relative w-full max-w-md bg-[#ebf0f7] rounded-3xl p-6 shadow-2xl z-10 space-y-5 animate-in zoom-in-95 duration-200 max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl neo-inset flex items-center justify-center text-[#5551ff]">
              <User className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-[#0b1c30]">Perfil Profissional</h3>
              <p className="text-xs text-[#565e74]">Edite seus dados e fotos do aplicativo</p>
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
          {/* Avatar Direct Link & Presets */}
          <div className="space-y-2">
            <label className="block text-xs font-bold text-[#0b1c30] uppercase tracking-wider">
              Sua Foto (Link Direto de Imagem)
            </label>
            <div className="flex items-center gap-3">
              <div className="w-16 h-16 rounded-full neo-inset p-0.5 shrink-0 overflow-hidden">
                <img
                  src={avatar}
                  alt={name}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover rounded-full"
                  onError={(e) => {
                    (e.target as HTMLImageElement).src = PROFILE_AVATAR_PRESETS[0];
                  }}
                />
              </div>
              <div className="flex-1">
                <input
                  type="url"
                  placeholder="https://sua-imagem.com/foto.jpg"
                  value={avatar}
                  onChange={(e) => setAvatar(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl neo-input text-xs text-[#0b1c30]"
                />
              </div>
            </div>

            <div className="flex items-center gap-2 pt-1">
              <span className="text-[10px] text-[#64748b]">Modelos:</span>
              <div className="flex items-center gap-1.5">
                {PROFILE_AVATAR_PRESETS.map((preset, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => setAvatar(preset)}
                    className={`w-7 h-7 rounded-full overflow-hidden border-2 cursor-pointer ${
                      avatar === preset ? 'border-[#5551ff] scale-110' : 'border-transparent opacity-70'
                    }`}
                  >
                    <img
                      src={preset}
                      alt="Preset"
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Name & Title */}
          <div>
            <label className="block text-xs font-bold text-[#0b1c30] uppercase tracking-wider mb-1">
              Nome de Exibição
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl neo-input text-xs font-semibold text-[#0b1c30]"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-[#0b1c30] uppercase tracking-wider mb-1">
              Especialidade / Cargo
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl neo-input text-xs text-[#0b1c30]"
            />
          </div>

          {/* Clinic Name */}
          <div>
            <label className="block text-xs font-bold text-[#0b1c30] uppercase tracking-wider mb-1">
              Nome do Estabelecimento / Clínica
            </label>
            <input
              type="text"
              value={clinicName}
              onChange={(e) => setClinicName(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl neo-input text-xs text-[#0b1c30]"
            />
          </div>

          {/* Phone & Email */}
          <div className="grid grid-cols-2 gap-2.5">
            <div>
              <label className="block text-xs font-bold text-[#0b1c30] uppercase tracking-wider mb-1">
                Telefone Profissional
              </label>
              <input
                type="text"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl neo-input text-xs text-[#0b1c30]"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-[#0b1c30] uppercase tracking-wider mb-1">
                E-mail
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl neo-input text-xs text-[#0b1c30]"
              />
            </div>
          </div>

          {/* Monthly Goal */}
          <div>
            <label className="block text-xs font-bold text-[#0b1c30] uppercase tracking-wider mb-1">
              Meta Mensal de Faturamento (R$)
            </label>
            <input
              type="number"
              value={monthlyGoal}
              onChange={(e) => setMonthlyGoal(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl neo-input text-xs font-bold text-[#0b1c30]"
            />
          </div>

          {/* Submit */}
          <div className="pt-2">
            <button
              type="submit"
              className="w-full py-3 rounded-2xl bg-[#5551ff] text-white font-bold text-sm shadow-md hover:bg-[#4338ca] active:scale-[0.99] transition-all cursor-pointer"
            >
              Salvar Alterações
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
