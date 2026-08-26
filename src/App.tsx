import React, { useState, useEffect } from 'react';
import { Header } from './components/Header';
import { BottomNav } from './components/BottomNav';
import { DesktopSidebar } from './components/DesktopSidebar';
import { SideDrawer } from './components/SideDrawer';
import { HomeView } from './views/HomeView';
import { AgendaView } from './views/AgendaView';
import { ClientsView } from './views/ClientsView';
import { FinancialView } from './views/FinancialView';

import { NewAppointmentModal } from './components/modals/NewAppointmentModal';
import { NewClientModal } from './components/modals/NewClientModal';
import { NewExpenseModal } from './components/modals/NewExpenseModal';
import { NewIncomeModal } from './components/modals/NewIncomeModal';
import { NewServiceModal } from './components/modals/NewServiceModal';
import { ConfirmAppointmentModal } from './components/modals/ConfirmAppointmentModal';
import { ClientDetailsModal } from './components/modals/ClientDetailsModal';
import { ProfileModal } from './components/modals/ProfileModal';

import {
  INITIAL_USER,
  INITIAL_APPOINTMENTS,
  INITIAL_CLIENTS,
  INITIAL_SERVICES,
  INITIAL_EXPENSES,
  INITIAL_INCOMES,
} from './data/initialData';
import { Appointment, Client, ClientAuditLog, Expense, Income, ServiceItem, TabType, AppointmentStatus } from './types';

