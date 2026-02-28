'use client';

import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './turneringPlateAdmin.css';
import { nyVarsel } from './../../varsel/varsel.jsx';

/**
AM Denne komponenten lar brukeren opprette et nytt arrangement for en klubb på en besert bane.
AI hjelp: API-integrasjon, state management, form handling og feilhåndtering.
 @param {string} klubbId - ID-en til klubben der arrangementet skal opprettes.
 */

const TurneringPlateAdmin = ({ klubbId }) => {
  const [bane, setBane] = useState('');
  const [dato, setDato] = useState('');
  const [hovedText, setHovedText] = useState('');
  const [subText, setSubText] = useState('');
  const [baner, setBaner] = useState([]);
  const [loadingBaner, setLoadingBaner] = useState(true);
  const [error, setError] = useState(null);
  const [spillNr, setSpillNr] = useState(null);

  const BASE_URL = process.env.NEXT_PUBLIC_DATABASE_URL;

  useEffect(() => {
    const fetchBaner = async () => {
      if (!klubbId) {
        setLoadingBaner(false);
        return;
      }
      
      try {
        const response = await axios.get(`${BASE_URL}/baner/${klubbId}`);
        setBaner(response.data || []);
        setError(null);
      } catch (error) {
        console.error('Error fetching baner:', error);
        setError('Kunne ikke hente baner. Vennligst prøv igjen senere.');
        setBaner([]);
      } finally {
        setLoadingBaner(false);
      }
    };

    fetchBaner();
  }, [klubbId, BASE_URL]);

  useEffect(() => {
    hentNyttSpillnummer();
  })

  const hentNyttSpillnummer = async() => {
    try{
      const response = await axios.get(`${BASE_URL}/spill/siste`);
      console.log("nytt spillnr:" + (response.data[0].spillNr + 1))
      setSpillNr(response.data[0].spillNr + 1);
    }catch (e) {
      console.error('feil ved lagring av spill:', e);
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!bane || !dato || !hovedText || !subText) {
      alert('Vennligst fyll ut alle feltene');
      return;
    }

    /**
     * SI poster et spill for å "starte" turnering (for å holde på spillNr som skal brukes i turnering, så ingen andre tar det)
     */
    const postSpill = async() => {
      const spill = {
        baneid: bane,
        banenavn: "Dette er et objekt for å starte turnering",
        brukerid: "",
        brukernavn: "",
        spillNr: spillNr,
        dato: new Date(),
        spillPågår: true,
        hull: [],
      }
      try{
          const response = await axios.post(`${BASE_URL}/spill`, spill)
          console.log("spill lagret:", response.data);
      } catch (e) {
          console.error('feil ved lagring av spill:', e);
      }
    }

    const arrangementData = {
      bane,
      dato,
      hovedText,
      subText,
      klubb: klubbId,
      spillNr: spillNr
    };

    try {
      const response = await axios.post(`${BASE_URL}/arrangements`, arrangementData); 
      console.log('Arrangement created:', response.data);
      const turneringid = response.data._id 
      alert('Arrangement opprettet!');
      // Reset form
      setBane('');
      setDato('');
      setHovedText('');
      setSubText('');

      postSpill();
      nyVarsel({  varsler_id: bane, 
                  overskrift: hovedText, 
                  route:`/turnering/arrangement?_id=${turneringid}`, 
                  tekst:`${klubbId} har lagt til et nytt arrangement`});
    } catch (error) {
      console.error('Error creating arrangement:', error);
      alert('Kunne ikke opprette arrangement.');
    }
  };

  return (
    <div className="turnering-plate-admin">
      <h2>Opprett nytt Turnering</h2>
      
      
      {error && <p className="error-message">{error}</p>}
      
      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label htmlFor="bane">Bane</label>
          {loadingBaner ? (
            <p>Laster baner...</p>
          ) : baner.length === 0 ? (
            <p>Ingen baner tilgjengelig for denne klubben</p>
          ) : (
            <select
              id="bane"
              value={bane}
              onChange={(e) => setBane(e.target.value)}
              required
            >
              <option value="">Velg bane</option>
              {baner.map((baneItem) => (
                <option key={baneItem._id} value={baneItem._id}>
                  {baneItem.navn}
                </option>
              ))}
            </select>
          )}
        </div>
        
        <div className="form-group">
          <label htmlFor="dato">Dato</label>
          <input
            type="date"
            id="dato"
            value={dato}
            onChange={(e) => setDato(e.target.value)}
            required
          />
        </div>
        
        <div className="form-group">
          <label htmlFor="hovedText">Hovedtekst</label>
          <input
            type="text"
            id="hovedText"
            value={hovedText}
            onChange={(e) => setHovedText(e.target.value)}
            required
          />
        </div>
        
        <div className="form-group">
          <label htmlFor="subText">Subtekst</label>
          <textarea
            id="subText"
            value={subText}
            onChange={(e) => setSubText(e.target.value)}
            required
          />
        </div>
        
        <button type="submit" className="submit-button">
          Opprett arrangement
        </button>
      </form>
    </div>
  );
};

export default TurneringPlateAdmin;