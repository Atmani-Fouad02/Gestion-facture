import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { User } from '../../services/mock-api';

// Interface pour l'état de l'authentification
interface AuthState {
  isAuthenticated: boolean;
  user: User | null;
  token: string | null;
}

// État initial
const initialState: AuthState = {
  isAuthenticated: false,
  user: null,
  token: localStorage.getItem('auth_token')
};

// Définition du slice
const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    // Action de connexion
    login: (state, action: PayloadAction<{ user: User, token?: string }>) => {
      state.isAuthenticated = true;
      state.user = action.payload.user;
      if (action.payload.token) {
        state.token = action.payload.token;
      }
    },
    
    // Action de déconnexion
    logout: (state) => {
      state.isAuthenticated = false;
      state.user = null;
      state.token = null;
      localStorage.removeItem('auth_token');
      localStorage.removeItem('user');
    },
    
    // Action de mise à jour du profil utilisateur
    updateProfile: (state, action: PayloadAction<Partial<User>>) => {
      if (state.user) {
        state.user = { ...state.user, ...action.payload };
      }
    }
  }
});

// Export des actions
export const { login, logout, updateProfile } = authSlice.actions;

// Export du reducer
export default authSlice.reducer;