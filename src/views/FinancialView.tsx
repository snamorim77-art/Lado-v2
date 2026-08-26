import React, { useState, useMemo } from 'react';
import {
  DollarSign,
  TrendingUp,
  TrendingDown,
  Target,
  Plus,
  ArrowUpRight,
  ArrowDownLeft,
  Search,
  Filter,
  Calendar,
  CreditCard,
  Building2,
  FileSpreadsheet,
  FileText,
  ChevronRight,
  Sparkles,
  ArrowUpDown,
  Wallet,
  CheckCircle2,
  Clock,
  Download,
  Receipt,
  Tag,
} from 'lucide-react';
import { Expense, Appointment, Income, FinancialTransaction } from '../types';
import { TransactionReceiptModal } from '../components/modals/TransactionReceiptModal';
import { formatBRDate, formatTimelineDate } from '../utils/clientUtils';

interface FinancialViewProps {
  currentRevenue: number;
  monthlyGoal: number;
  expenses: Expense[];
  appointments: Appointment[];
  incomes?: Income[];
  onOpenNewExpense: () => void;
  onOpenNewIncome?: () => void;
  onUpdateGoal: (newGoal: number) => void;
}

type FilterType = 'all' | 'income' | 'expense';
type PeriodFilter = 'month' | 'realized' | 'today' | 'upcoming';

