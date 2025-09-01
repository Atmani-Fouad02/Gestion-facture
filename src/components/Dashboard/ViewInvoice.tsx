import React, { useEffect, useCallback } from 'react';
import Portal from '../Portal';
import { X, Printer, FileText } from 'lucide-react';
import { generatePDF } from '../../utils/pdfGenerator';
import { useDispatch } from 'react-redux';
import { addNotification } from '../../store/slices/notificationSlice';
import { Invoice } from '../../store/slices/invoiceSlice';

interface ViewInvoiceProps {
  isOpen: boolean;
  onClose: () => void;
  invoice: Invoice;
}

const ViewInvoice: React.FC<ViewInvoiceProps> = ({ isOpen, onClose, invoice }) => {
  const dispatch = useDispatch();

  // Gérer l'appui sur la touche Échap
  const handleEscKey = useCallback((event: KeyboardEvent) => {
    if (event.key === 'Escape') {
      onClose();
    }
  }, [onClose]);

  // Ajouter un gestionnaire d'événement pour la touche Échap
  useEffect(() => {
    if (isOpen) {
      document.addEventListener('keydown', handleEscKey);
      // Empêcher le défilement du corps
      document.body.style.overflow = 'hidden';
    }
    
    // Nettoyage
    return () => {
      document.removeEventListener('keydown', handleEscKey);
      // Restaurer le défilement
      document.body.style.overflow = '';
    };
  }, [isOpen, handleEscKey]);

  const formatAmount = (amount: number) => {
    return new Intl.NumberFormat('fr-MA', { 
      style: 'currency', 
      currency: 'MAD',
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    }).format(amount);
  };

  const formatDate = (date: string) => {
    return new Date(date).toLocaleDateString('fr-FR', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const handlePrint = () => {
    generatePDF(invoice);
    dispatch(addNotification({
      message: 'Impression de la facture',
      type: 'info'
    }));
  };

  // Gérer le clic sur l'overlay (seulement si le clic est sur l'overlay, pas sur le contenu)
  const handleOverlayClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (e.target === e.currentTarget) {
      onClose();
    }
  };

  // Si le modal n'est pas ouvert, ne pas le rendre du tout
  if (!isOpen) {
    return null;
  }

  return (
    <Portal>
      <div className="fixed inset-0 z-50 overflow-y-auto bg-black bg-opacity-50" onClick={handleOverlayClick}>
        <div className="flex items-center justify-center min-h-screen px-4 pt-4 pb-20 text-center sm:block sm:p-0">
          <div className="inline-block align-bottom bg-white rounded-lg text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-4xl sm:w-full">
            <div className="bg-gradient-to-r from-indigo-600 to-indigo-800 px-6 py-3 flex justify-between items-center">
              <h3 className="text-lg font-semibold text-white">
                Facture
              </h3>
              <div className="flex items-center gap-4">
                <button
                  onClick={handlePrint}
                  className="text-white hover:text-indigo-100 flex items-center transition-colors"
                  title="Imprimer la facture"
                  type="button"
                >
                  <Printer className="h-5 w-5 mr-1" />
                  <span>Imprimer</span>
                </button>
                <button
                  onClick={onClose}
                  className="text-white hover:text-indigo-100 transition-colors"
                  title="Fermer"
                  type="button"
                >
                  <X className="h-6 w-6" />
                </button>
              </div>
            </div>
            
            <div className="p-6 bg-white">
              <style>
                {`
                  @media print {
                    .footer-fixed {
                      position: fixed;
                      bottom: 0;
                      left: 0;
                      right: 0;
                      padding: 10px 0;
                      background-color: #F9FAFB;
                      page-break-after: always;
                      height: auto;
                      font-size: 10px;
                      line-height: 1.2;
                    }
                    .page-container {
                      padding-bottom: 80px;
                    }
                    .spacer-print {
                      height: 0 !important;
                      min-height: 0 !important;
                      display: none;
                    }
                    
                    /* Gestion de la pagination des produits */
                    table {
                      page-break-inside: auto;
                    }
                    tr {
                      page-break-inside: avoid;
                      page-break-after: auto;
                    }
                    thead {
                      display: table-header-group;
                    }
                    tfoot {
                      display: table-footer-group;
                    }
                    
                    /* Force une nouvelle page après 10 produits */
                    tr:nth-child(10n) {
                      page-break-after: always;
                    }
                  }
                `}
              </style>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8 border-b pb-8 page-container">
                {/* Informations société */}
                
                <div className="col-span-1">
                  <div className="flex items-center mb-3">
                    <div >
                      <img style={{height:'110px', width:'110px'}}
                        className="mx-auto h-10 w-auto"
                        src="../Public/image/Wha.jpg"
                        alt="YONETWORK"
                      />
                    </div>
                    <h2 className="text-xl font-bold text-gray-900">
                      {invoice.companyInfo.name.startsWith('YO') ? (
                        <>
                          <span className="text-indigo-600">YO</span>
                          {invoice.companyInfo.name.substring(2).includes('NETWORK') ? (
                            <>
                              {invoice.companyInfo.name.substring(2).split('NETWORK')[0]}
                              <span className="text-green-700">NETWORK</span>
                              {invoice.companyInfo.name.substring(2).split('NETWORK')[1] || ''}
                            </>
                          ) : (
                            invoice.companyInfo.name.substring(2)
                          )}
                        </>
                      ) : (
                        invoice.companyInfo.name.includes('NETWORK') ? (
                          <>
                            {invoice.companyInfo.name.split('NETWORK')[0]}
                            <span className="text-green-700">NETWORK</span>
                            {invoice.companyInfo.name.split('NETWORK')[1] || ''}
                          </>
                        ) : (
                          invoice.companyInfo.name
                        )
                      )}
                    </h2>
                  </div>
                  <div className="text-sm text-gray-600 space-y-1">
                    <p><strong>Address :</strong> {invoice.companyInfo.address}</p>
                    
                    <p><strong>Code Postal :</strong> {invoice.companyInfo.postalCode} {invoice.companyInfo.city}</p>
                    <p><strong>Tél :</strong> {invoice.companyInfo.phone}</p>
                    <p><strong>Email :</strong> {invoice.companyInfo.email}</p>
                    <p><strong>Fix :</strong> <span className="font-semibold">{invoice.companyInfo.taxId}</span></p>
                  </div>
                </div>
                
                {/* Référence facture */}
                <div className="col-span-2">
                  <div className="grid grid-cols-2 ">
                    <div className="col-span-4">
                      <div className="border border-gray-200 rounded-lg p-3 ">
                        <div className="text-gray-900 font-semibold mb-1 flex items-center">
                          <FileText className="h-4 w-4 mr-1" />
                          <span > <strong className='text-green-700'>DEVIS N° :</strong> {invoice.id.slice(-6).toUpperCase()}</span>
                        </div>
                        <div className="mt-2 text-sm text-gray-500">
                          <strong>Date :</strong> {formatDate(invoice.date)}
                        </div>
                      </div>
                    </div>
                  </div>
                  
                  {/* À l'attention de - maintenant en bas à droite */}
                  <div className="grid grid-cols-2 gap-6 mt-8">
                    <div className="col-span-1"></div>
                    <div className="col-span-1">
                      <div className="border rounded-lg p-3">
                        <div className="text-indigo-700 font-semibold mb-1">
                          À l'attention de:
                        </div>
                        <div className="text-gray-900 font-bold">
                          {invoice.customerName}
                        </div>
                        {invoice.customerAddress && (
                          <p className="text-sm text-gray-600 mt-1">{invoice.customerAddress}</p>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div className=" p-4 rounded-lg border mb-4">
                <h4 className="text-md font-medium text-gray-900 mb-2">Objet : <strong className='text-green-700'>{invoice.object}</strong></h4>
                
              </div>

              <div className="mb-8">
                <h4 className="text-md font-medium text-gray-900  mb-4 border-b pb-2">Produit</h4>
                <div className="overflow-x-auto">
                  <table className="min-w-full">
                    <thead className="bg-green-700">
                      <tr>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider border-b border-gray-300"><strong>Description</strong></th>
                        <th className="px-6 py-3 text-center text-xs font-medium text-gray-300 uppercase tracking-wider border-b border-gray-300 w-24"><strong>Quantité</strong></th>
                        <th className="px-6 py-3 text-center text-xs font-medium text-gray-300 uppercase tracking-wider border-b border-gray-300 w-24"><strong>Unité de mesure</strong></th>
                        <th className="px-6 py-3 text-right text-xs font-medium text-gray-300 uppercase tracking-wider border-b border-gray-300 w-32"><strong>Prix unitaire</strong></th>
                        <th className="px-6 py-3 text-right text-xs font-medium text-gray-300 uppercase tracking-wider border-b border-gray-300 w-32"><strong>Total</strong></th>
                      </tr>
                    </thead>
                    <tbody>
                      {invoice.items.map((item, index) => (
                        <tr key={index} className={index % 2 === 0 ? 'bg-white' : 'bg-gray-50'}>
                          <td className="px-6 py-4 text-sm text-gray-900 border-b border-gray-200 break-words whitespace-pre-wrap max-w-xs">{item.description}</td>
                          <td className="px-6 py-4 text-sm text-gray-700 text-center border-b border-gray-200">{item.quantity.toFixed(2)}</td>
                          <td className="px-6 py-4 text-sm text-gray-700 text-center border-b border-gray-200">{item.unit}</td>
                          <td className="px-6 py-4 text-sm text-gray-700 text-right border-b border-gray-200">{formatAmount(item.price)}</td>
                          <td className="px-6 py-4 text-sm font-semibold text-gray-900 text-right border-b border-gray-200">{formatAmount(item.quantity * item.price)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="flex justify-between items-start">
                <div className="bg-gray-50 p-4 rounded-lg border border-gray-200 w-full md:w-1/2 mr-4">
                  
                  <div className="text-sm text-gray-600 space-y-1">
                    <p><strong>Conditions de règlement :</strong> à réception de facture</p>
                    <p><strong>Escompte pour paiement anticipé :</strong> Non</p>
                    <p><strong>Mode de règlement :</strong> Chèque ou virement</p>
                  </div>
                </div>
                
                <div className="text-indigo-600 p-4 rounded-lg border border-gray-200 w-full md:w-1/3">
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-sm text-gray-600"><strong>Sous-total HT :</strong></span>
                    <span className="text-sm font-medium text-gray-900">{formatAmount(invoice.subtotal)}</span>
                  </div>
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-sm text-gray-600"><strong>TVA :</strong> {invoice.tvaRate}%</span>
                    <span className="text-sm font-medium text-gray-900">{formatAmount(invoice.tva)}</span>
                  </div>
                  <div className="flex justify-between items-center pt-2 border-t border-gray-200 bg-green-50 p-2 rounded">
                    <span className="text-base font-semibold text-gray-900"><strong>Montant Total</strong></span>
                    <span className="text-lg font-bold text-green-1000">{formatAmount(invoice.amount)}</span>
                  </div>
                </div>
              </div>

              <div className="bg-gray-50 p-4 rounded-lg border border-gray-200 w-full mt-4 text-center text-sm text-gray-600 italic">
                <p><strong>Arrêté le présent devis à la somme de :</strong> {invoice.amount.toLocaleString('fr-FR', {maximumFractionDigits: 0})} DIRHAM virgule zéro zéro CENTIME toutes taxes comprises</p>
              </div>

              <div className="flex-grow min-h-[150px] spacer-print"></div>

              <div className="border-t border-gray-200 text-center text-sm text-gray-500 py-4 bg-gray-50 rounded-b-lg mt-auto footer-fixed">
                <p className="font-semibold mb-1"><span style={{color: "green", display: "inline-block", fontWeight:"bold"}}><strong>YO</strong></span><span style={{color: "#701a75", display: "inline-block", fontWeight:"bold"}}><strong>NETWORK</strong></span> S.A.R.L.<strong>S.Social:</strong>Imm mimoza 20, avidrissi 2 7éme étage N°14,<em>ICE:</em> 002636432000077 <span style={{fontWeight:"bold"}}>IF:</span>47218410 C.N.S.S: 2192587</p>
                <p><strong>T.V.A 62001043</strong>62001043-<span style={{fontWeight:"bold"}}>RC:</span>50959<strong>TP:</strong>17102846 <span style={{fontWeight:"bold"}}>RIB:</span>007480000040500001163615-<span style={{fontWeight:"bold"}}>GSM:</span> 0661566822<span style={{fontWeight:"bold"}}>Email:</span>contact@<span style={{color: "green", display: "inline-block", fontWeight:"bold"}}>yo</span><span style={{color: "#701a75", display: "inline-block", fontWeight:"bold"}}>network</span>.ma</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Portal>
  );
};

export default ViewInvoice; 