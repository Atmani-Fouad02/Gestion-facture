import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { createAsyncThunk } from '@reduxjs/toolkit';
import { RootState } from '../../store';
import { getDatabase, ref, set } from 'firebase/database';

export interface InvoiceItem {
  description: string;
  quantity: number;
  unit: string;
  price: number;
  tvaRate?: number;
}

interface CompanyInfo {
  name: string;
  address: string;
  city: string;
  postalCode: string;
  phone: string;
  email: string;
  taxId: string;
}

export interface Invoice {
  id: string;
  customerName: string;
  object: string;
  amount: number;
  subtotal: number;
  tva: number;
  tvaRate: number;
  status: 'paid' | 'pending' | 'cancelled';
  date: string;
  customerAddress?: string;
  items: InvoiceItem[];
  companyInfo: CompanyInfo;
}

interface InvoiceState {
  invoices: Invoice[];
  loading: boolean;
}

// Récupérer les factures du localStorage au démarrage
const getInvoicesFromStorage = (): Invoice[] => {
  try {
    const storedInvoices = localStorage.getItem('invoices');
    if (storedInvoices) {
      return JSON.parse(storedInvoices);
    }
  } catch (e) {
    console.error('Erreur lors de la récupération des factures:', e);
    localStorage.removeItem('invoices');
  }
  return [];
};

// Fonction pour sauvegarder les factures dans le localStorage
const saveInvoicesToStorage = (invoices: Invoice[]) => {
  try {
    localStorage.setItem('invoices', JSON.stringify(invoices));
    console.log('Factures sauvegardées:', invoices.length);
  } catch (e) {
    console.error('Erreur lors de la sauvegarde des factures:', e);
  }
};

const initialState: InvoiceState = {
  invoices: getInvoicesFromStorage(),
  loading: false,
};

const invoiceSlice = createSlice({
  name: 'invoices',
  initialState,
  reducers: {
    setInvoices: (state, action: PayloadAction<Invoice[]>) => {
      state.invoices = action.payload;
      saveInvoicesToStorage(action.payload);
    },
    addInvoice: (state, action: PayloadAction<Invoice>) => {
      state.invoices.push(action.payload);
      saveInvoicesToStorage(state.invoices);
    },
    updateInvoiceStatus: (state, action: PayloadAction<{ id: string; status: 'paid' | 'pending' | 'cancelled' }>) => {
      const { id, status } = action.payload;
      
      // Créer un nouvel array complètement immutable
      const updatedInvoices = state.invoices.map(invoice => 
        invoice.id === id 
          ? { ...invoice, status } 
          : invoice
      );
      
      // Assigner le nouvel array
      state.invoices = updatedInvoices;
      
      // Sauvegarder dans le localStorage
      saveInvoicesToStorage(updatedInvoices);
    },
    updateInvoice: (state, action: PayloadAction<Invoice>) => {
      const updatedInvoice = action.payload;
      const invoiceIndex = state.invoices.findIndex(inv => inv.id === updatedInvoice.id);
      
      if (invoiceIndex !== -1) {
        // Créer un nouveau tableau d'invoices avec l'invoice mise à jour
        const newInvoices = [
          ...state.invoices.slice(0, invoiceIndex),
          updatedInvoice,
          ...state.invoices.slice(invoiceIndex + 1)
        ];
        
        // Mettre à jour l'état avec le nouveau tableau
        state.invoices = newInvoices;
        
        // Sauvegarder dans le localStorage
        saveInvoicesToStorage(newInvoices);
      } else {
        console.warn('Tentative de mise à jour d\'une facture inexistante avec ID:', updatedInvoice.id);
      }
    },
    removeInvoice: (state, action: PayloadAction<string>) => {
      state.invoices = state.invoices.filter(inv => inv.id !== action.payload);
      saveInvoicesToStorage(state.invoices);
    },
  },
});

// Export des actions à l'exception de addInvoice qui sera redéfinie
const { addInvoice: addInvoiceAction, ...otherActions } = invoiceSlice.actions;
export const { setInvoices, updateInvoiceStatus, updateInvoice, removeInvoice } = otherActions;

// Fonctions pour calculer les montants
const calculateSubtotal = (items: InvoiceItem[]) => {
  return items.reduce((total, item) => total + (item.quantity * item.price), 0);
};

const calculateTVA = (subtotal: number, tvaRate: number) => {
  return subtotal * (tvaRate / 100);
};

// Redéfinition de addInvoice comme thunk action
export const addInvoice = (newInvoiceData: Invoice) => (dispatch: any, getState: any) => {
  try {
    const state = getState();
    
    // Générer un numéro de facture basé sur la date et un compteur
    const today = new Date();
    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, '0');
    
    // Trouver le dernier numéro de séquence pour cette période
    const datePrefix = `${year}-${month}`;
    let sequenceNumber = 300; // Commence à 300
    
    // Rechercher le dernier numéro de séquence
    const existingInvoices = state.invoices.invoices;
    const matchingInvoices = existingInvoices.filter((inv: Invoice) => inv.id.startsWith(datePrefix));
    
    if (matchingInvoices.length > 0) {
      // Trier pour trouver le plus grand numéro de séquence
      const lastInvoice = [...matchingInvoices].sort((a, b) => {
        const seqA = parseInt(a.id.split('-')[2] || '0');
        const seqB = parseInt(b.id.split('-')[2] || '0');
        return seqB - seqA;
      })[0];
      
      if (lastInvoice && lastInvoice.id.split('-')[2]) {
        const lastSequence = parseInt(lastInvoice.id.split('-')[2]);
        if (!isNaN(lastSequence) && lastSequence >= 300) {
          sequenceNumber = lastSequence + 1;
        }
      }
    }
    
    const newId = `${datePrefix}-${sequenceNumber}`;
    
    // Mettre à jour avec le nouvel ID
    const newInvoice = {
      ...newInvoiceData,
      id: newId
    };
    
    // Dispatch l'action au reducer
    dispatch(addInvoiceAction(newInvoice));
    
    return newInvoice;
  } catch (error) {
    console.error('Erreur lors de l\'ajout de la facture:', error);
    throw error;
  }
};

export default invoiceSlice.reducer;