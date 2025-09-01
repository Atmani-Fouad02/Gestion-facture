import React, { useState, useCallback, useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { RootState } from '../../store/store';
import { 
  FileText, 
  Search, 
  Filter, 
  Eye, 
  Printer, 
  Edit, 
  CheckCircle, 
  XCircle, 
  Clock, 
  RotateCcw,
  Trash
} from 'lucide-react';
import { generatePDF } from '../../utils/pdfGenerator';
import { updateInvoiceStatus, removeInvoice, Invoice as InvoiceType } from '../../store/slices/invoiceSlice';
import { addNotification } from '../../store/slices/notificationSlice';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';
import { toast } from 'react-toastify';
import ViewInvoice from './ViewInvoice';
import EditInvoiceModal from './EditInvoiceModal';

const InvoiceList: React.FC = () => {
  const dispatch = useDispatch();
  const allInvoices = useSelector((state: RootState) => state.invoices.invoices);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedInvoice, setSelectedInvoice] = useState<InvoiceType | null>(null);
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [statusFilter, setStatusFilter] = useState<'all' | 'paid' | 'pending' | 'cancelled'>('all');
  //const [isUpdatingStatus, setIsUpdatingStatus] = useState(false);
  const [isActionDisabled, setIsActionDisabled] = useState(false);

  // Ajout d'un useEffect pour tracer les factures au démarrage
  useEffect(() => {
    console.log("Factures chargées:", allInvoices.length);
  }, [allInvoices]);

  const handleStatusChange = useCallback((invoiceId: string, newStatus: 'paid' | 'pending' | 'cancelled') => {
    // Ne rien faire si une action est déjà en cours
    if (isActionDisabled) return;
    
    try {
      // Marquer les actions comme désactivées
      setIsActionDisabled(true);
      
      // Version simplifiée sans debugging
      dispatch(updateInvoiceStatus({ id: invoiceId, status: newStatus }));
      
      // Message simple selon le statut
      let message = '';
      let type: 'success' | 'info' | 'warning' = 'info';
      
      switch (newStatus) {
        case 'paid': 
          message = 'Facture marquée comme payée';
          type = 'success';
          break;
        case 'pending': 
          message = 'Facture marquée comme en attente';
          type = 'info';
          break;
        case 'cancelled': 
          message = 'Facture annulée';
          type = 'warning';
          break;
      }
      
      // Notification simple
      dispatch(addNotification({ message, type }));
      
      // Réactiver les actions après un délai
      setTimeout(() => setIsActionDisabled(false), 500);
      
    } catch (error) {
      // Gérer l'erreur simplement
      toast.error("Une erreur est survenue");
      setIsActionDisabled(false);
    }
  }, [dispatch, isActionDisabled]);

  const handleViewInvoice = (invoice: InvoiceType) => {
    if (isActionDisabled) return;
    setSelectedInvoice(invoice);
    setIsViewModalOpen(true);
  };

  const handleEditInvoice = (invoice: InvoiceType) => {
    if (isActionDisabled) return;
    setSelectedInvoice(invoice);
    setIsEditModalOpen(true);
  };

  const handlePrintInvoice = (invoice: InvoiceType) => {
    if (isActionDisabled) return;
    generatePDF(invoice);
    dispatch(addNotification({
      message: 'Impression de la facture',
      type: 'info'
    }));
  };

  const handleDeleteInvoice = (invoice: InvoiceType) => {
    if (isActionDisabled) return;
    
    if (window.confirm(`Êtes-vous sûr de vouloir supprimer définitivement la facture ${invoice.id.slice(-6).toUpperCase()} ?`)) {
      setIsActionDisabled(true);
      
      try {
        dispatch(removeInvoice(invoice.id));
        
        dispatch(addNotification({
          message: 'Facture supprimée avec succès',
          type: 'info'
        }));
        
        setTimeout(() => setIsActionDisabled(false), 500);
      } catch (error) {
        toast.error("Une erreur est survenue lors de la suppression");
        setIsActionDisabled(false);
      }
    }
  };

  const filteredInvoices = allInvoices.filter(invoice => {
    const searchMatch = invoice.customerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                       invoice.object.toLowerCase().includes(searchTerm.toLowerCase());
    
    const statusMatch = statusFilter === 'all' || invoice.status === statusFilter;
    
    return searchMatch && statusMatch;
  });

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'paid':
        return (
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
            <div className="w-3 h-3 mr-1 rounded-full bg-green-500"></div>
            Payée
          </span>
        );
      case 'cancelled':
        return (
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-800">
            <div className="w-3 h-3 mr-1 rounded-full bg-red-500"></div>
            Annulée
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800">
            <div className="w-3 h-3 mr-1 rounded-full bg-yellow-500"></div>
            En attente
          </span>
        );
    }
  };

  if (allInvoices.length === 0) {
    return (
      <div className="text-center py-12">
        <FileText className="mx-auto h-12 w-12 text-gray-400" />
        <h3 className="mt-2 text-sm font-medium text-gray-900">Aucune facture</h3>
        <p className="mt-1 text-sm text-gray-500">
          Aucune facture n'est disponible pour le moment
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-lg shadow p-4">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between space-y-3 md:space-y-0 md:space-x-4">
          <div className="relative flex-1">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <Search className="h-5 w-5 text-gray-400" />
            </div>
            <input
              type="text"
              placeholder="Rechercher par client ou objet..."
              className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md leading-5 bg-white placeholder-gray-500 focus:outline-none focus:placeholder-gray-400 focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          <div className="flex items-center">
            <div className="relative inline-block text-left">
              <div className="flex items-center">
                <Filter className="h-5 w-5 text-gray-400 mr-2" />
              <select
                value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value as any)}
                  className="mt-1 block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm rounded-md"
              >
                <option value="all">Tous les statuts</option>
                <option value="paid">Payées</option>
                <option value="pending">En attente</option>
                  <option value="cancelled">Annulées</option>
              </select>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="bg-white shadow rounded-lg overflow-hidden">
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Facture
                </th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Client
              </th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Date
                </th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Montant
              </th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Statut
              </th>
                <th scope="col" className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
              {filteredInvoices.length > 0 ? (
                filteredInvoices.map((invoice) => (
              <tr key={invoice.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                      #{invoice.id.slice(-6).toUpperCase()}
                </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      <div className="truncate max-w-xs">{invoice.customerName}</div>
                      <div className="text-xs text-gray-400 truncate">{invoice.object}</div>
                </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {format(new Date(invoice.date), 'dd MMMM yyyy', { locale: fr })}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {new Intl.NumberFormat('fr-MA', { 
                        style: 'currency', 
                        currency: 'MAD' 
                      }).format(invoice.amount)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      {getStatusBadge(invoice.status)}
                </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                      <div className="flex items-center justify-end space-x-2">
                    <button
                          onClick={() => handleViewInvoice(invoice)}
                          className="bg-indigo-100 text-indigo-700 hover:bg-indigo-200 p-2 rounded-md"
                          disabled={isActionDisabled}
                          title="Voir"
                    >
                      <Eye className="h-4 w-4" />
                    </button>
                    <button
                          onClick={() => handlePrintInvoice(invoice)}
                          className="bg-gray-100 text-gray-700 hover:bg-gray-200 p-2 rounded-md"
                          disabled={isActionDisabled}
                          title="Imprimer"
                        >
                          <Printer className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => handleEditInvoice(invoice)}
                          className="bg-blue-100 text-blue-700 hover:bg-blue-200 p-2 rounded-md"
                          disabled={isActionDisabled}
                      title="Modifier"
                    >
                      <Edit className="h-4 w-4" />
                    </button>
                        
                    {invoice.status === 'pending' && (
                          <>
                      <button
                              onClick={() => handleStatusChange(invoice.id, 'paid')}
                              className="bg-green-100 text-green-700 hover:bg-green-200 p-2 rounded-md"
                              disabled={isActionDisabled}
                        title="Marquer comme payée"
                      >
                        <CheckCircle className="h-4 w-4" />
                            </button>
                            <button
                              onClick={() => handleStatusChange(invoice.id, 'cancelled')}
                              className="bg-red-100 text-red-700 hover:bg-red-200 p-2 rounded-md"
                              disabled={isActionDisabled}
                              title="Annuler"
                            >
                              <XCircle className="h-4 w-4" />
                            </button>
                          </>
                        )}
                        
                        {invoice.status === 'paid' && (
                          <button
                            onClick={() => handleStatusChange(invoice.id, 'pending')}
                            className="bg-yellow-100 text-yellow-700 hover:bg-yellow-200 p-2 rounded-md"
                            disabled={isActionDisabled}
                            title="Marquer comme en attente"
                          >
                            <Clock className="h-4 w-4" />
                          </button>
                        )}
                        
                        {invoice.status === 'cancelled' && (
                          <button
                            onClick={() => handleStatusChange(invoice.id, 'pending')}
                            className="bg-yellow-100 text-yellow-700 hover:bg-yellow-200 p-2 rounded-md"
                            disabled={isActionDisabled}
                            title="Réactiver"
                          >
                            <RotateCcw className="h-4 w-4" />
                      </button>
                    )}
                        
                        <button
                          onClick={() => handleDeleteInvoice(invoice)}
                          className="bg-red-100 text-red-700 hover:bg-red-200 p-2 rounded-md"
                          disabled={isActionDisabled}
                          title="Supprimer définitivement"
                        >
                          <Trash className="h-4 w-4" />
                        </button>
                  </div>
                </td>
              </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={6} className="px-6 py-4 text-center text-sm text-gray-500">
                    Aucune facture trouvée
                  </td>
                </tr>
              )}
          </tbody>
        </table>
      </div>
      </div>
      
      {selectedInvoice && (
        <>
          <ViewInvoice
            isOpen={isViewModalOpen}
            onClose={() => setIsViewModalOpen(false)}
            invoice={selectedInvoice}
          />
          <EditInvoiceModal
            isOpen={isEditModalOpen}
            onClose={() => setIsEditModalOpen(false)}
            invoice={selectedInvoice}
          />
        </>
      )}
    </div>
  );
};

export default InvoiceList;