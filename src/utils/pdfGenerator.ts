import { format } from 'date-fns';
import { fr } from 'date-fns/locale';

interface InvoiceItem {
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

interface Invoice {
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

export const generatePDF = (invoice: Invoice) => {
  // Format currency values
  const formatAmount = (amount: number) => {
    return new Intl.NumberFormat('fr-MA', { 
      style: 'currency', 
      currency: 'MAD',
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    }).format(amount);
  };

  try {
    // Generate print-friendly content
    const printContent = `
      <!DOCTYPE html>
      <html>
      <head>
        <title>Facture ${invoice.id}</title>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1">
        <style>
          body { 
            font-family: Arial, sans-serif; 
            margin: 0;
            padding: 0;
          }
          .invoice-container {
            max-width: 800px;
            margin: 0 auto;
            padding: 20px;
          }
          .footer {
            border-top: 1px solid #E5E7EB;
            text-align: center;
            font-size: 14px;
            color: #6B7280;
            padding: 24px 0;
            background-color: #F9FAFB;
            border-radius: 0 0 8px 8px;
            margin-top: 50px;
          }
          /* Styles pour garder le résumé à la fin des produits */
          .summary-container {
            page-break-before: avoid;
            page-break-inside: avoid;
          }
          .summary-section {
            page-break-inside: avoid;
          }
          @media print {
            body { margin: 0; padding: 0; }
            @page { 
              size: A4;
              margin: 0.5cm;
            }
            
            /* Gestion des sauts de page pour les longs tableaux */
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
            
            /* Garder les sections de résumé ensemble et à la fin des produits */
            .summary-container, 
            .summary-section {
              page-break-inside: avoid;
              page-break-before: auto;
            }
            
            /* Toujours afficher le résumé après le tableau */
            .after-products-container {
              display: block !important;
              page-break-before: avoid;
              page-break-inside: avoid;
            }
            
            .footer {
              position: fixed;
              bottom: 0;
              left: 0;
              right: 0;
              width: 100%;
              background-color: #F9FAFB;
              padding: 10px 0;
              margin-top: 0;
              font-size: 10px;
              line-height: 1.2;
              height: auto;
              border-top: 1px solid #E5E7EB;
            }
            
            /* S'assurer que le contenu ne chevauche pas le pied de page fixe */
            .invoice-container {
              padding-bottom: 80px;
            }
          }
          /* Styles pour les cellules de description */
          table td:first-child {
            white-space: pre-wrap !important;
            word-break: break-word !important;
            max-width: 300px !important;
            overflow-wrap: break-word !important;
          }
        </style>
      </head>
      <body>
        <div class="invoice-container">
          <div style="margin-bottom: 40px; display: grid; grid-template-columns: 1fr 2fr; gap: 20px;">
            <!-- Informations société -->
            <div>
              <div style="display: flex; align-items: center; margin-bottom: 12px;">
                <div>
                  <img style="height:100px; width:100px",
                    className="mx-auto h-10 w-auto"
                    src="../Public/image/Wha.jpg"
                    alt="YONETWORK"
                  />
                </div>
                <h2 style="font-size: 20px; font-weight: bold; color: #111827; margin: 0;">
                  ${invoice.companyInfo.name.startsWith('YO') 
                    ? `<span style="color: #4F46E5;">YO</span>${invoice.companyInfo.name.substring(2).replace('NETWORK', '<span style="color: #047857;">NETWORK</span>')}`
                    : invoice.companyInfo.name.replace('NETWORK', '<span style="color: #047857;">NETWORK</span>')}
                </h2>
              </div>
              <div style="font-size: 14px; color: #6B7280; line-height: 1.5;">
                <p><strong>Address :</strong> ${invoice.companyInfo.address}</p>  
                <p><strong>Code Postal :</strong> ${invoice.companyInfo.postalCode} ${invoice.companyInfo.city}</p>
                <p><strong>Tél :</strong> ${invoice.companyInfo.phone}</p>
                <p><strong>Email :</strong> ${invoice.companyInfo.email}</p>
                <p><strong>Fix :</strong> <span className="font-semibold"> ${invoice.companyInfo.taxId}</span></p>
              </div>
            </div>

            <!-- Référence facture et client -->
            <div>
              <!-- N° FACTURE -->
              <div style="border: 1px solid #E5E7EB; border-radius: 8px; padding: 12px; background-color: #F9FAFB; margin-bottom: 24px;">
                <div style="color: #4F46E5; font-weight: 600; margin-bottom: 4px; display: flex; align-items: center;">
                  <span ><strong style="color:green"> N° DEVIS :</strong> <span style="color:black">${invoice.id.slice(-6).toUpperCase()}</span></span>
                </div>
                <div style="margin-top: 8px; font-size: 14px; color: #6B7280;">
                  <strong>Date :</strong> ${format(new Date(invoice.date), 'dd MMMM yyyy', { locale: fr })}
                </div>
            </div>

              <!-- À l'attention de - maintenant en bas à droite -->
              <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 24px;">
                <div></div>
                <div style="border: 1px solid #E5E7EB; border-radius: 8px; padding: 12px; background-color: #F9FAFB;">
                  <div style="color: #4F46E5; font-weight: 600; margin-bottom: 4px;">
                    À l'attention de :
                  </div>
                  <div style="color: #111827; font-weight: 700;">
                    ${invoice.customerName}
                  </div>
                  ${invoice.customerAddress ? `<p style="font-size: 14px; color: #6B7280; margin-top: 4px; margin-bottom: 0;">${invoice.customerAddress}</p>` : ''}
                </div>
              </div>
            </div>
          </div>

          <!-- Objet -->
          <div style="background-color: #EFF6FF; padding: 10px; border-radius: 8px; border: 1px solid #BFDBFE; margin-bottom: 24px;">
            <h4 style="font-size: 16px; font-weight: 500; color: #4F46E5; margin-top: 0; margin-bottom: 8px; color:black; fontWeight:bold">Objet : <strong style="color:green">${invoice.object}</strong></h4>
          </div>

          <!-- Table des produits -->
          <div style="margin-bottom: 32px;">
            <h4 style="font-size: 16px; font-weight: 500; color: black; margin-bottom: 16px; border-bottom: 1px solid #E5E7EB; padding-bottom: 8px;fontWeight:bold">Produits</h4>
            <table style="width: 100%; border-collapse: collapse;">
              <thead style="background-color: green;">
                <tr>
                  <th style="padding: 12px; text-align: left; font-size: 12px; font-weight: 500; color: #374151; text-transform: uppercase; border-bottom: 1px solid #D1D5DB;"><strong style="color:wight">Description</strong></th>
                  <th style="padding: 12px; text-align: center; font-size: 12px; font-weight: 500; color: #374151; text-transform: uppercase; border-bottom: 1px solid #D1D5DB; width: 96px;"><strong style="color:wight">Quantité</strong></th>
                  <th style="padding: 12px; text-align: center; font-size: 12px; font-weight: 500; color: #374151; text-transform: uppercase; border-bottom: 1px solid #D1D5DB; width: 96px;"><strong style="color:wight">Unité de mesure</strong></th>
                  <th style="padding: 12px; text-align: right; font-size: 12px; font-weight: 500; color: #374151; text-transform: uppercase; border-bottom: 1px solid #D1D5DB; width: 128px;"><strong style="color:wight">Prix unitaire</strong></th>
                  <th style="padding: 12px; text-align: right; font-size: 12px; font-weight: 500; color: #374151; text-transform: uppercase; border-bottom: 1px solid #D1D5DB; width: 128px;"><strong style="color:wight">Total</strong></th>
                </tr>
              </thead>
              <tbody>
                ${invoice.items.map((item, index) => `
                  <tr style="background-color: ${index % 2 === 0 ? '#FFFFFF' : '#F9FAFB'};">
                    <td style="padding: 16px; font-size: 14px; color: #111827; border-bottom: 1px solid #E5E7EB; word-break: break-word; white-space: pre-wrap; max-width: 300px; overflow-wrap: break-word;">${item.description}</td>
                    <td style="padding: 16px; font-size: 14px; color: #6B7280; text-align: center; border-bottom: 1px solid #E5E7EB;">${item.quantity.toFixed(2)}</td>
                    <td style="padding: 16px; font-size: 14px; color: #6B7280; text-align: center; border-bottom: 1px solid #E5E7EB;">${item.unit}</td>
                    <td style="padding: 16px; font-size: 14px; color: #6B7280; text-align: right; border-bottom: 1px solid #E5E7EB;">${formatAmount(item.price)}</td>
                    <td style="padding: 16px; font-size: 14px; color: #111827; font-weight: 600; text-align: right; border-bottom: 1px solid #E5E7EB;">${formatAmount(item.quantity * item.price)}</td>
                  </tr>
                `).join('')}
              </tbody>
              <tfoot>
                <tr>
                  <td colspan="5" style="padding: 0; height: 1px; border: none;"></td>
                </tr>
              </tfoot>
            </table>
          </div>

          <!-- Conteneur qui apparaîtra toujours après les produits -->
          <div class="after-products-container">
            <!-- Totaux -->
            <div style="display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 20px;">
              <div style="background-color: #F9FAFB; padding: 16px; border-radius: 8px; border: 1px solid #E5E7EB; width: 48%;">
                <div style="font-size: 14px; color: #6B7280; line-height: 1.5;">
                  <p style="margin: 4px 0;"><strong>Conditions de règlement :</strong> à réception de facture</p>
                  <p style="margin: 4px 0;"><strong>Escompte pour paiement anticipé :</strong> Non</p>
                  <p style="margin: 4px 0;"><strong>Mode de règlement :</strong> Chèque ou virement</p>
                </div>
              </div>
              <div style="background-color: #F9FAFB; padding: 16px; border-radius: 8px; border: 1px solid #E5E7EB; width: 33%;">
                <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 8px;">
                  <span style="font-size: 14px; color: #6B7280;"><strong>Sous-total HT :</strong></span>
                  <span style="font-size: 14px; font-weight: 500; color: #111827;">${formatAmount(invoice.subtotal)}</span>
                </div>
                <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 8px;">
                  <span style="font-size: 14px; color: #6B7280;"><strong>TVA :</strong> ${invoice.tvaRate}%</span>
                  <span style="font-size: 14px; font-weight: 500; color: #111827;">${formatAmount(invoice.tva)}</span>
                </div>
                <div style="display: flex; justify-content: space-between; align-items: center; padding-top: 8px; border-top: 1px solid #E5E7EB; background-color: #ECFDF5; padding: 8px; border-radius: 4px;">
                  <span style="font-size: 16px; font-weight: 600; color: #111827;"><strong>Montant Total :</strong></span>
                  <span style="font-size: 18px; font-weight: 700; color: #047857;">${formatAmount(invoice.amount)}</span>
                </div>
              </div>
            </div>

            <!-- Montant en lettres -->
            <div style="background-color: #F9FAFB; padding: 16px; border-radius: 8px; border: 1px solid #E5E7EB; width: 100%; margin-bottom: 30px; text-align: center; font-style: italic; font-size: 14px; color: #6B7280;">
              <p style="margin: 0;font-Weight:bold">Arrêté le présent devis à la somme de : ${invoice.amount.toLocaleString('fr-FR', {maximumFractionDigits: 0})} DIRHAM virgule zéro zéro CENTIME toutes taxes comprises</p>
            </div>
          </div>

          <div class="spacer"></div>

          <!-- Conditions -->
          <div class="footer">
            <p style="font-weight: 600; margin-bottom: 4px;"><span style="color: green; fontWeight: bold">YO</spqn><span style="color: rgb(112, 26, 117); fontWeight: bold">NETWORK</span> S.A.R.L. - <span style="fontWeight: bold, color: black">S.Social :</span>Imm mimoza 20, avidrissi 2 7éme étage N°14,<em style="color: black">ICE:</em>002636432000077 <span style="fontWeight:bold; color: black">IF:</span>47218410 <span style="fontWeight:bold; color: black">C.N.S.S :</span>2192587</p>
            <p style="margin-bottom: 0;"><span style="fontWeight:bold; color: black">T.V.A :</span> 62001043 - <span style="fontWeight:bold; color: black">RC :</span> 50959 <span style="fontWeight:bold; color: black">TP :</span> 17102846 <span style="fontWeight:bold; color: black">RIB :</span> 007480000040500001163615 - <span style="fontWeight:bold; color: black">GSM :</span> 0661566822 <span style="fontWeight:bold; color: black">Email :</span>contact@<span style="color: green; font-Weight: bold">yo</spqn><span style="color: rgb(112, 26, 117); fontWeight: bold">network</spqn>.ma</p>
          </div>
        </div>
        <script>
          document.addEventListener('DOMContentLoaded', function() {
            // Compter les éléments et ajuster la mise en page si nécessaire
            const items = ${invoice.items.length};
            const pageBreaks = Math.floor(items / 10);
            
            if (items > 0) {
              // Définir une hauteur minimale pour l'ensemble du document
              if (pageBreaks > 0) {
                document.querySelector('.invoice-container').style.minHeight = 
                  (1200 + (pageBreaks * 1100)) + 'px';
              }
            }
            
            // Imprimer après un court délai pour s'assurer que tout est chargé
            setTimeout(function() {
              window.print();
            }, 1000);
          });
          
          window.onafterprint = function() {
            window.close();
          };
        </script>
      </body>
      </html>
    `;

    // Créer une nouvelle fenêtre pour l'impression
    const printWindow = window.open('', '_blank', 'width=800,height=600');
    
    if (!printWindow) {
      alert("Veuillez autoriser les pop-ups pour imprimer la facture.");
      return;
    }
    
    // Écrire le contenu dans la nouvelle fenêtre
    printWindow.document.open();
    printWindow.document.write(printContent);
    printWindow.document.close();
    
  } catch (error) {
    console.error("Erreur lors de l'impression:", error);
    alert("Une erreur est survenue lors de l'impression. Veuillez réessayer.");
  }
};