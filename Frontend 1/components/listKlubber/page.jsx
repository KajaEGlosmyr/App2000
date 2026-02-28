'use client';
import { useState, useEffect } from 'react';
import axios from 'axios';
import './listKlubber.css';

/** 
AM En komponent som lar brukeren velge en klubb fra en liste. Alle klubbene hentes fra en API-endepunkt.
AI hjelp: finjustering i return og feilhåndtering. 
@returns {JSX.Element} KlubbSelector
@param {function} onKlubbSelected - Callback-funksjon som kalles når en klubb er valgt.
*/



export default function KlubbSelector({ onKlubbSelected }) {
  const [klubber, setKlubber] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  // AM henter klubbId fra parent!
  const [selectedKlubb, setSelectedKlubb] = useState('');

  const BASE_URL = process.env.NEXT_PUBLIC_DATABASE_URL;

  useEffect(() => {
    const fetchKlubber = async () => {
      try {
        setLoading(true);
        setError(null);
        
        const response = await axios.get(`${BASE_URL}/klubb`);
        setKlubber(response.data);
      } catch (err) {
        setError(err.message || 'Failed to load klubber');
      } finally {
        setLoading(false);
      }
    };

    fetchKlubber();
  }, []);

  const handleChange = (e) => {
    const klubbId = e.target.value;
    setSelectedKlubb(klubbId);
    onKlubbSelected(klubbId); // Pass the selected klubbId to parent
  };

  if (loading) return <div>Loading klubber...</div>;
  if (error) return <div className="error">Error: {error}</div>;

  return (
    <div className="klubb-selector">
      <label htmlFor="klubb-select">Velg Klubb:</label>
      <select
        id="klubb-select"
        value={selectedKlubb}
        onChange={handleChange}
        disabled={loading}
      >
        <option value="">-- Ingen Klubb --</option>
        {klubber.map((klubb) => (
          <option key={klubb._id} value={klubb._id}>
            {klubb.klubbNavn} ({klubb.kommune}, {klubb.fylke})
          </option>
        ))}
      </select>
    </div>
  );
}