export default function App() {
  // Navigation State
  const [activeTab, setActiveTab] = useState<TabType>('inicio');
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  // App Data with LocalStorage Persistence
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('lado_user');
    return saved ? JSON.parse(saved) : INITIAL_USER;
  });

  const [appointments, setAppointments] = useState<Appointment[]>(() => {
    const saved = localStorage.getItem('lado_appointments');
    return saved ? JSON.parse(saved) : INITIAL_APPOINTMENTS;
  });

  const [clients, setClients] = useState<Client[]>(() => {
    const saved = localStorage.getItem('lado_clients');
    return saved ? JSON.parse(saved) : INITIAL_CLIENTS;
  });

  const [services, setServices] = useState<ServiceItem[]>(() => {
    const saved = localStorage.getItem('lado_services');
    return saved ? JSON.parse(saved) : INITIAL_SERVICES;
  });

  const [expenses, setExpenses] = useState<Expense[]>(() => {
    const saved = localStorage.getItem('lado_expenses');
    return saved ? JSON.parse(saved) : INITIAL_EXPENSES;
  });

  const [incomes, setIncomes] = useState<Income[]>(() => {
    const saved = localStorage.getItem('lado_incomes');
    return saved ? JSON.parse(saved) : INITIAL_INCOMES;
  });

  const [selectedDate, setSelectedDate] = useState('2026-10-13');

  // Modals state
  const [isNewAppointmentOpen, setIsNewAppointmentOpen] = useState(false);
  const [isNewClientOpen, setIsNewClientOpen] = useState(false);
  const [isNewExpenseOpen, setIsNewExpenseOpen] = useState(false);
  const [isNewIncomeOpen, setIsNewIncomeOpen] = useState(false);
  const [isNewServiceOpen, setIsNewServiceOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);

  const [selectedAppointmentForConfirm, setSelectedAppointmentForConfirm] = useState<Appointment | null>(null);
  const [selectedClientForDetails, setSelectedClientForDetails] = useState<Client | null>(null);

  // Save to LocalStorage
  useEffect(() => {
    localStorage.setItem('lado_user', JSON.stringify(user));
  }, [user]);

  useEffect(() => {
    localStorage.setItem('lado_appointments', JSON.stringify(appointments));
  }, [appointments]);

  useEffect(() => {
    localStorage.setItem('lado_clients', JSON.stringify(clients));
  }, [clients]);

  useEffect(() => {
    localStorage.setItem('lado_services', JSON.stringify(services));
  }, [services]);

  useEffect(() => {
    localStorage.setItem('lado_expenses', JSON.stringify(expenses));
  }, [expenses]);

  useEffect(() => {
    localStorage.setItem('lado_incomes', JSON.stringify(incomes));
  }, [incomes]);

  // Handlers
  const handleAddAppointment = (newAptData: Omit<Appointment, 'id'>) => {
    const newApt: Appointment = {
      ...newAptData,
      id: `apt-${Date.now()}`,
    };
    setAppointments((prev) => [newApt, ...prev]);

    // Update client count, spent & add audit log if client exists
    setClients((prev) =>
      prev.map((c) => {
        if (c.name === newApt.clientName) {
          const log: ClientAuditLog = {
            id: `audit-${Date.now()}`,
            action: 'appointment_created',
            timestamp: new Date().toISOString().replace('T', ' ').substring(0, 16),
            description: `Agendamento criado para ${newApt.date} às ${newApt.startTime} (${newApt.serviceName}).`,
            author: user.name,
          };
          return {
            ...c,
            totalAppointments: c.totalAppointments + 1,
            totalSpent: c.totalSpent + newApt.price,
            lastVisit: newApt.date,
            auditLogs: [log, ...(c.auditLogs || [])],
          };
        }
        return c;
      })
    );
  };

  const handleDeleteAppointment = (appointmentId: string) => {
    const aptToDelete = appointments.find((a) => a.id === appointmentId);
    setAppointments((prev) => prev.filter((a) => a.id !== appointmentId));

    if (aptToDelete) {
      setClients((prev) =>
        prev.map((c) => {
          if (c.name === aptToDelete.clientName) {
            const log: ClientAuditLog = {
              id: `audit-${Date.now()}`,
              action: 'appointment_deleted',
              timestamp: new Date().toISOString().replace('T', ' ').substring(0, 16),
              description: `Agendamento de ${aptToDelete.date} (${aptToDelete.serviceName}) foi removido.`,
              author: user.name,
            };
            return {
              ...c,
              totalAppointments: Math.max(0, c.totalAppointments - 1),
              totalSpent: Math.max(0, c.totalSpent - aptToDelete.price),
              auditLogs: [log, ...(c.auditLogs || [])],
            };
          }
          return c;
        })
      );
    }

    setSelectedAppointmentForConfirm(null);
  };

  const handleAddClient = (
    newClientData: Omit<Client, 'id' | 'totalAppointments' | 'totalSpent' | 'lastVisit'>
  ) => {
    const newClient: Client = {
      ...newClientData,
      id: `cli-${Date.now()}`,
      totalAppointments: 0,
      totalSpent: 0,
      lastVisit: selectedDate,
      createdAt: new Date().toISOString().split('T')[0],
      anamneses: [],
      auditLogs: [
        {
          id: `audit-${Date.now()}`,
          action: 'profile_created',
          timestamp: new Date().toISOString().replace('T', ' ').substring(0, 16),
          description: 'Cadastro do paciente realizado com sucesso no sistema.',
          author: user.name,
        },
      ],
    };
    setClients((prev) => [newClient, ...prev]);
  };

  const handleUpdateClient = (updatedClient: Client) => {
    setClients((prev) => prev.map((c) => (c.id === updatedClient.id ? updatedClient : c)));
    if (selectedClientForDetails?.id === updatedClient.id) {
      setSelectedClientForDetails(updatedClient);
    }
  };

  const handleAddExpense = (newExpenseData: Omit<Expense, 'id'>) => {
    const newExpense: Expense = {
      ...newExpenseData,
      id: `exp-${Date.now()}`,
    };
    setExpenses((prev) => [newExpense, ...prev]);
  };

  const handleAddIncome = (newIncomeData: Omit<Income, 'id'>) => {
    const newIncome: Income = {
      ...newIncomeData,
      id: `inc-${Date.now()}`,
    };
    setIncomes((prev) => [newIncome, ...prev]);

    // If linked to a client, update their total spent
    if (newIncome.clientName) {
      setClients((prev) =>
        prev.map((c) => {
          if (c.name === newIncome.clientName) {
            return {
              ...c,
              totalSpent: c.totalSpent + newIncome.amount,
            };
          }
          return c;
        })
      );
    }
  };

  const handleAddService = (newServiceData: Omit<ServiceItem, 'id'>) => {
    const newService: ServiceItem = {
      ...newServiceData,
      id: `srv-${Date.now()}`,
    };
    setServices((prev) => [...prev, newService]);
  };

  const handleUpdateStatus = (appointmentId: string, status: AppointmentStatus) => {
    setAppointments((prev) =>
      prev.map((a) => (a.id === appointmentId ? { ...a, status } : a))
    );
    if (selectedAppointmentForConfirm?.id === appointmentId) {
      setSelectedAppointmentForConfirm((prev) => (prev ? { ...prev, status } : null));
    }
  };

  const handleToggleStatusQuick = (appointmentId: string) => {
    setAppointments((prev) =>
      prev.map((a) => {
        if (a.id === appointmentId) {
          const nextStatus: AppointmentStatus =
            a.status === 'Confirmado' ? 'Pendente' : 'Confirmado';
          return { ...a, status: nextStatus };
        }
        return a;
      })
    );
  };

  const handleResetData = () => {
    setUser(INITIAL_USER);
    setAppointments(INITIAL_APPOINTMENTS);
    setClients(INITIAL_CLIENTS);
    setServices(INITIAL_SERVICES);
    setExpenses(INITIAL_EXPENSES);
    setIncomes(INITIAL_INCOMES);
    setSelectedDate('2026-10-13');
    localStorage.clear();
  };

  // Compute live revenue
  const totalRevenue =
    appointments
      .filter((a) => a.status !== 'Cancelado')
      .reduce((acc, curr) => acc + curr.price, 0) + 10470;

  // Get current header title and subtitle
  const getHeaderInfo = () => {
    switch (activeTab) {
      case 'inicio':
        return {
          title: 'Painel Principal',
          subtitle: 'Visão geral, indicadores e agenda do dia',
        };
      case 'agenda':
        return {
          title: 'Agenda de Atendimentos',
          subtitle: 'Controle de horários, salas e confirmações por WhatsApp',
        };
      case 'clientes':
        return {
          title: 'Gestão de Clientes',
          subtitle: 'Histórico, contatos e faturamento por paciente',
        };
      case 'financeiro':
        return {
          title: 'Financeiro & Extrato',
          subtitle: 'Extrato financeiro, fluxo de caixa e metas do consultório',
        };
      default:
        return {
          title: 'Lado',
          subtitle: 'Gestão Inteligente',
        };
    }
  };

  const headerInfo = getHeaderInfo();

  return (
    <div className="h-screen w-screen bg-[#ebf0f7] text-[#0b1c30] flex flex-col lg:flex-row select-none relative overflow-hidden">
      {/* Persistent Desktop Sidebar (Fixed on Desktop) */}
      <DesktopSidebar
        activeTab={activeTab}
        onTabChange={setActiveTab}
        user={user}
        onOpenProfile={() => setIsProfileOpen(true)}
        onOpenNewAppointment={() => setIsNewAppointmentOpen(true)}
        onResetData={handleResetData}
      />

      {/* Main Content Area (Fixed Header + Dedicated Scroll Container) */}
      <div className="flex-1 flex flex-col min-w-0 h-screen overflow-hidden">
        {/* Fixed Top Header */}
        <Header
          title={headerInfo.title}
          subtitle={headerInfo.subtitle}
          onOpenMenu={() => setIsDrawerOpen(true)}
          onOpenProfile={() => setIsProfileOpen(true)}
          onOpenNewClient={() => setIsNewClientOpen(true)}
          onOpenNewExpense={() => setIsNewExpenseOpen(true)}
          onOpenNewService={() => setIsNewServiceOpen(true)}
          userAvatar={user.avatar}
          userName={user.name}
        />

        {/* Dynamic View Scrollable Container */}
        <main className="flex-1 w-full overflow-y-auto">
          {activeTab === 'inicio' && (
            <HomeView
              userName={user.name}
              appointments={appointments}
              clients={clients}
              expenses={expenses}
              services={services}
              currentRevenue={totalRevenue}
              monthlyGoal={user.monthlyGoal}
              onNavigate={(tab) => setActiveTab(tab)}
              onOpenNewClient={() => setIsNewClientOpen(true)}
              onOpenNewAppointment={() => setIsNewAppointmentOpen(true)}
              onOpenNewExpense={() => setIsNewExpenseOpen(true)}
              onOpenNewService={() => setIsNewServiceOpen(true)}
              onSelectAppointment={(apt) => setSelectedAppointmentForConfirm(apt)}
              onToggleStatus={handleToggleStatusQuick}
            />
          )}

          {activeTab === 'agenda' && (
            <AgendaView
              appointments={appointments}
              selectedDate={selectedDate}
              onSelectDate={(d) => setSelectedDate(d)}
              onSelectAppointment={(apt) => setSelectedAppointmentForConfirm(apt)}
              onConfirmAppointment={(apt) => setSelectedAppointmentForConfirm(apt)}
              onOpenNewAppointment={() => setIsNewAppointmentOpen(true)}
            />
          )}

          {activeTab === 'clientes' && (
            <ClientsView
              clients={clients}
              appointments={appointments}
              onOpenNewClient={() => setIsNewClientOpen(true)}
              onSelectClient={(c) => setSelectedClientForDetails(c)}
            />
          )}

          {activeTab === 'financeiro' && (
            <FinancialView
              currentRevenue={totalRevenue}
              monthlyGoal={user.monthlyGoal}
              expenses={expenses}
              appointments={appointments}
              incomes={incomes}
              onOpenNewExpense={() => setIsNewExpenseOpen(true)}
              onOpenNewIncome={() => setIsNewIncomeOpen(true)}
              onUpdateGoal={(newGoal) => setUser((u: typeof INITIAL_USER) => ({ ...u, monthlyGoal: newGoal }))}
            />
          )}
        </main>
      </div>

      {/* Persistent Bottom Navigation (Mobile Only) */}
      <BottomNav activeTab={activeTab} onTabChange={setActiveTab} />

      {/* Side Menu Drawer (Mobile Drawer) */}
      <SideDrawer
        isOpen={isDrawerOpen}
        onClose={() => setIsDrawerOpen(false)}
        onNavigate={setActiveTab}
        onOpenProfile={() => setIsProfileOpen(true)}
        onResetData={handleResetData}
      />

      {/* Modals */}
      <NewAppointmentModal
        isOpen={isNewAppointmentOpen}
        onClose={() => setIsNewAppointmentOpen(false)}
        clients={clients}
        services={services}
        defaultDate={selectedDate}
        onAddAppointment={handleAddAppointment}
        onOpenNewClient={() => setIsNewClientOpen(true)}
      />

      <NewClientModal
        isOpen={isNewClientOpen}
        onClose={() => setIsNewClientOpen(false)}
        onAddClient={handleAddClient}
      />

      <NewExpenseModal
        isOpen={isNewExpenseOpen}
        onClose={() => setIsNewExpenseOpen(false)}
        onAddExpense={handleAddExpense}
      />

      <NewIncomeModal
        isOpen={isNewIncomeOpen}
        onClose={() => setIsNewIncomeOpen(false)}
        clients={clients}
        onAddIncome={handleAddIncome}
      />

      <NewServiceModal
        isOpen={isNewServiceOpen}
        onClose={() => setIsNewServiceOpen(false)}
        onAddService={handleAddService}
      />

      <ConfirmAppointmentModal
        isOpen={!!selectedAppointmentForConfirm}
        onClose={() => setSelectedAppointmentForConfirm(null)}
        appointment={selectedAppointmentForConfirm}
        onUpdateStatus={handleUpdateStatus}
        onDeleteAppointment={handleDeleteAppointment}
        professionalName={user.name}
        clinicName={user.clinicName}
      />

      <ClientDetailsModal
        isOpen={!!selectedClientForDetails}
        onClose={() => setSelectedClientForDetails(null)}
        client={selectedClientForDetails}
        appointments={appointments}
        onOpenNewAppointmentForClient={(c) => {
          setIsNewAppointmentOpen(true);
        }}
        onUpdateClient={handleUpdateClient}
      />

      <ProfileModal
        isOpen={isProfileOpen}
        onClose={() => setIsProfileOpen(false)}
        user={user}
        onSaveProfile={(updated) => setUser(updated)}
      />
    </div>
  );
}
