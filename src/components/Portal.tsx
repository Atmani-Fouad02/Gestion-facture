import React, { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';

interface PortalProps {
  children: React.ReactNode;
}

const Portal: React.FC<PortalProps> = ({ children }) => {
  // Créer un ref pour conserver la référence au div entre les rendus
  const containerRef = useRef<HTMLDivElement | null>(null);
  
  // Créer le conteneur au premier rendu si nécessaire
  if (!containerRef.current && typeof document !== 'undefined') {
    const div = document.createElement('div');
    div.className = 'portal-container';
    containerRef.current = div;
  }
  
  // Ajouter/supprimer le conteneur du DOM
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;
    
    // Ajouter le conteneur au body
    document.body.appendChild(container);
    
    // Nettoyer lors du démontage
    return () => {
      if (container && document.body.contains(container)) {
        document.body.removeChild(container);
      }
    };
  }, []);
  
  // Si nous n'avons pas de containeur ou si nous ne sommes pas dans un environnement navigateur, ne pas rendre
  if (!containerRef.current || typeof document === 'undefined') {
    return null;
  }
  
  // Rendre le contenu dans le portail
  return createPortal(children, containerRef.current);
};

export default Portal; 