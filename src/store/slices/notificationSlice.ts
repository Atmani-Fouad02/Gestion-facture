import { createSlice, PayloadAction } from '@reduxjs/toolkit';

interface Notification {
  id: string;
  message: string;
  type: 'success' | 'info' | 'warning' | 'error';
  read: boolean;
}

interface NotificationState {
  notifications: Notification[];
}

// Récupérer les notifications du localStorage au démarrage
const getNotificationsFromStorage = (): Notification[] => {
  const storedNotifications = localStorage.getItem('notifications');
  if (storedNotifications) {
    try {
      return JSON.parse(storedNotifications);
    } catch (e) {
      localStorage.removeItem('notifications');
      return [];
    }
  }
  return [];
};

// Fonction pour sauvegarder les notifications dans le localStorage
const saveNotificationsToStorage = (notifications: Notification[]) => {
  localStorage.setItem('notifications', JSON.stringify(notifications));
};

const initialState: NotificationState = {
  notifications: getNotificationsFromStorage(),
};

const notificationSlice = createSlice({
  name: 'notifications',
  initialState,
  reducers: {
    addNotification: (state, action: PayloadAction<Omit<Notification, 'id' | 'read'>>) => {
      const newNotification = {
        ...action.payload,
        id: Date.now().toString(),
        read: false,
      };
      state.notifications.unshift(newNotification);
      saveNotificationsToStorage(state.notifications);
    },
    markAsRead: (state, action: PayloadAction<string>) => {
      const notification = state.notifications.find(n => n.id === action.payload);
      if (notification) {
        notification.read = true;
        saveNotificationsToStorage(state.notifications);
      }
    },
    clearAllNotifications: (state) => {
      state.notifications = [];
      saveNotificationsToStorage([]);
    },
  },
});

export const { addNotification, markAsRead, clearAllNotifications } = notificationSlice.actions;
export default notificationSlice.reducer;