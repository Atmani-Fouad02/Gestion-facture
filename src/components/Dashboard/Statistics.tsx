import { useSelector } from 'react-redux';
import { RootState } from '../../store/store';
import { Line, Doughnut } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
} from 'chart.js';
import { format, startOfWeek, eachDayOfInterval, addDays } from 'date-fns';
import { fr } from 'date-fns/locale';
import { ArrowUpRight, ArrowDownRight, Coins, FileCheck, FileX,  Ban } from 'lucide-react';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  ArcElement
);

const Statistics = () => {
  const invoices = useSelector((state: RootState) => state.invoices.invoices);

  // Calcul des statistiques
  const totalAmount = invoices.reduce((sum, inv) => sum + inv.amount, 0);
  const paidInvoices = invoices.filter(inv => inv.status === 'paid');
  const pendingInvoices = invoices.filter(inv => inv.status === 'pending');
  const cancelledInvoices = invoices.filter(inv => inv.status === 'cancelled');
  const paidAmount = paidInvoices.reduce((sum, inv) => sum + inv.amount, 0);
  const pendingAmount = pendingInvoices.reduce((sum, inv) => sum + inv.amount, 0);
  const cancelledAmount = cancelledInvoices.reduce((sum, inv) => sum + inv.amount, 0);

  // Données pour le graphique linéaire (derniers 7 jours)
  const startOfWeekDate = startOfWeek(new Date(), { weekStartsOn: 1 });
  const weekDays = eachDayOfInterval({
    start: startOfWeekDate,
    end: addDays(startOfWeekDate, 6),
  });

  const weeklyData = weekDays.map(day => {
    const dayInvoices = invoices.filter(inv => 
      format(new Date(inv.date), 'yyyy-MM-dd') === format(day, 'yyyy-MM-dd')
    );
    return dayInvoices.reduce((sum, inv) => sum + inv.amount, 0);
  });

  const lineChartData = {
    labels: weekDays.map(day => format(day, 'EEE', { locale: fr })),
    datasets: [
      {
        label: 'Montant des factures',
        data: weeklyData,
        borderColor: 'rgb(79, 70, 229)',
        backgroundColor: 'rgba(79, 70, 229, 0.1)',
        tension: 0.4,
      },
    ],
  };

  const doughnutData = {
    labels: ['Payées', 'En attente', 'Annulées'],
    datasets: [
      {
        data: [paidInvoices.length, pendingInvoices.length, cancelledInvoices.length],
        backgroundColor: ['rgb(34, 197, 94)', 'rgb(234, 179, 8)', 'rgb(239, 68, 68)'],
      },
    ],
  };

  const formatAmount = (amount: number) => {
    return new Intl.NumberFormat('fr-MA', { 
      style: 'currency', 
      currency: 'MAD',
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    }).format(amount);
  };

  return (
    <div className="space-y-6">
      {/* Cartes de statistiques */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500 mb-1">Total des factures</p>
              <p className="text-2xl font-bold">
                {formatAmount(totalAmount)}
              </p>
            </div>
            <div className="h-12 w-12 bg-indigo-100 rounded-full flex items-center justify-center">
              <Coins className="h-6 w-6 text-indigo-600" />
            </div>
          </div>
          <div className="mt-4 flex items-center text-sm">
            <ArrowUpRight className="h-4 w-4 text-green-500 mr-1" />
            <span className="text-green-500 font-medium">+12%</span>
            <span className="text-gray-500 ml-2">Le mois précédent</span>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500 mb-1">Factures payées</p>
              <p className="text-2xl font-bold">
                {formatAmount(paidAmount)}
              </p>
            </div>
            <div className="h-12 w-12 bg-green-100 rounded-full flex items-center justify-center">
              <FileCheck className="h-6 w-6 text-green-600" />
            </div>
          </div>
          <div className="mt-4 flex items-center text-sm">
            <ArrowUpRight className="h-4 w-4 text-green-500 mr-1" />
            <span className="text-green-500 font-medium">{paidInvoices.length} factures</span>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500 mb-1">En attente</p>
              <p className="text-2xl font-bold">
                {formatAmount(pendingAmount)}
              </p>
            </div>
            <div className="h-12 w-12 bg-yellow-100 rounded-full flex items-center justify-center">
              <FileX className="h-6 w-6 text-yellow-600" />
            </div>
          </div>
          <div className="mt-4 flex items-center text-sm">
            <ArrowDownRight className="h-4 w-4 text-yellow-500 mr-1" />
            <span className="text-yellow-500 font-medium">{pendingInvoices.length} factures</span>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500 mb-1">Annulées</p>
              <p className="text-2xl font-bold">
                {formatAmount(cancelledAmount)}
              </p>
            </div>
            <div className="h-12 w-12 bg-red-100 rounded-full flex items-center justify-center">
              <Ban className="h-6 w-6 text-red-600" />
            </div>
          </div>
          <div className="mt-4 flex items-center text-sm">
            <span className="text-red-500 font-medium">{cancelledInvoices.length} factures</span>
          </div>
        </div>
      </div>

      {/* Graphiques */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="text-lg font-medium text-gray-900 mb-4">Évolution hebdomadaire</h3>
          <Line data={lineChartData} options={{
            responsive: true,
            plugins: {
              legend: {
                display: false,
              },
            },
            scales: {
              y: {
                beginAtZero: true,
                ticks: {
                  callback: (value) => formatAmount(Number(value)),
                },
              },
            },
          }} />
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="text-lg font-medium text-gray-900 mb-4">Répartition des factures</h3>
          <div className="h-[300px] flex items-center justify-center">
            <Doughnut data={doughnutData} options={{
              responsive: true,
              plugins: {
                legend: {
                  position: 'bottom',
                },
              },
              cutout: '70%',
            }} />
          </div>
        </div>
      </div>

      {/* Indicateurs de performance */}
      <div className="bg-white rounded-lg shadow p-6">
        <h3 className="text-lg font-medium text-gray-900 mb-4">Indicateurs de performance</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="p-4 border border-gray-200 rounded-lg">
            <p className="text-sm text-gray-500 mb-1">Taux de conversion</p>
            <p className="text-2xl font-bold text-green-600">
              {invoices.length ? Math.round((paidInvoices.length / invoices.length) * 100) : 0}%
            </p>
            <p className="text-xs text-gray-500 mt-2">Factures payées / Total des factures</p>
          </div>
          
          <div className="p-4 border border-gray-200 rounded-lg">
            <p className="text-sm text-gray-500 mb-1">Taux d'annulation</p>
            <p className="text-2xl font-bold text-red-600">
              {invoices.length ? Math.round((cancelledInvoices.length / invoices.length) * 100) : 0}%
            </p>
            <p className="text-xs text-gray-500 mt-2">Factures annulées / Total des factures</p>
          </div>
          
          <div className="p-4 border border-gray-200 rounded-lg">
            <p className="text-sm text-gray-500 mb-1">Montant moyen</p>
            <p className="text-2xl font-bold text-indigo-600">
              {formatAmount(invoices.length ? totalAmount / invoices.length : 0)}
            </p>
            <p className="text-xs text-gray-500 mt-2">Total des factures / Nombre de factures</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Statistics;