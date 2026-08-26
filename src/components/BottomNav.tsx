import React from 'react';
import { Home, Calendar, Users, CreditCard } from 'lucide-react';
import { TabType } from '../types';

interface BottomNavProps {
  activeTab: TabType;
  onTabChange: (tab: TabType) => void;
}

export const BottomNav: React.FC<BottomNavProps> = ({ activeTab, onTabChange }) => {
  const tabs = [
    {
      id: 'inicio' as TabType,
      label: 'INÍCIO',
      icon: Home,
    },
    {
      id: 'agenda' as TabType,
      label: 'AGENDA',
      icon: Calendar,
    },
    {
      id: 'clientes' as TabType,
      label: 'CLIENTES',
      icon: Users,
    },
    {
      id: 'financeiro' as TabType,
      label: 'FINANCEIRO',
      icon: CreditCard,
    },
  ];

  return (
    <div className="fixed bottom-0 left-0 right-0 z-40 lg:hidden bg-[#ebf0f7]/95 backdrop-blur-md pt-2 pb-5 px-4 max-w-lg mx-auto border-t border-white/40">
      <nav className="flex items-center justify-around">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;

          return (
            <button
              key={tab.id}
              id={`nav-tab-${tab.id}`}
              onClick={() => onTabChange(tab.id)}
              className={`flex flex-col items-center justify-center py-1.5 px-3 rounded-2xl transition-all duration-200 cursor-pointer ${
                isActive
                  ? 'text-[#4f46e5] font-bold'
                  : 'text-[#64748b] hover:text-[#0b1c30]'
              }`}
            >
              <div
                className={`w-10 h-10 rounded-xl flex items-center justify-center mb-1 transition-all ${
                  isActive
                    ? 'neo-inset text-[#4f46e5]'
                    : 'text-[#64748b]'
                }`}
              >
                <Icon className="w-5 h-5" strokeWidth={isActive ? 2.4 : 1.8} />
              </div>
              <span
                className={`text-[10px] tracking-wider transition-colors ${
                  isActive ? 'font-bold text-[#4f46e5]' : 'font-medium text-[#64748b]'
                }`}
              >
                {tab.label}
              </span>
            </button>
          );
        })}
      </nav>
    </div>
  );
};
