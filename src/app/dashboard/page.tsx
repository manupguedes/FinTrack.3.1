"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { 
  Chart as ChartJS, 
  CategoryScale, 
  LinearScale, 
  Title, 
  Tooltip, 
  Legend,
  ArcElement,
  LineElement,
  PointElement,
  Filler
} from 'chart.js';
import { Line, Doughnut } from 'react-chartjs-2';
import ChartDataLabels from 'chartjs-plugin-datalabels';
import { auth } from '@/lib/firebase';
import { onAuthStateChanged, User, signOut } from 'firebase/auth';
import { toast } from 'react-hot-toast';
import { FiLogOut, FiHome, FiBarChart2, FiDollarSign, FiTrendingUp, FiCalendar } from 'react-icons/fi';

// Registrar todos os componentes do Chart.js + plugin
ChartJS.register(
  CategoryScale,
  LinearScale,
  Title,
  Tooltip,
  Legend,
  ArcElement,
  LineElement,
  PointElement,
  Filler,
  ChartDataLabels // Plugin para rótulos (usado indiretamente)
);

export default function DashboardPage() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      if (currentUser) {
        setUser(currentUser);
      } else {
        toast.error('Faça login para acessar o dashboard.');
        router.push('/auth/login');
      }
      setLoading(false);
    });
    return () => unsubscribe();
  }, [router]);

  const handleLogout = async () => {
    try {
      await signOut(auth);
      router.push('/');
    } catch (error) {
      toast.error('Erro ao sair.');
    }
  };

  // Dados simulados
  const [balance] = useState({
    income: 5200,
    expenses: 3150,
    balance: 2050
  });

  const [upcomingBills] = useState([
    { id: 1, description: "Aluguel", amount: 1500, dueDate: "05/04/2025", category: "Moradia" },
    { id: 2, description: "Energia", amount: 180, dueDate: "10/04/2025", category: "Moradia" },
    { id: 3, description: "Netflix", amount: 35, dueDate: "15/04/2025", category: "Lazer" },
    { id: 4, description: "Internet", amount: 99, dueDate: "20/04/2025", category: "Moradia" }
  ]);

  const [recentTransactions] = useState([
    { id: 1, description: "Salário", amount: 4500, date: "01/04/2025", type: "income", category: "Trabalho" },
    { id: 2, description: "Supermercado", amount: 280, date: "02/04/2025", type: "expense", category: "Alimentação" },
    { id: 3, description: "Restaurante", amount: 120, date: "03/04/2025", type: "expense", category: "Lazer" },
    { id: 4, description: "Freelance", amount: 700, date: "04/04/2025", type: "income", category: "Trabalho" },
    { id: 5, description: "Combustível", amount: 150, date: "05/04/2025", type: "expense", category: "Transporte" }
  ]);

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50">
        <div className="text-center">
          <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-teal-600 border-t-transparent"></div>
          <p className="mt-4 text-slate-600">Carregando...</p>
        </div>
      </div>
    );
  }

  if (!user) return null;

  const displayName = user.displayName || user.email?.split('@')[0] || 'Usuário';

  // Dados para gráficos
  const monthlyBalance = [1600, 2100, 1500, 2050];
  const lineChartData = {
    labels: ['Jan', 'Fev', 'Mar', 'Abr'],
    datasets: [{
      label: 'Saldo',
      data: monthlyBalance,
      borderColor: '#0d9488',
      backgroundColor: 'rgba(13, 148, 136, 0.1)',
      borderWidth: 2,
      fill: true,
      tension: 0.4,
      pointRadius: 0,
      pointHoverRadius: 6,
    }]
  };

  const doughnutChartData = {
    labels: ['Moradia', 'Alimentação', 'Transporte', 'Lazer', 'Saúde'],
    datasets: [{
      data: [1500, 680, 350, 250, 150],
      backgroundColor: ['#0d9488', '#10b981', '#f59e0b', '#8b5cf6', '#ec4899'],
      borderWidth: 0,
    }]
  };

  const lineChartOptions = {
    responsive: true,
    plugins: {
      legend: { display: false },
      tooltip: {
        callbacks: {
          label: (ctx: any) => `Saldo: R$ ${Number(ctx.parsed.y).toLocaleString('pt-BR')}`
        }
      }
    },
    scales: {
      y: { grid: { color: '#f1f5f9' } },
      x: { grid: { display: false } }
    }
  };

  const doughnutChartOptions = {
    responsive: true,
    plugins: {
      legend: {
        position: 'bottom' as const,
        labels: {
          usePointStyle: true,
          padding: 20,
          font: { size: 12 }
        }
      },
      tooltip: {
        callbacks: {
          label: (ctx: any) => {
            const label = ctx.label || '';
            const value = ctx.raw;
            return `${label}: R$ ${Number(value).toLocaleString('pt-BR')}`;
          }
        }
      },
      datalabels: {
        display: false
      }
    },
    cutout: '70%',
  };

  return (
    <div className="flex min-h-screen bg-slate-50">
      {/* Sidebar esquerda */}
      <aside className="w-64 bg-white shadow-sm flex flex-col border-r border-slate-200">
        <div className="p-6 border-b border-slate-200">
          <h1 className="text-xl font-bold text-teal-700">FinTrack</h1>
          <p className="text-xs text-slate-500 mt-1">Controle inteligente</p>
        </div>

        <nav className="flex-1 p-4 space-y-2">
          <a href="#" className="flex items-center gap-3 px-3 py-2 bg-teal-50 text-teal-700 rounded-lg font-medium">
            <FiHome />
            Dashboard
          </a>
          <a href="#" className="flex items-center gap-3 px-3 py-2 text-slate-600 hover:bg-slate-100 rounded-lg">
            <FiBarChart2 />
            Relatórios
          </a>
          <a href="#" className="flex items-center gap-3 px-3 py-2 text-slate-600 hover:bg-slate-100 rounded-lg">
            <FiDollarSign />
            Transações
          </a>
        </nav>

        <div className="p-4 border-t border-slate-200">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-teal-100 flex items-center justify-center text-teal-700 font-semibold">
              {displayName.charAt(0).toUpperCase()}
            </div>
            <div>
              <p className="font-medium text-slate-800">{displayName}</p>
              <button 
                onClick={handleLogout}
                className="flex items-center gap-1 text-sm text-rose-600 hover:text-rose-800 mt-1"
              >
                <FiLogOut size={14} /> Sair
              </button>
            </div>
          </div>
        </div>
      </aside>

      {/* Conteúdo principal */}
      <main className="flex-1 p-6 overflow-auto">
        <header className="mb-8">
          <h1 className="text-2xl font-bold text-slate-900">Olá, {displayName}!</h1>
          <p className="text-slate-600">Seu resumo financeiro atualizado.</p>
        </header>

        {/* Resumo horizontal */}
        <div className="bg-white rounded-xl p-5 mb-8 shadow-sm border border-slate-200">
          <div className="flex flex-wrap justify-between gap-6">
            <div className="text-center">
              <p className="text-slate-500 text-sm">Receitas</p>
              <p className="text-xl font-bold text-emerald-600 mt-1">R$ {balance.income.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</p>
            </div>
            <div className="text-center">
              <p className="text-slate-500 text-sm">Despesas</p>
              <p className="text-xl font-bold text-rose-600 mt-1">R$ {balance.expenses.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</p>
            </div>
            <div className="text-center">
              <p className="text-slate-500 text-sm">Saldo</p>
              <p className="text-xl font-bold text-teal-700 mt-1">R$ {balance.balance.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</p>
            </div>
          </div>
        </div>

        {/* Grid principal */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Gráfico de linha */}
          <div className="lg:col-span-2 bg-white rounded-xl p-5 shadow-sm border border-slate-200">
            <h2 className="font-semibold text-slate-800 mb-4 flex items-center gap-2">
              <FiTrendingUp className="text-teal-600" /> Evolução do Saldo
            </h2>
            <div className="h-64">
              <Line data={lineChartData} options={lineChartOptions} />
            </div>
          </div>

          {/* Gráfico de rosca — com texto centralizado corrigido */}
          <div className="bg-white rounded-xl p-5 shadow-sm border border-slate-200">
            <h2 className="font-semibold text-slate-800 mb-4">Despesas por Categoria</h2>
            <div className="relative h-64">
              <Doughnut data={doughnutChartData} options={doughnutChartOptions} />
              {/* ✅ TEXTO CENTRALIZADO CORRIGIDO */}
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <p className="text-slate-500 text-sm">Total</p>
                <p className="text-lg font-bold text-slate-800">
                  R$ {balance.expenses.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                </p>
              </div>
            </div>
          </div>

          {/* Próximas despesas */}
          <div className="bg-white rounded-xl p-5 shadow-sm border border-slate-200">
            <h2 className="font-semibold text-slate-800 mb-4 flex items-center gap-2">
              <FiCalendar className="text-rose-500" /> Próximas Despesas
            </h2>
            <div className="space-y-3 max-h-64 overflow-y-auto pr-2">
              {upcomingBills.map(bill => (
                <div key={bill.id} className="flex justify-between">
                  <div>
                    <p className="font-medium text-slate-800">{bill.description}</p>
                    <p className="text-xs text-slate-500">{bill.dueDate}</p>
                  </div>
                  <span className="text-rose-600 font-medium">R$ {bill.amount.toFixed(2)}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Transações recentes */}
          <div className="lg:col-span-2 bg-white rounded-xl p-5 shadow-sm border border-slate-200">
            <h2 className="font-semibold text-slate-800 mb-4">Transações Recentes</h2>
            <div className="space-y-3 max-h-64 overflow-y-auto pr-2">
              {recentTransactions.map(tx => (
                <div key={tx.id} className="flex justify-between items-center">
                  <div>
                    <p className="font-medium text-slate-800">{tx.description}</p>
                    <p className="text-xs text-slate-500">{tx.category} • {tx.date}</p>
                  </div>
                  <span className={`font-medium ${tx.type === 'income' ? 'text-emerald-600' : 'text-rose-600'}`}>
                    {tx.type === 'income' ? '+' : '-'} R$ {tx.amount.toFixed(2)}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}