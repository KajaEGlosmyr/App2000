
"use client";
import { useState, useEffect } from "react";
import axios from "axios";
import './style.css';

/**
 AM Komponent for å vise en liste av baner i en klubb.
 Viser hver bane i en liste med vekslende styling for annethvert element.
 
 @returns Liste av baner med vekslende styling - Hjelp fra AI!
 */
export default function BaneListe() {
  const [bane, setBane] = useState([]); // State som lagrer listen av baner
  const [loading, setLoading] = useState(true); // State for innlastingsstatus
  const [error, setError] = useState(null); // State for feilhåndtering

  const BASE_URL = process.env.NEXT_PUBLIC_DATABASE_URL; 

  // useEffect som kalles én gang når komponenten monteres
  useEffect(() => {
    fetchBane();
  }, []);

  /**
   * Henter banedata fra serveren og oppdaterer state.
   * Bruker axios for å gjøre GET-forespørsel fra dabatase.
   * setLoading er foreslått av AI!
   * @returns Oppdaterer bane
   * 
   */
  const fetchBane = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`${BASE_URL}/baner`);
      setBane(response.data);
    } catch (err) {
      console.error('Feil ved henting av baner:', err);
      setError('Kunne ikke laste baner. Prøv igjen senere.');
    } finally {
      setLoading(false);
    }
  };

  // Vis lastingsindikator mens data hentes - foreslått av AI!
  if (loading) return <div className="loading">Laster baner...</div>;

  
  // Returnerer en liste av baner
  return (
    <div className="bane-liste-container">
      <h2 className="bane-liste-tittel">Klubbens Baner</h2>
      <ul className="bane-liste">
        {bane.map((bane, index) => (
          // Skiller annethvert liste element med "Modulo-operatoren" for å gi ulik styling Hjelp fra AI!
          <li 
            className={`bane-element ${index % 2 === 0 ? "partall" : "oddetall"}`} 
            key={bane._id}
          >
            <p className="bane-navn">{bane.navn}</p>
            <p className="bane-info">{bane.baneAnnonsering}</p>
            {bane.status && <span className="bane-status">{bane.status}</span>}
          </li>
        ))}
      </ul>
    </div>
  );
}