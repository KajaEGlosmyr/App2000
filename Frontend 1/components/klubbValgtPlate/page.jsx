'use client';

import React, { useEffect, useState } from 'react';
import axios from 'axios';
import './klubbValgtPlate.css';

/**
AM Komponent for å vise Klubbnavn og om man ønsker komponenter inni den.
AI hjerlp: errorhondtering og datahenting, kan legge inn "children"
for å fyle komponenten men har valgt å holde den tom.
@return  Returnerer en platekomponent med klubbinformasjon
@param klubbId - ID-en til golfklubben vi skal vise informasjon for
@param children - Komponenter som skal vises inni denne komponenten
 */
export default function KlubbValgtPlate({ klubbId, children }) {
  
  const [klubbNavn, setKlubbNavn] = useState('Laster...');
  const [error, setError] = useState(null);
 
  const BASE_URL = process.env.NEXT_PUBLIC_DATABASE_URL;

  // Effekt for å hente klubbdata når klubbId endrer seg
  useEffect(() => {
    const fetchKlubbNavn = async () => {
      try {
        setError(null); // Nullstill feil før nytt forsøk

        // Hvis ingen klubbId er gitt, vis feilmelding og avbryt
        if (!klubbId) {
          setError('Ingen klubb valgt.');
          return; // Viktig: Avbryt funksjonen tidlig her
        }

        // Hent klubbdata fra API
        const response = await axios.get(`${BASE_URL}/klubb/${klubbId}`);
        
        // Sjekk om responsen inneholder klubbnavn
        if (response.data && response.data.klubbNavn) {
          setKlubbNavn(response.data.klubbNavn);
        } else {
          setError('Fant ikke klubben.');
        }
      } catch (err) {
        console.error('Feil ved henting av klubb:', err);
        setError('Kunne ikke hente klubbdata.');
      }
    };
    
    fetchKlubbNavn();
  }, [klubbId]); // Avhenger av klubbId - kjører på endring

 
  return (
    <div className="klubb-valgt-plate">
      <div className="klubb-header">
        
        <h2>{error || klubbNavn}</h2>
      </div>
     
      {children}
    </div>
  );
}