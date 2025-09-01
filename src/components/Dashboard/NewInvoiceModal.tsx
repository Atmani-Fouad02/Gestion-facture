import React, { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { XCircle, PlusCircle,  User, Building } from 'lucide-react';
import { useDispatch } from 'react-redux';
import { addInvoice } from '../../store/slices/invoiceSlice';
import { v4 as uuidv4 } from 'uuid';
import { addNotification } from '../../store/slices/notificationSlice';
import { toast } from 'react-toastify';
import Portal from '../Portal';
import { AppDispatch } from '../../store/store';
//import CompanyLogo from '../CompanyLogo';

interface InvoiceItem {
  description: string;
  quantity: number;
  unit: string;
  price: number;
  tvaRate: number;
}

interface InvoiceFormInputs {
  customerName: string;
  customerAddress: string;
  object: string;
  items: InvoiceItem[];
  tvaRate: number;
  companyInfo: {
    name: string;
    address: string;
    city: string;
    postalCode: string;
    phone: string;
    email: string;
    taxId: string;
  };
}

const TVA_OPTIONS = [
  { value: 0, label: "0% - Pas de TVA" },
  { value: 5.5, label: "5.5% - Taux réduit" },
  { value: 10, label: "10% - Taux intermédiaire" },
  { value: 13, label: "20% - Taux normal" },
  { value: 20, label: "20% - Taux normal" },
  { value: 21, label: "21% - Taux majoré" }
];

const UNIT_OPTIONS = [
  { value: "unité", label: "Unité" },
  { value: "h", label: "Heure" },
  { value: "j", label: "Jour" },
  { value: "kg", label: "Kilogramme" },
  { value: "m", label: "Mètre" },
  { value: "m²", label: "Mètre carré" },
  { value: "m³", label: "Mètre cube" },
  { value: "L", label: "Litre" },
  { value: "lot", label: "Lot" }
];

const DEFAULT_COMPANY_INFO = {
  name: "YONETWORK",
  address: "Imm mimouza 20,Avidrissi 2 7ème",
  city: "Meknès",
  postalCode: "20000",
  phone: "06 12 34 56 78",
  email: "contact@younetwork.ma",
  taxId: "0532141368",
  logo: null
};

interface NewInvoiceModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const NewInvoiceModal: React.FC<NewInvoiceModalProps> = ({ isOpen, onClose }) => {
  const dispatch = useDispatch<AppDispatch>();
 // const [openPanel, setOpenPanel] = useState<string | null>('invoiceInfo');
  const [items, setItems] = useState<InvoiceItem[]>([
    { description: '', quantity: 1, unit: 'unité', price: 0, tvaRate: 20 }
  ]);
  //const [selectedTVARate, setSelectedTVARate] = useState(20);
  
  const { register, handleSubmit, reset, formState: { errors } } = useForm<InvoiceFormInputs>({
    defaultValues: {
      customerName: '',
      customerAddress: '',
      object: '',
      items: [{ description: '', quantity: 1, unit: 'unité', price: 0, tvaRate: 20 }],
      tvaRate: 20, // Taux normal par défaut
      companyInfo: DEFAULT_COMPANY_INFO
    }
  });

  //le hook qui éinitialiser le formulaire lorsque la fenêtre modale est ouverte/fermée
  useEffect(() => {
    if (isOpen) {
      reset({
        customerName: '',
        customerAddress: '',
        object: '',
        items: [],
        tvaRate: 20,
        companyInfo: DEFAULT_COMPANY_INFO
      });
      setItems([{ description: '', quantity: 1, unit: 'unité', price: 0, tvaRate: 20 }]);
    }
  }, [isOpen, reset]);

  const calculateSubtotal = () => {
    return items.reduce((total, item) => total + (item.quantity * item.price), 0);
  };

  const calculateTVA = () => {
    return items.reduce((total, item) => {
      return total + (item.quantity * item.price * (item.tvaRate / 100));
    }, 0);
  };

  const calculateTotal = (subtotal: number, tva: number) => {
    return subtotal + tva;
  };

  const onSubmit = (data: InvoiceFormInputs) => {
    const subtotal = calculateSubtotal();
    const tva = calculateTVA();
    const total = calculateTotal(subtotal, tva);
    
    // Calculer le taux de TVA moyen pondéré pour l'affichage
    const weightedTvaRate = items.reduce((acc, item) => {
      const itemTotal = item.quantity * item.price;
      return acc + (itemTotal * item.tvaRate);
    }, 0) / subtotal || 0;

    const newInvoice = {
      // ID temporaire qui sera remplacé par le système de numérotation basé sur la date
      id: uuidv4(),
      customerName: data.customerName,
      customerAddress: data.customerAddress,
      object: data.object,
      amount: total,
      subtotal,
      tva,
      tvaRate: parseFloat(weightedTvaRate.toFixed(2)),
      status: 'pending' as const,
      date: new Date().toISOString(),
      items: items.filter(item => item.description.trim() !== ''),
      companyInfo: {
        ...data.companyInfo,
        logo: null
      }
    };
    
    // Ajouter la facture au store Redux
    dispatch(addInvoice(newInvoice));
    
    dispatch(addNotification({
      message: 'Nouvelle facture ajoutée',
      type: 'success'
    }));
    toast.success('Facture créée avec succès');
    onClose();
  };

  const addItem = () => {
    setItems([...items, { description: '', quantity: 1, unit: 'unité', price: 0, tvaRate: 20 }]);
  };

  const removeItem = (index: number) => {
    const updatedItems = [...items];
    updatedItems.splice(index, 1);
    setItems(updatedItems);
  };

  const updateItem = (index: number, field: keyof InvoiceItem, value: string | number) => {
    const updatedItems = [...items];
    updatedItems[index] = { 
      ...updatedItems[index], 
      [field]: field === 'description' || field === 'unit' ? value : Number(value) 
    };
    setItems(updatedItems);
  };

  if (!isOpen) {
    return null;
  }

  const subtotal = calculateSubtotal();
  //const tvaRate = control._formValues.tvaRate || 20;
  const tva = calculateTVA();
  const total = calculateTotal(subtotal, tva);

  const formatAmount = (amount: number) => {
    return new Intl.NumberFormat('fr-MA', { 
      style: 'currency', 
      currency: 'MAD',
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    }).format(amount);
  };

  return (
    <Portal>
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
        <div className="bg-white rounded-lg shadow-xl w-full max-w-3xl max-h-[90vh] overflow-y-auto">
          <div className="p-6">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-semibold text-gray-800">Nouvelle Facture</h2>
          <button
            onClick={onClose}
                className="text-gray-500 hover:text-gray-700 transition-colors"
          >
                <XCircle className="h-6 w-6" />
          </button>
        </div>

            <form onSubmit={handleSubmit(onSubmit)}>
              {/* Client Information */}
              <div className="mb-6 p-4 bg-gray-50 rounded-lg">
                <div className="flex items-center mb-4">
                  <User className="h-5 w-5 text-indigo-600 mr-2" />
                  <h3 className="text-lg font-medium text-gray-800">Informations du client</h3>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Nom du client
            </label>
            <input
                      {...register('customerName', { required: 'Le nom du client est requis' })}
                      className="w-full p-2 border border-gray-300 rounded-md focus:ring-indigo-500 focus:border-indigo-500 transition-all"
                      placeholder="Nom du client ou de la société"
            />
            {errors.customerName && (
                      <p className="text-red-500 text-xs mt-1">{errors.customerName.message}</p>
                    )}
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Objet
                    </label>
                    <input 
                      {...register('object', { required: 'L\'objet de la facture est requis' })}
                      className="w-full p-2 border border-gray-300 rounded-md focus:ring-indigo-500 focus:border-indigo-500 transition-all"
                      placeholder="Prestation de services, vente de produits, etc."
                    /> 
                    {errors.object && (
                      <p className="text-red-500 text-xs mt-1">{errors.object.message}</p>
                    )}
                  </div>
                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Adresse du client
                    </label>
                    <textarea
                      {...register('customerAddress')}
                      className="w-full p-2 border border-gray-300 rounded-md focus:ring-indigo-500 focus:border-indigo-500 transition-all"
                      placeholder="Adresse complète du client (optionnelle)"
                      rows={2}
                    />
                  </div>
                </div>
              </div>

              {/* Company Information */}
              <div className="mb-6 p-4 bg-blue-50 rounded-lg">
                <div className="flex items-center mb-4">
                  <Building className="h-5 w-5 text-indigo-600 mr-2" />
                  <h3 className="text-lg font-medium text-gray-800">Informations de l'entreprise</h3>
          </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Nom de l'entreprise
                    </label>
                    <input
                      {...register('companyInfo.name', { required: 'Le nom de l\'entreprise est requis' })}
                      className="w-full p-2 border border-gray-300 rounded-md focus:ring-indigo-500 focus:border-indigo-500 transition-all"
                      placeholder="Nom de votre entreprise"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Téléphone
                    </label>
                    <input
                      {...register('companyInfo.phone')}
                      className="w-full p-2 border border-gray-300 rounded-md focus:ring-indigo-500 focus:border-indigo-500 transition-all"
                      placeholder="Numéro de téléphone"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Adresse
                    </label>
                    <input
                      {...register('companyInfo.address')}
                      className="w-full p-2 border border-gray-300 rounded-md focus:ring-indigo-500 focus:border-indigo-500 transition-all"
                      placeholder="Adresse de l'entreprise"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Ville
                    </label>
                    <input
                      {...register('companyInfo.city')}
                      className="w-full p-2 border border-gray-300 rounded-md focus:ring-indigo-500 focus:border-indigo-500 transition-all"
                      placeholder="Ville"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Code postal
                    </label>
                    <input
                      {...register('companyInfo.postalCode')}
                      className="w-full p-2 border border-gray-300 rounded-md focus:ring-indigo-500 focus:border-indigo-500 transition-all"
                      placeholder="Code postal"
                    />
                  </div>
          <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Email
            </label>
            <input
                      {...register('companyInfo.email', {
                        pattern: {
                          value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                          message: 'Adresse email invalide'
                        }
                      })}
                      className="w-full p-2 border border-gray-300 rounded-md focus:ring-indigo-500 focus:border-indigo-500 transition-all"
                      placeholder="Email de contact"
                    />
                    {errors.companyInfo?.email && (
                      <p className="text-red-500 text-xs mt-1">{errors.companyInfo.email.message}</p>
                    )}
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      N° Fiscal
                    </label>
                    <input
                      {...register('companyInfo.taxId')}
                      className="w-full p-2 border border-gray-300 rounded-md focus:ring-indigo-500 focus:border-indigo-500 transition-all"
                      placeholder="Numéro fiscal ou identifiant fiscal"
                    />
                  </div>
                </div>
              </div>

              {/* Products */}
              <div className="mb-6 p-4 bg-gray-50 rounded-lg">
                <div className="flex justify-between items-center mb-4">
                  <h3 className="text-lg font-medium text-gray-800">Produits</h3>
                  <button
                    type="button"
                    onClick={addItem}
                    className="flex items-center justify-center text-sm text-indigo-600 hover:text-indigo-800 transition-colors"
                  >
                    <PlusCircle className="h-5 w-5 mr-1" />
                    Ajouter un produit
                  </button>
          </div>

                {items.map((item, index) => (
                  <div key={index} className="flex flex-wrap mb-4 pb-4 border-b border-gray-200">
                    <div className="w-full md:w-4/12 pr-2 mb-2 md:mb-0">
                      <label className="block text-sm font-medium text-gray-700 mb-1">
              Description
            </label>
            <input
                        value={item.description}
                        onChange={(e) => updateItem(index, 'description', e.target.value)}
                        className="w-full p-2 border border-gray-300 rounded-md focus:ring-indigo-500 focus:border-indigo-500 transition-all"
                        placeholder="Description du produit ou service"
                      />
          </div>
                    <div className="w-full md:w-1/12 px-1 mb-2 md:mb-0">
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Qté
              </label>
              <input
                type="number"
                        min="1"
                        step="1"
                        value={item.quantity}
                        onChange={(e) => updateItem(index, 'quantity', e.target.value)}
                        className="w-full p-2 border border-gray-300 rounded-md focus:ring-indigo-500 focus:border-indigo-500 transition-all"
                      />
                    </div>
                    <div className="w-full md:w-2/12 px-1 mb-2 md:mb-0">
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Unité
                      </label>
                      <select
                        value={item.unit}
                        onChange={(e) => updateItem(index, 'unit', e.target.value)}
                        className="w-full p-2 border border-gray-300 rounded-md focus:ring-indigo-500 focus:border-indigo-500 transition-all"
                      >
                        {UNIT_OPTIONS.map(option => (
                          <option key={option.value} value={option.value}>
                            {option.label}
                          </option>
                        ))}
                      </select>
            </div>
                    <div className="w-full md:w-2/12 px-1 mb-2 md:mb-0">
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Prix (MAD)
              </label>
              <input
                type="number"
                        min="0"
                        step="0.01"
                        value={item.price}
                        onChange={(e) => updateItem(index, 'price', e.target.value)}
                        className="w-full p-2 border border-gray-300 rounded-md focus:ring-indigo-500 focus:border-indigo-500 transition-all"
                      />
                    </div>
                    <div className="w-full md:w-2/12 px-1 mb-2 md:mb-0">
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        TVA (%)
                      </label>
                      <select
                        value={item.tvaRate}
                        onChange={(e) => updateItem(index, 'tvaRate', e.target.value)}
                        className="w-full p-2 border border-gray-300 rounded-md focus:ring-indigo-500 focus:border-indigo-500 transition-all"
                      >
                        {TVA_OPTIONS.map(option => (
                          <option key={option.value} value={option.value}>
                            {option.value}%
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="w-full md:w-1/12 pl-2 flex items-end">
                      {items.length > 1 && (
                        <button
                          type="button"
                          onClick={() => removeItem(index)}
                          className="p-2 text-red-500 hover:text-red-700 transition-colors"
                        >
                          <XCircle className="h-5 w-5" />
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>

              {/* TVA and Total */}
              <div className="mb-6 p-4 bg-gray-50 rounded-lg">
                <div className="border-t border-gray-200 pt-4 space-y-2">
                  <div className="flex justify-between">
                    <span className="text-sm text-gray-600">Sous-total:</span>
                    <span className="text-sm font-medium">{formatAmount(subtotal)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-gray-600">TVA totale:</span>
                    <span className="text-sm font-medium">{formatAmount(tva)}</span>
                  </div>
                  <div className="flex justify-between pt-2 border-t border-gray-200">
                    <span className="text-base font-semibold">Total:</span>
                    <span className="text-base font-semibold">{formatAmount(total)}</span>
                  </div>
            </div>
          </div>

              <div className="flex justify-end">
            <button
              type="button"
              onClick={onClose}
                  className="mr-2 px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-100 transition-colors"
            >
              Annuler
            </button>
            <button
              type="submit"
                  className="px-4 py-2 bg-indigo-600 rounded-md text-white hover:bg-indigo-700 transition-colors"
            >
                  Créer la facture
            </button>
          </div>
        </form>
      </div>
    </div>
      </div>
    </Portal>
  );
};

export default NewInvoiceModal;