import React, { useState, useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { RootState } from '../../store/store';
import { logout } from '../../store/slices/authSlice';
import { addNotification } from '../../store/slices/notificationSlice';
import InvoiceList from './InvoiceList';
import NotificationPanel from './NotificationPanel';
import { Layout, LogOut, LayoutDashboard, FileText, Bell, PieChart } from 'lucide-react';
import { toast } from 'react-toastify';
import NewInvoiceModal from './NewInvoiceModal';
import Statistics from './Statistics';
import { authService } from '../../services/api';

const Dashboard = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const user = useSelector((state: RootState) => state.auth.user);
  const notifications = useSelector((state: RootState) => state.notifications.notifications);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [activeTab, setActiveTab] = useState('dashboard');

  // Calcule le nombre de notifications non lues
  const unreadNotificationsCount = notifications.filter(n => !n.read).length;

  // useEffect pour afficher une notification de bienvenue au montage du composant
  useEffect(() => {
    dispatch(
      addNotification({
        message: `Bienvenue sur votre tableau de bord, ${user?.name}!`,
        type: 'info',
      })
    );
  }, [dispatch, user?.name]);
  
  // Une fonction pour gérer la déconnexion de l'utilisateur
  const handleLogout = () => {
    dispatch(logout());
    toast.info('Déconnexion réussie');
    navigate('/login');
  };
  
  // Fonction pour obtenir le titre de la page en fonction de l'onglet actif
  const getPageTitle = () => {
    switch (activeTab) {
      case 'dashboard':
        return 'Tableau de bord';
      case 'invoices':
        return 'Gestion des factures';
      case 'notifications':
        return 'Centre de notifications';
      default:
        return 'Tableau de bord';
    }
  };

  // Fonction pour rendre le contenu principal en fonction de l'onglet actif
  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard':
        return <Statistics />;
      case 'invoices':
        return <InvoiceList />;
      case 'notifications':
        return <NotificationPanel />;
      default:
        return <Statistics />;
    }
  };

  // Un composant interne pour les liens de navigation de la sidebar
  const NavLink = ({ icon: Icon, text, id, badge }: { icon: any; text: string; id: string; badge?: number }) => (
    <button
      onClick={() => setActiveTab(id)}
      className={`flex items-center w-full px-4 py-3 text-left transition-colors duration-200 ${
        activeTab === id
          ? 'bg-indigo-50 text-indigo-700 border-r-4 border-indigo-700'
          : 'text-gray-600 hover:bg-gray-50'
      }`}
    >
      <div className="relative">
        <Icon className="h-5 w-5 mr-3" />
        {badge ? (
          <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs font-bold rounded-full h-4 w-4 flex items-center justify-center">
            {badge > 9 ? '9+' : badge}
          </span>
        ) : null}
      </div>
      <span className="font-medium">{text}</span>
    </button>
  );
 
  // La fonction pour créer une notification de test
  const createTestNotification = () => {
    dispatch(
      addNotification({
        message: "Nouvelle notification de test",
        type: 'success',
      })
    );
    toast.success('Notification créée');
  };

  // Le rendudu site
  return (
    <div className="min-h-screen bg-gray-50 flex">
      {/* Sidebar */}
      <div className="w-64 bg-white shadow-lg">
        <div className="p-4 border-b border-gray-200">
          <div className="flex items-center">
            <Layout className="h-8 w-8 text-indigo-600" />
            <span className="ml-2 text-lg font-semibold text-gray-900">
              ADMINISTRATEUR
            </span>
          </div>
        </div>
        
        <div className="py-4">
          <NavLink icon={LayoutDashboard} text="Tableau de bord" id="dashboard" />
          <NavLink icon={FileText} text="Factures" id="invoices" />
          <NavLink 
            icon={Bell} 
            text="Notifications" 
            id="notifications" 
            badge={unreadNotificationsCount} 
          />
        </div>

        <div className="absolute bottom-0 w-64 border-t border-gray-200">
          <div className="p-4">
            <div className="flex items-center mb-4">
              <div className="w-8 h-8 bg-indigo-100 rounded-full flex items-center justify-center">
                <span className="text-indigo-600 font-semibold">
                  {user?.name?.[0]?.toUpperCase()}
                </span>
              </div>
              <div className="ml-3">
                <p className="text-sm font-medium text-gray-900">{user?.name}</p>
                <p className="text-xs text-gray-500">{user?.email}</p>
              </div>
            </div>
            <button
              onClick={handleLogout}
              className="flex items-center w-full px-3 py-2 text-sm text-red-600 hover:bg-red-50 rounded-md transition-colors duration-200"
            >
              <LogOut className="h-4 w-4 mr-2" />
              Déconnexion
            </button>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 overflow-auto">
        <header className="bg-white shadow-sm">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
            <div className="flex justify-between items-center">
              <h1 className="text-2xl font-bold text-gray-900">
                {getPageTitle()}
              </h1>
              <div>
                {activeTab === 'invoices' && (
                  <button
                    onClick={() => setIsModalOpen(true)}
                    className="flex items-center px-4 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700 transition-colors duration-200"
                  >
                    <PieChart className="h-5 w-5 mr-2" />
                    Nouvelle Facture
                  </button>
                )}
                {activeTab === 'notifications' && (
                  <button
                    onClick={createTestNotification}
                    className="flex items-center px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 transition-colors duration-200"
                  >
                    <Bell className="h-5 w-5 mr-2" />
                    Créer notification test
                  </button>
                )}
              </div>
            </div>
          </div>
        </header>

        <main className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
          {renderContent()}
        </main>
      </div>

      <NewInvoiceModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} />
    </div>
  );
};

export default Dashboard;