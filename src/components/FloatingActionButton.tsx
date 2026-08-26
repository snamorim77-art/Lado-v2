import React from 'react';
import { Plus } from 'lucide-react';

interface FloatingActionButtonProps {
  onClick: () => void;
  ariaLabel?: string;
}

export const FloatingActionButton: React.FC<FloatingActionButtonProps> = ({
  onClick,
  ariaLabel = 'Adicionar novo agendamento',
}) => {
  return (
    <button
      id="btn-fab-add"
      onClick={onClick}
      aria-label={ariaLabel}
      className="fixed right-6 bottom-24 z-40 lg:hidden w-14 h-14 rounded-full neo-btn flex items-center justify-center text-[#4f46e5] hover:text-[#4338ca] hover:scale-105 active:scale-95 transition-all shadow-xl cursor-pointer"
    >
      <Plus className="w-7 h-7 stroke-[2.5]" />
    </button>
  );
};
