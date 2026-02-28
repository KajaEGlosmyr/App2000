
"use client";
import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import axios from 'axios';
import './banerPlate.css';

/**
 * AM Komponent for å vise knapper for diskgolfbaner
Viser knapper for alle baner til en klubb, med navn og bilde
Når du klikker på en knapp, går du til den banens side

AI Hjelp: Hentet eksempelkode for API-kall og routing
Komponent som viser knapper for alle baner til en golfklubb
@param klubbId - ID-en til golfklubben vi skal vise baner for
@return Returnerer en liste med knapper - en for hver bane
  
*/
const BanerPlate = ({ klubbId }) => {
  const [baner, setBaner] = useState([]); // Her lagrer vi listen av golfbaner
  const [error, setError] = useState(null); // Her lagrer vi feilmeldinger
  const router = useRouter();

  const BASE_URL = process.env.NEXT_PUBLIC_DATABASE_URL;

  // Henter banelisten når komponenten starter eller når klubbId endres
  useEffect(() => {
    if(klubbId) fetchBaner();
  }, [klubbId]);

  // Henter alle baner fra API-et
  const fetchBaner = async () => {
    try {
      const response = await axios.get(`${BASE_URL}/baner/${klubbId}`);
      setBaner(response.data);
    } catch (error) {
      console.error('Error fetching baner:', error);
      setError('Kunne ikke hente baner. Vennligst prøv igjen senere.');
    }
  };

  // Går til en spesifikk bane når brukeren klikker på knappen
  const handleButtonClick = (id) => {
    router.push(`/baner?_id=${id}`);
  };

  // Viser feilmelding hvis noe gikk galt
  if (error) {
    return <div className="error-message">{error}</div>;
  }

  // Viser "laster..." mens vi henter data
  if (baner.length === 0) {
    return <div className="loading-message">Laster baner...</div>;
  }

  // Viser selve knappene for hver bane
  return (
    <div className="banerPlate">
      {baner.map((bane) => (
        <div key={bane._id} className="baner-button-container">
          <button
            className="baner-button"
            onClick={() => handleButtonClick(bane._id)}
          >
            <img 
              src="/spillikon/hull.png" 
              alt={`Logo for ${bane.navn}`} 
              className="logo"
            />
            <span>{bane.navn}</span>
          </button>
        </div>
      ))}
    </div>
  );
};

export default BanerPlate;