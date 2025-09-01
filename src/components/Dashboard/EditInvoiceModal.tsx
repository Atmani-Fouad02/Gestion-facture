import React, { useState, useEffect } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { XCircle, Plus, Building, User, Save } from 'lucide-react';
import { useDispatch } from 'react-redux';
import { updateInvoice, Invoice } from '../../store/slices/invoiceSlice';
import { addNotification } from '../../store/slices/notificationSlice';
import { toast } from 'react-toastify';
import Portal from '../Portal';

// Accessoire pour les information, Cette interface définit la structure des données du formulaire
interface InvoiceFormInputs {
  customerName: string;
  customerAddress: string;
  object: string;
  items: Array<{
    description: string;
    quantity: number;
    unit: string;
    price: number;
    tvaRate?: number;
  }>;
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

interface EditInvoiceModalProps {
  isOpen: boolean;
  onClose: () => void;
  invoice: Invoice;
}

const TVA_OPTIONS = [
  { value: 0, label: "0% - Pas de TVA" },
  { value: 5.5, label: "5.5% - Taux réduit" },
  { value: 10, label: "10% - Taux intermédiaire" },
  { value: 13, label: "13% - Taux normal" },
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
  { value: "l", label: "Litre" }
];

const EditInvoiceModal: React.FC<EditInvoiceModalProps> = ({ isOpen, onClose, invoice }) => {
  const dispatch = useDispatch();
  const { register, control, handleSubmit, setValue, watch, formState: { errors } } = useForm<InvoiceFormInputs>({
    defaultValues: {
      customerName: invoice.customerName,
      customerAddress: invoice.customerAddress || '',
      object: invoice.object,
      items: invoice.items,
      tvaRate: invoice.tvaRate,
      companyInfo: {
        name: invoice.companyInfo.name,
        address: invoice.companyInfo.address,
        city: invoice.companyInfo.city,
        postalCode: invoice.companyInfo.postalCode,
        phone: invoice.companyInfo.phone,
        email: invoice.companyInfo.email,
        taxId: invoice.companyInfo.taxId
      }
    }
  });

  const items = useWatch({ control, name: 'items' });
  const tvaRate = useWatch({ control, name: 'tvaRate', defaultValue: invoice.tvaRate });

  // Gestionnaire pour ajouter un nouvel article
  const handleAddItem = () => {
    const currentItems = watch('items') || [];
    setValue('items', [
      ...currentItems,
      { description: '', quantity: 1, unit: 'unité', price: 0, tvaRate: tvaRate } 
    ]);
  };

  // Gestionnaire pour supprimer un article
  const handleRemoveItem = (index: number) => {
    const currentItems = watch('items') || [];
    setValue('items', currentItems.filter((_, i) => i !== index));
  };

  // Gestionnaire d'événement pour la touche Échap
  useEffect(() => {
    const handleEscKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && isOpen) {
        onClose();
      }
    };

    if (isOpen) {
      document.addEventListener('keydown', handleEscKey);
      document.body.style.overflow = 'hidden';
    }
    
    // Nettoyage
    return () => {
      document.removeEventListener('keydown', handleEscKey);
      document.body.style.overflow = '';
    };
  }, [isOpen, onClose]);

  // Calculer les totaux
  const calculateTotals = (items: Array<{
    description: string;
    quantity: number;
    unit: string;
    price: number;
    tvaRate?: number;
  }>) => {
    if (!items || items.length === 0) return { subtotal: 0, tva: 0, total: 0 };
    
    const subtotal = items.reduce((sum, item) => sum + (item.quantity * item.price), 0);
    
    // Calculer la TVA pour chaque article avec son propre taux
    const tva = items.reduce((sum, item) => {
      const itemTvaRate = item.tvaRate !== undefined ? item.tvaRate : tvaRate;
      return sum + (item.quantity * item.price * itemTvaRate / 100);
    }, 0);
    
    const total = subtotal + tva;
    
    return { subtotal, tva, total };
  };

  const { subtotal, tva, total } = calculateTotals(items || []);

  // Gestionnaire pour la soumission du formulaire
  const onSubmit = (data: InvoiceFormInputs) => {
    try {
      // Mettre à jour l'objet de facture avec les nouvelles valeurs
      const updatedInvoice: Invoice = {
        ...invoice,
        customerName: data.customerName,
        customerAddress: data.customerAddress,
        object: data.object,
        amount: total,
        subtotal: subtotal,
        tva: tva,
        tvaRate: data.tvaRate,
        items: data.items,
        companyInfo: {
          ...invoice.companyInfo,
          ...data.companyInfo
        }
      };

      dispatch(updateInvoice(updatedInvoice));
      
      dispatch(addNotification({
        message: `La facture #${invoice.id.slice(-6).toUpperCase()} a été mise à jour`,
        type: 'success'
      }));
      
      toast.success(`La facture #${invoice.id.slice(-6).toUpperCase()} a été mise à jour`);
      onClose();
    } catch (error) {
      console.error("Erreur lors de la mise à jour de la facture:", error);
      toast.error("Une erreur est survenue lors de la mise à jour de la facture");
    }
  };

  if (!isOpen) return null;

  // Gestionnaire pour le clic sur l'overlay
  const handleOverlayClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (e.target === e.currentTarget) {
      onClose();
    }
  };

  return (
    <Portal>
      <div 
        className="fixed inset-0 z-50 overflow-y-auto bg-black bg-opacity-50" 
        onClick={handleOverlayClick}
      >
        <div className="flex items-center justify-center min-h-screen px-4 pt-4 pb-20 text-center sm:block sm:p-0">
          <div className="inline-block w-full max-w-4xl p-6 my-8 overflow-hidden text-left align-middle transition-all transform bg-white shadow-xl rounded-lg">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-lg font-medium leading-6 text-gray-900">
                Modifier la facture #{invoice.id.slice(-6).toUpperCase()}
              </h3>
              <button
                type="button"
                onClick={onClose}
                className="text-gray-400 hover:text-gray-500"
              >
                <XCircle className="w-6 h-6" />
              </button>
            </div>

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <div className="flex items-center mb-2">
                    <User className="w-5 h-5 text-indigo-500 mr-2" />
                    <h4 className="text-md font-medium text-gray-700">Informations du client</h4>
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700">
                      Nom du client *
                    </label>
                    <input
                      type="text"
                      {...register("customerName", { required: "Ce champ est requis" })}
                      className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                    />
                    {errors.customerName && (
                      <p className="mt-1 text-sm text-red-600">{errors.customerName.message}</p>
                    )}
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700">
                      Adresse du client
                    </label>
                    <textarea
                      {...register("customerAddress")}
                      rows={3}
                      className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700">
                      Objet de la facture *
                    </label>
                    <input
                      type="text"
                      {...register("object", { required: "Ce champ est requis" })}
                      className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                    />
                    {errors.object && (
                      <p className="mt-1 text-sm text-red-600">{errors.object.message}</p>
                    )}
                  </div>
                </div>

                <div className="space-y-4">
                  <div className="flex items-center mb-2">
                    <Building className="w-5 h-5 text-indigo-500 mr-2" />
                    <h4 className="text-md font-medium text-gray-700">Informations de votre entreprise</h4>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700">
                        Nom de l'entreprise *
                      </label>
                      <input
                        type="text"
                        {...register("companyInfo.name", { required: "Ce champ est requis" })}
                        className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                      />
                      {errors.companyInfo?.name && (
                        <p className="mt-1 text-sm text-red-600">{errors.companyInfo.name.message}</p>
                      )}
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium text-gray-700">
                        Téléphone *
                      </label>
                      <input
                        type="text"
                        {...register("companyInfo.phone", { required: "Ce champ est requis" })}
                        className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                      />
                      {errors.companyInfo?.phone && (
                        <p className="mt-1 text-sm text-red-600">{errors.companyInfo.phone.message}</p>
                      )}
                    </div>
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700">
                      Adresse *
                    </label>
                    <input
                      type="text"
                      {...register("companyInfo.address", { required: "Ce champ est requis" })}
                      className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                    />
                    {errors.companyInfo?.address && (
                      <p className="mt-1 text-sm text-red-600">{errors.companyInfo.address.message}</p>
                    )}
                  </div>
                  
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700">
                        Code postal *
                      </label>
                      <input
                        type="text"
                        {...register("companyInfo.postalCode", { required: "Ce champ est requis" })}
                        className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                      />
                      {errors.companyInfo?.postalCode && (
                        <p className="mt-1 text-sm text-red-600">{errors.companyInfo.postalCode.message}</p>
                      )}
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium text-gray-700">
                        Ville *
                      </label>
                      <input
                        type="text"
                        {...register("companyInfo.city", { required: "Ce champ est requis" })}
                        className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                      />
                      {errors.companyInfo?.city && (
                        <p className="mt-1 text-sm text-red-600">{errors.companyInfo.city.message}</p>
                      )}
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700">
                        Email *
                      </label>
                      <input
                        type="email"
                        {...register("companyInfo.email", { 
                          required: "Ce champ est requis",
                          pattern: {
                            value: /\S+@\S+\.\S+/,
                            message: "Veuillez entrer un email valide"
                          }
                        })}
                        className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                      />
                      {errors.companyInfo?.email && (
                        <p className="mt-1 text-sm text-red-600">{errors.companyInfo.email.message}</p>
                      )}
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium text-gray-700">
                        N° Fiscal *
                      </label>
                      <input
                        type="text"
                        {...register("companyInfo.taxId", { required: "Ce champ est requis" })}
                        className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                      />
                      {errors.companyInfo?.taxId && (
                        <p className="mt-1 text-sm text-red-600">{errors.companyInfo.taxId.message}</p>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <h4 className="text-md font-medium text-gray-700">Articles</h4>
                  <div>
                    <label className="text-sm font-medium text-gray-700 mr-2">
                      Taux de TVA par défaut:
                    </label>
                    <select
                      {...register("tvaRate")}
                      className="inline-block w-auto border border-gray-300 rounded-md shadow-sm py-2 px-3 bg-white focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                    >
                      {TVA_OPTIONS.map(option => (
                        <option key={option.value} value={option.value}>
                          {option.label}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
                
                <div className="bg-gray-50 rounded-lg p-4 mb-4">
                  <div className="flex justify-between items-center mb-4">
                    <h3 className="text-lg font-semibold text-gray-800">Produits / Services</h3>
                    <button
                      type="button"
                      onClick={handleAddItem}
                      className="flex items-center justify-center text-sm text-indigo-600 hover:text-indigo-800 transition-colors"
                    >
                      <Plus className="h-5 w-5 mr-1" />
                      Ajouter un produit
                    </button>
                  </div>

                  <div className="overflow-x-auto mb-4">
                    <table className="min-w-full divide-y divide-gray-200">
                      <thead className="bg-gray-50">
                        <tr>
                          <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Description
                          </th>
                          <th scope="col" className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Quantité
                          </th>
                          <th scope="col" className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Unité
                          </th>
                          <th scope="col" className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Prix unitaire
                          </th>
                          <th scope="col" className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                            TVA
                          </th>
                          <th scope="col" className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Total
                          </th>
                          <th scope="col" className="relative px-6 py-3">
                            <span className="sr-only">Actions</span>
                          </th>
                        </tr>
                      </thead>
                      <tbody className="bg-white divide-y divide-gray-200">
                        {items && items.map((item, index) => (
                          <tr key={index}>
                            <td className="px-6 py-4">
                              <input
                                type="text"
                                {...register(`items.${index}.description` as const, { required: true })}
                                placeholder="Description de l'article"
                                className="block w-full border border-gray-300 rounded-md p-2 text-gray-900 placeholder-gray-500 focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                              />
                            </td>
                            <td className="px-6 py-4">
                              <input
                                type="number"
                                min="1"
                                step="1"
                                {...register(`items.${index}.quantity` as const, { 
                                  required: true,
                                  valueAsNumber: true,
                                  min: 1
                                })}
                                className="block w-full border border-gray-300 rounded-md p-2 text-right text-gray-900 placeholder-gray-500 focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                              />
                            </td>
                            <td className="px-6 py-4">
                              <select
                                {...register(`items.${index}.unit` as const)}
                                className="block w-full border border-gray-300 rounded-md p-2 text-center text-gray-900 focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                              >
                                {UNIT_OPTIONS.map(option => (
                                  <option key={option.value} value={option.value}>
                                    {option.label}
                                  </option>
                                ))}
                              </select>
                            </td>
                            <td className="px-6 py-4">
                              <input
                                type="number"
                                min="0"
                                step="0.01"
                                {...register(`items.${index}.price` as const, { 
                                  required: true,
                                  valueAsNumber: true,
                                  min: 0
                                })}
                                className="block w-full border border-gray-300 rounded-md p-2 text-right text-gray-900 placeholder-gray-500 focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                              />
                            </td>
                            <td className="px-6 py-4">
                              <select
                                {...register(`items.${index}.tvaRate` as const, { valueAsNumber: true })}
                                className="block w-full border border-gray-300 rounded-md p-2 text-right text-gray-900 focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                              >
                                {TVA_OPTIONS.map(option => (
                                  <option key={option.value} value={option.value}>
                                    {option.value}%
                                  </option>
                                ))}
                              </select>
                            </td>
                            <td className="px-6 py-4 text-right text-sm text-gray-900">
                              {new Intl.NumberFormat('fr-MA', { 
                                style: 'currency', 
                                currency: 'MAD' 
                              }).format(
                                item.quantity * item.price
                              )}
                            </td>
                            <td className="px-6 py-4 text-right text-sm font-medium">
                              <button
                                type="button"
                                onClick={() => handleRemoveItem(index)}
                                className="text-red-600 hover:text-red-900"
                              >
                                <XCircle className="w-5 h-5" />
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
                
                <div className="flex justify-end">
                  <div className="w-64 space-y-2">
                    <div className="flex justify-between text-sm">
                      <span className="font-medium">Sous-total:</span>
                      <span>
                        {new Intl.NumberFormat('fr-MA', { 
                          style: 'currency', 
                          currency: 'MAD' 
                        }).format(subtotal)}
                      </span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="font-medium">TVA:</span>
                      <span>
                        {new Intl.NumberFormat('fr-MA', { 
                          style: 'currency', 
                          currency: 'MAD' 
                        }).format(tva)}
                      </span>
                    </div>
                    <div className="flex justify-between text-lg font-bold pt-2 border-t border-gray-200">
                      <span>Total:</span>
                      <span className="text-indigo-600">
                        {new Intl.NumberFormat('fr-MA', { 
                          style: 'currency', 
                          currency: 'MAD' 
                        }).format(total)}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
              
              <div className="flex justify-end space-x-3">
                <button
                  type="button"
                  onClick={onClose}
                  className="inline-flex justify-center py-2 px-4 border border-gray-300 shadow-sm text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  className="inline-flex justify-center items-center py-2 px-4 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                >
                  <Save className="w-4 h-4 mr-2" />
                  Enregistrer les modifications
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </Portal>
  );
};

export default EditInvoiceModal; 