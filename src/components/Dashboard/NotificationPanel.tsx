import React, { useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { RootState } from '../../store/store';
import { markAsRead, addNotification, clearAllNotifications } from '../../store/slices/notificationSlice';
import { Bell, CheckCircle, AlertCircle, Info, Trash2 } from 'lucide-react';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';
import { toast } from 'react-toastify';

// fonction pour le composant notif
const NotificationPanel = () => {
  const dispatch = useDispatch();
  const notifications = useSelector((state: RootState) => state.notifications.notifications);

  // Ajouter une notification de bienvenue au centre de notification si aucune notification n'existe
  useEffect(() => {
    if (notifications.length === 0) {
      dispatch(
        addNotification({
          message: 'Bienvenue dans votre centre de notifications',
          type: 'info',
        })
      );
    }
  }, [dispatch, notifications.length]);
  
  // Fonction qui renvoie une icône en fonction du type de notification
  const getIcon = (type: string) => {
    switch (type) {
      case 'success':
        return <CheckCircle className="h-5 w-5 text-green-500" />;
      case 'warning':
        return <AlertCircle className="h-5 w-5 text-yellow-500" />;
      case 'error':
        return <AlertCircle className="h-5 w-5 text-red-500" />;
      default:
        return <Info className="h-5 w-5 text-blue-500" />;
    }
  };
  
  // fonction pour Gerer les Clics sur les Notifications
  const handleNotificationClick = (id: string) => {
    dispatch(markAsRead(id));
  };
  
  // fonction pour Effacer les Notifications
  const handleClearAllNotifications = () => {
    dispatch(clearAllNotifications());
    toast.info('Toutes les notifications ont été effacées');
  };

  return (
    <div className="bg-white shadow rounded-lg overflow-hidden">
      <div className="p-4 border-b border-gray-200">
        <div className="flex items-center justify-between">
          <div className="flex items-center">
            <Bell className="h-5 w-5 text-gray-400" />
            <h2 className="ml-2 text-lg font-medium text-gray-900">Notifications</h2>
          </div>
          <div className="flex items-center">
            {notifications.length > 0 && (
              <button
                onClick={handleClearAllNotifications}
                className="flex items-center text-sm text-red-600 hover:text-red-800 transition-colors"
                title="Effacer toutes les notifications"
              >
                <Trash2 className="h-4 w-4 mr-1" />
                Effacer tout
              </button>
            )}
            <div className="relative ml-4">
              {notifications.filter(n => !n.read).length > 0 && (
                <span className="absolute top-0 right-0 -mt-1 -mr-1 px-2 py-1 text-xs font-bold rounded-full bg-red-500 text-white">
                  {notifications.filter(n => !n.read).length}
                </span>
              )}
            </div>
          </div>
        </div>
      </div>
      
      <div className="divide-y divide-gray-200 max-h-[600px] overflow-y-auto">
        {notifications.length > 0 ? (
          notifications.map((notification) => (
            <div
              key={notification.id}
              className={`p-4 hover:bg-gray-50 cursor-pointer transition-colors duration-150 ${
                notification.read ? 'bg-white' : 'bg-blue-50'
              }`}
              onClick={() => handleNotificationClick(notification.id)}
            >
              <div className="flex items-start">
                <div className="flex-shrink-0">
                  {getIcon(notification.type)}
                </div>
                <div className="ml-3 flex-1">
                  <p className={`text-sm ${notification.read ? 'text-gray-600' : 'text-gray-900 font-medium'}`}>
                    {notification.message}
                  </p>
                  <p className="mt-1 text-xs text-gray-500">
                    {format(new Date(parseInt(notification.id)), 'PPp', { locale: fr })}
                  </p>
                </div>
              </div>
            </div>
          ))
        ) : (
          <div className="p-4 text-center text-gray-500">
            <Bell className="h-8 w-8 mx-auto mb-2 text-gray-400" />
            <p className="text-sm">Aucune notification</p>
          </div>
        )}
      </div>
      
      {/* Résumé des notifications */}
      {notifications.length > 0 && (
        <div className="p-4 bg-gray-50 border-t border-gray-200">
          <div className="flex justify-between items-center text-sm text-gray-600">
            <span>Total: {notifications.length}</span>
            <span>Non lues: {notifications.filter(n => !n.read).length}</span>
          </div>
        </div>
      )}
    </div>
  );
};

export default NotificationPanel;