export const FinancialView: React.FC<FinancialViewProps> = ({
  currentRevenue,
  monthlyGoal,
  expenses,
  appointments,
  incomes = [],
  onOpenNewExpense,
  onOpenNewIncome,
  onUpdateGoal,
}) => {
  const [filterType, setFilterType] = useState<FilterType>('all');
  const [periodFilter, setPeriodFilter] = useState<PeriodFilter>('month');
  const [searchQuery, setSearchQuery] = useState('');
  const [isEditingGoal, setIsEditingGoal] = useState(false);
  const [goalInput, setGoalInput] = useState(monthlyGoal.toString());
  const [selectedTransaction, setSelectedTransaction] = useState<FinancialTransaction | null>(null);
  const [copiedSummary, setCopiedSummary] = useState(false);

  const benchmarkToday = '2026-10-13';

  // Transform appointments, extra incomes, and expenses into a unified Financial Statement structure
  const allTransactions = useMemo<FinancialTransaction[]>(() => {
    const list: FinancialTransaction[] = [];

    // 1. Incomes from Appointments (Consultas, Procedimentos, Sessões)
    appointments.forEach((apt) => {
      const isPast = apt.date < benchmarkToday;
      const isToday = apt.date === benchmarkToday;
      const isFuture = apt.date > benchmarkToday;

      let status: FinancialTransaction['status'] = 'liquidado';
      if (apt.status === 'Cancelado') {
        status = 'cancelado';
      } else if (apt.status === 'Pendente') {
        status = 'pendente';
      } else if (isFuture || (isToday && apt.status === 'Confirmado')) {
        status = 'previsto';
      } else {
        status = 'liquidado';
      }

      // Default or explicit payment method
      const paymentMethod =
        apt.paymentMethod ||
        (['PIX', 'Cartão de Crédito', 'Cartão de Débito', 'Transferência', 'Dinheiro'][
          (apt.id.charCodeAt(apt.id.length - 1) + apt.clientName.length) % 5
        ]);

      list.push({
        id: `tx-apt-${apt.id}`,
        type: 'INCOME',
        title: `${apt.clientName}`,
        description: `${apt.serviceName} • ${apt.category}`,
        category: apt.category,
        amount: apt.price,
        date: apt.date,
        time: apt.startTime,
        paymentMethod: paymentMethod,
        status: status,
        clientName: apt.clientName,
        serviceName: apt.serviceName,
        room: apt.room,
        address: apt.address,
        travelFee: apt.travelFee,
        documentId: `REC-${apt.date.replace(/-/g, '')}-${apt.id}`,
      });
    });

    // 2. Extra Incomes (Vendas de produtos, pacotes, avulsos)
    incomes.forEach((inc) => {
      list.push({
        id: `tx-inc-${inc.id}`,
        type: 'INCOME',
        title: inc.clientName ? `${inc.clientName} (Venda)` : inc.description,
        description: inc.description,
        category: inc.category,
        amount: inc.amount,
        date: inc.date,
        time: '12:00',
        paymentMethod: inc.paymentMethod,
        status: 'liquidado',
        clientName: inc.clientName,
        documentId: `REC-${inc.date.replace(/-/g, '')}-${inc.id}`,
      });
    });

    // 3. Expenses / Outflows (Despesas, Aluguel, Materiais, etc.)
    expenses.forEach((exp) => {
      list.push({
        id: `tx-exp-${exp.id}`,
        type: 'EXPENSE',
        title: exp.description,
        description: `Custo Operacional • ${exp.category}`,
        category: exp.category,
        amount: exp.amount,
        date: exp.date,
        time: '09:00',
        paymentMethod: exp.paymentMethod,
        status: 'liquidado',
        documentId: `PAG-${exp.date.replace(/-/g, '')}-${exp.id}`,
      });
    });

    // Sort by date DESC, then time DESC
    return list.sort((a, b) => {
      if (a.date !== b.date) {
        return b.date.localeCompare(a.date);
      }
      return (b.time || '').localeCompare(a.time || '');
    });
  }, [appointments, incomes, expenses, benchmarkToday]);

  // Overall Financial Totals
  const totals = useMemo(() => {
    let realizedIncomes = 0;
    let upcomingIncomes = 0;
    let totalExpenses = 0;

    allTransactions.forEach((tx) => {
      if (tx.status === 'cancelado') return;
      if (tx.type === 'INCOME') {
        if (tx.status === 'liquidado') {
          realizedIncomes += tx.amount;
        } else {
          upcomingIncomes += tx.amount;
        }
      } else if (tx.type === 'EXPENSE') {
        totalExpenses += tx.amount;
      }
    });

    const totalIncomes = realizedIncomes + upcomingIncomes;
    const currentBalance = realizedIncomes - totalExpenses;
    const projectedNetProfit = totalIncomes - totalExpenses;
    const progressPercentage = Math.min(100, Math.round((totalIncomes / monthlyGoal) * 100));

    return {
      realizedIncomes,
      upcomingIncomes,
      totalIncomes,
      totalExpenses,
      currentBalance,
      projectedNetProfit,
      progressPercentage,
    };
  }, [allTransactions, monthlyGoal]);

  // Filtered Transactions for the Financial Statement View
  const filteredTransactions = useMemo(() => {
    return allTransactions.filter((tx) => {
      // 1. Type Filter (All, Incomes only, Expenses only)
      if (filterType === 'income' && tx.type !== 'INCOME') return false;
      if (filterType === 'expense' && tx.type !== 'EXPENSE') return false;

      // 2. Period Filter
      if (periodFilter === 'realized') {
        if (tx.date > benchmarkToday) return false;
      } else if (periodFilter === 'today') {
        if (tx.date !== benchmarkToday) return false;
      } else if (periodFilter === 'upcoming') {
        if (tx.date <= benchmarkToday) return false;
      }

      // 3. Search Query
      if (searchQuery.trim()) {
        const query = searchQuery.toLowerCase().trim();
        const matchTitle = tx.title.toLowerCase().includes(query);
        const matchDesc = tx.description.toLowerCase().includes(query);
        const matchCat = tx.category.toLowerCase().includes(query);
        const matchPay = tx.paymentMethod.toLowerCase().includes(query);
        const matchClient = tx.clientName ? tx.clientName.toLowerCase().includes(query) : false;
        if (!matchTitle && !matchDesc && !matchCat && !matchPay && !matchClient) {
          return false;
        }
      }

      return true;
    });
  }, [allTransactions, filterType, periodFilter, searchQuery, benchmarkToday]);

  // Group transactions by date for a clear financial statement timeline
  const groupedTransactions = useMemo(() => {
    const groups: {
      date: string;
      displayDate: string;
      items: FinancialTransaction[];
      dayInflow: number;
      dayOutflow: number;
    }[] = [];
    const dateMap = new Map<string, FinancialTransaction[]>();

    filteredTransactions.forEach((tx) => {
      const existing = dateMap.get(tx.date) || [];
      existing.push(tx);
      dateMap.set(tx.date, existing);
    });

    // Sort dates in descending order
    const sortedDates = Array.from(dateMap.keys()).sort((a, b) => b.localeCompare(a));

    sortedDates.forEach((d) => {
      const items = dateMap.get(d) || [];
      let dayInflow = 0;
      let dayOutflow = 0;

      items.forEach((item) => {
        if (item.status === 'cancelado') return;
        if (item.type === 'INCOME') dayInflow += item.amount;
        else dayOutflow += item.amount;
      });

      let displayDate = formatTimelineDate(d);
      if (d === benchmarkToday) {
        displayDate = `Hoje, ${formatTimelineDate(d)}`;
      } else if (d === '2026-10-12') {
        displayDate = `Ontem, ${formatTimelineDate(d)}`;
      }

      groups.push({
        date: d,
        displayDate,
        items,
        dayInflow,
        dayOutflow,
      });
    });

    return groups;
  }, [filteredTransactions, benchmarkToday]);

  const handleSaveGoal = () => {
    const val = parseFloat(goalInput);
    if (!isNaN(val) && val > 0) {
      onUpdateGoal(val);
      setIsEditingGoal(false);
    }
  };

  const handleExportStatement = () => {
    const lines = [
      '=== EXTRATO FINANCEIRO • CLÍNICA LADO SAÚDE ===',
      `Período: Outubro 2026 (Posição em ${formatBRDate(benchmarkToday)})`,
      `Saldo em Caixa Realizado: R$ ${totals.currentBalance.toFixed(2)}`,
      `Total de Entradas: R$ ${totals.totalIncomes.toFixed(2)}`,
      `Total de Saídas: R$ ${totals.totalExpenses.toFixed(2)}`,
      `Lucro Líquido Projetado: R$ ${totals.projectedNetProfit.toFixed(2)}`,
      '',
      '--- LANÇAMENTOS DO EXTRATO ---',
    ];

    filteredTransactions.forEach((tx) => {
      const sign = tx.type === 'INCOME' ? '+' : '-';
      lines.push(
        `[${formatBRDate(tx.date)} ${tx.time || ''}] ${sign} R$ ${tx.amount.toFixed(2)} | ${tx.title} | ${tx.description} | ${tx.paymentMethod} (${tx.status})`
      );
    });

    const textContent = lines.join('\n');
    navigator.clipboard?.writeText?.(textContent);
    setCopiedSummary(true);
    setTimeout(() => setCopiedSummary(false), 2500);
  };

  return (
    <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-4 pb-28 lg:pb-12 space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-lg sm:text-xl font-extrabold text-[#0b1c30] tracking-tight">
            Gestão Financeira & Extrato
          </h2>
          <div className="flex items-center gap-1.5 text-xs text-[#565e74] mt-0.5">
            <Receipt className="w-3.5 h-3.5 text-[#4f46e5]" />
            <span>Extrato Financeiro Unificado & Fluxo de Caixa</span>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-2.5">
          {onOpenNewIncome && (
            <button
              id="btn-add-income"
              onClick={onOpenNewIncome}
              className="flex items-center gap-1.5 px-4 py-2 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition-all shadow-sm cursor-pointer"
              title="Nova Entrada / Recebimento"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Nova Entrada</span>
            </button>
          )}
          <button
            id="btn-add-expense-top"
            onClick={onOpenNewExpense}
            className="flex items-center gap-1.5 px-4 py-2 rounded-2xl bg-[#ef4444] hover:bg-[#dc2626] text-white text-xs font-bold transition-all shadow-sm cursor-pointer"
            title="Nova Despesa / Saída"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Nova Saída</span>
          </button>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* 4-COLUMN SUMMARY CARDS (DESKTOP GRID)                                     */}
      {/* ========================================================================= */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Card 1: Saldo Disponível em Caixa */}
        <div className="p-5 rounded-3xl neo-raised flex flex-col justify-between space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-[#565e74] uppercase tracking-wider">
              Saldo em Caixa
            </span>
            <div className="w-8 h-8 rounded-xl neo-inset flex items-center justify-center text-[#4f46e5]">
              <Wallet className="w-4 h-4" />
            </div>
          </div>
          <div>
            <span className="text-2xl font-extrabold text-[#0b1c30] tracking-tight block">
              R$ {totals.currentBalance.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
            </span>
            <span className="text-[11px] text-emerald-700 font-semibold mt-0.5 block">
              Posição realizada atual
            </span>
          </div>
        </div>

        {/* Card 2: Total de Entradas */}
        <div className="p-5 rounded-3xl neo-raised flex flex-col justify-between space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-[#565e74] uppercase tracking-wider">
              Entradas no Mês
            </span>
            <div className="w-8 h-8 rounded-xl neo-inset flex items-center justify-center text-emerald-600">
              <ArrowDownLeft className="w-4 h-4" />
            </div>
          </div>
          <div>
            <span className="text-2xl font-extrabold text-emerald-700 tracking-tight block">
              + R$ {totals.totalIncomes.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
            </span>
            <span className="text-[11px] text-[#64748b] block mt-0.5">
              R$ {totals.realizedIncomes.toLocaleString('pt-BR')} já recebidos
            </span>
          </div>
        </div>

        {/* Card 3: Total de Saídas */}
        <div className="p-5 rounded-3xl neo-raised flex flex-col justify-between space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-[#565e74] uppercase tracking-wider">
              Saídas no Mês
            </span>
            <div className="w-8 h-8 rounded-xl neo-inset flex items-center justify-center text-rose-500">
              <ArrowUpRight className="w-4 h-4" />
            </div>
          </div>
          <div>
            <span className="text-2xl font-extrabold text-rose-600 tracking-tight block">
              - R$ {totals.totalExpenses.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
            </span>
            <span className="text-[11px] text-[#64748b] block mt-0.5">
              {expenses.length} despesas operacionais
            </span>
          </div>
        </div>

        {/* Card 4: Meta Mensal Tracker */}
        <div className="p-5 rounded-3xl neo-raised flex flex-col justify-between space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-[#565e74] uppercase tracking-wider">
              Meta Mensal
            </span>
            <button
              onClick={() => setIsEditingGoal(!isEditingGoal)}
              className="text-[11px] font-bold text-[#4f46e5] hover:underline cursor-pointer"
            >
              {isEditingGoal ? 'Cancelar' : 'Ajustar'}
            </button>
          </div>

          {isEditingGoal ? (
            <div className="flex items-center gap-1.5">
              <input
                type="number"
                value={goalInput}
                onChange={(e) => setGoalInput(e.target.value)}
                className="w-full px-2.5 py-1 rounded-xl neo-input text-xs font-bold text-[#0b1c30]"
              />
              <button
                onClick={handleSaveGoal}
                className="px-2.5 py-1 rounded-xl bg-[#4f46e5] text-white text-xs font-bold cursor-pointer"
              >
                Salvar
              </button>
            </div>
          ) : (
            <div>
              <div className="flex items-baseline justify-between">
                <span className="text-lg font-extrabold text-[#0b1c30]">
                  {totals.progressPercentage}%
                </span>
                <span className="text-xs text-[#64748b]">
                  Alvo: R$ {monthlyGoal.toLocaleString('pt-BR')}
                </span>
              </div>
              <div className="w-full h-2 rounded-full neo-inset p-0.5 overflow-hidden mt-1.5">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-[#6366f1] to-[#4f46e5] transition-all duration-700"
                  style={{ width: `${totals.progressPercentage}%` }}
                />
              </div>
            </div>
          )}
        </div>
      </div>

      {/* ========================================================================= */}
      {/* EXTRATO FINANCEIRO: FILTROS & BUSCA EM LINHA (RESPONSIVO)                 */}
      {/* ========================================================================= */}
      <div className="p-5 rounded-3xl neo-raised space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          {/* Search Bar */}
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-[#565e74] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Buscar por cliente, lançamento, categoria ou forma de pagamento..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 rounded-2xl neo-input text-xs sm:text-sm font-medium text-[#0b1c30] placeholder:text-[#565e74]"
            />
          </div>

          {/* Export Statement Button */}
          <button
            onClick={handleExportStatement}
            className="flex items-center justify-center gap-1.5 text-xs font-bold text-[#4f46e5] neo-btn px-4 py-2.5 rounded-2xl cursor-pointer hover:scale-102 transition-all shrink-0"
            title="Copiar extrato consolidado"
          >
            {copiedSummary ? (
              <span className="text-emerald-700 flex items-center gap-1">
                <CheckCircle2 className="w-4 h-4" /> Extrato Copiado!
              </span>
            ) : (
              <span className="flex items-center gap-1.5">
                <Download className="w-4 h-4" /> Exportar Extrato
              </span>
            )}
          </button>
        </div>

        {/* Filter Controls Row */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1 border-t border-slate-200/60">
          {/* Transaction Type Filter Tabs */}
          <div className="flex items-center gap-1.5 p-1 rounded-2xl neo-inset overflow-x-auto">
            <button
              onClick={() => setFilterType('all')}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all shrink-0 cursor-pointer ${
                filterType === 'all'
                  ? 'bg-[#4f46e5] text-white shadow-xs'
                  : 'text-[#565e74] hover:text-[#0b1c30]'
              }`}
            >
              Todos ({allTransactions.length})
            </button>
            <button
              onClick={() => setFilterType('income')}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all shrink-0 flex items-center gap-1.5 cursor-pointer ${
                filterType === 'income'
                  ? 'bg-emerald-600 text-white shadow-xs'
                  : 'text-emerald-700 hover:bg-emerald-50'
              }`}
            >
              <ArrowDownLeft className="w-3.5 h-3.5" />
              Entradas (Receitas)
            </button>
            <button
              onClick={() => setFilterType('expense')}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all shrink-0 flex items-center gap-1.5 cursor-pointer ${
                filterType === 'expense'
                  ? 'bg-[#ef4444] text-white shadow-xs'
                  : 'text-[#ef4444] hover:bg-rose-50'
              }`}
            >
              <ArrowUpRight className="w-3.5 h-3.5" />
              Saídas (Despesas)
            </button>
          </div>

          {/* Period Pills Filter */}
          <div className="flex items-center gap-1.5 text-xs font-bold text-[#565e74] overflow-x-auto">
            <span className="text-[11px] uppercase tracking-wider shrink-0 text-[#64748b] mr-1">
              Período:
            </span>
            <button
              onClick={() => setPeriodFilter('month')}
              className={`px-3 py-1.5 rounded-xl transition-colors shrink-0 cursor-pointer ${
                periodFilter === 'month'
                  ? 'bg-[#4f46e5]/15 text-[#4f46e5] font-extrabold'
                  : 'hover:bg-slate-200/60'
              }`}
            >
              Mês Completo
            </button>
            <button
              onClick={() => setPeriodFilter('realized')}
              className={`px-3 py-1.5 rounded-xl transition-colors shrink-0 cursor-pointer ${
                periodFilter === 'realized'
                  ? 'bg-[#4f46e5]/15 text-[#4f46e5] font-extrabold'
                  : 'hover:bg-slate-200/60'
              }`}
            >
              Realizados
            </button>
            <button
              onClick={() => setPeriodFilter('today')}
              className={`px-3 py-1.5 rounded-xl transition-colors shrink-0 cursor-pointer ${
                periodFilter === 'today'
                  ? 'bg-[#4f46e5]/15 text-[#4f46e5] font-extrabold'
                  : 'hover:bg-slate-200/60'
              }`}
            >
              Apenas Hoje
            </button>
            <button
              onClick={() => setPeriodFilter('upcoming')}
              className={`px-3 py-1.5 rounded-xl transition-colors shrink-0 cursor-pointer ${
                periodFilter === 'upcoming'
                  ? 'bg-[#4f46e5]/15 text-[#4f46e5] font-extrabold'
                  : 'hover:bg-slate-200/60'
              }`}
            >
              Previstos
            </button>
          </div>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* CHRONOLOGICAL FINANCIAL STATEMENT FEED                                    */}
      {/* ========================================================================= */}
      <div className="space-y-4">
        <div className="flex items-center justify-between px-1">
          <h4 className="text-xs font-bold text-[#0b1c30] uppercase tracking-wider">
            Movimentações do Extrato
          </h4>
          <span className="text-xs text-[#565e74]">
            {filteredTransactions.length} lançamentos encontrados
          </span>
        </div>

        {groupedTransactions.length === 0 ? (
          <div className="p-12 rounded-3xl neo-inset text-center space-y-2">
            <Receipt className="w-10 h-10 text-[#565e74] mx-auto opacity-50" />
            <p className="text-sm font-semibold text-[#0b1c30]">Nenhum lançamento encontrado</p>
            <p className="text-xs text-[#565e74]">
              Tente alterar os filtros ou o termo de pesquisa.
            </p>
          </div>
        ) : (
          groupedTransactions.map((group) => (
            <div key={group.date} className="space-y-2">
              {/* Date Header with Daily Subtotals */}
              <div className="flex items-center justify-between px-3 pt-1">
                <span className="text-xs sm:text-sm font-bold text-[#0b1c30] flex items-center gap-1.5">
                  <Calendar className="w-4 h-4 text-[#4f46e5]" />
                  {group.displayDate}
                </span>

                <div className="flex items-center gap-3 text-xs font-semibold">
                  {group.dayInflow > 0 && (
                    <span className="text-emerald-700">
                      + R$ {group.dayInflow.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                    </span>
                  )}
                  {group.dayOutflow > 0 && (
                    <span className="text-rose-600">
                      - R$ {group.dayOutflow.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                    </span>
                  )}
                </div>
              </div>

              {/* Transactions in this Day */}
              <div className="space-y-2.5">
                {group.items.map((tx) => {
                  const isIncome = tx.type === 'INCOME';

                  return (
                    <div
                      key={tx.id}
                      onClick={() => setSelectedTransaction(tx)}
                      className="p-4 sm:p-5 rounded-2xl neo-raised hover:brightness-98 transition-all flex items-center justify-between gap-4 cursor-pointer group"
                    >
                      {/* Left: Type Icon & Main Info */}
                      <div className="flex items-center gap-3.5 min-w-0">
                        {/* Transaction Icon */}
                        <div
                          className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 shadow-xs ${
                            isIncome
                              ? 'bg-emerald-100 text-emerald-700'
                              : 'bg-rose-100 text-rose-700'
                          }`}
                        >
                          {isIncome ? (
                            <ArrowDownLeft className="w-5 h-5 stroke-[2.5]" />
                          ) : (
                            <ArrowUpRight className="w-5 h-5 stroke-[2.5]" />
                          )}
                        </div>

                        {/* Title, Category, Payment Method */}
                        <div className="min-w-0">
                          <h5 className="text-xs sm:text-sm font-extrabold text-[#0b1c30] truncate group-hover:text-[#4f46e5] transition-colors">
                            {tx.title}
                          </h5>

                          <div className="flex items-center gap-2 text-xs text-[#64748b] mt-0.5 flex-wrap">
                            <span className="font-medium text-[#565e74] truncate">
                              {tx.description}
                            </span>
                            <span>•</span>
                            <span className="font-semibold text-[#0b1c30]">
                              {tx.paymentMethod}
                            </span>
                            {tx.time && (
                              <>
                                <span>•</span>
                                <span>{tx.time}</span>
                              </>
                            )}
                          </div>
                        </div>
                      </div>

                      {/* Right: Value & Status Tag */}
                      <div className="text-right shrink-0">
                        <span
                          className={`text-sm sm:text-base font-extrabold block ${
                            isIncome ? 'text-emerald-700' : 'text-rose-600'
                          }`}
                        >
                          {isIncome ? '+' : '-'} R${' '}
                          {tx.amount.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                        </span>

                        <span
                          className={`inline-block text-[10px] font-bold px-2 py-0.5 rounded-md mt-0.5 ${
                            tx.status === 'liquidado'
                              ? 'bg-emerald-100 text-emerald-800'
                              : tx.status === 'previsto'
                              ? 'bg-indigo-100 text-indigo-800'
                              : tx.status === 'pendente'
                              ? 'bg-amber-100 text-amber-800'
                              : 'bg-rose-100 text-rose-800'
                          }`}
                        >
                          {tx.status === 'liquidado' && 'Liquidado'}
                          {tx.status === 'previsto' && 'A Realizar'}
                          {tx.status === 'pendente' && 'Pendente'}
                          {tx.status === 'cancelado' && 'Cancelado'}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ))
        )}
      </div>

      {/* Transaction Receipt Modal */}
      <TransactionReceiptModal
        isOpen={Boolean(selectedTransaction)}
        onClose={() => setSelectedTransaction(null)}
        transaction={selectedTransaction}
      />
    </div>
  );
};
