'use client';
import { useState, useEffect } from 'react';
import axios from 'axios';
import './slettKlubb.css';


/*
AM slatter klubb via en combobox 
AI hjelp: API-integrasjon, state management, routing og masse feilsøking.
*/


const SlettKlubb = () => {

  const BASE_URL = process.env.NEXT_PUBLIC_DATABASE_URL;

  const [klubber, setKlubber] = useState([]);
  const [selectedKlubb, setSelectedKlubb] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteResult, setDeleteResult] = useState(null);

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

  const handleDelete = async () => {
    if (!selectedKlubb) {
      setError('Please select a klubb first');
      return;
    }
    // extra sjekk for sikkerhet
    if (!confirm(`Er du helt sikker på at du vil slette denne klubben?`)) {
      return;
    }

    setIsDeleting(true);
    setError(null);
    setDeleteResult(null);

    try {
      const response = await axios.delete(`${BASE_URL}/klubb/${selectedKlubb}`);
      setDeleteResult(`Successfully deleted klubb`);
      // Refresh the list after deletion
      const updatedResponse = await axios.get(`${BASE_URL}/klubb`);
      setKlubber(updatedResponse.data);
      setSelectedKlubb('');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to delete klubb');
    } finally {
      setIsDeleting(false);
    }
  };

  if (loading) return <div>Loading klubber...</div>;
  if (error) return <div className="error">Error: {error}</div>;

  return (
    <div className="delete-klubb-container">
      <div className="klubb-selector">
        <label htmlFor="klubb-select">Velg en klubb du ønsker å slette:</label>
        <select
          id="klubb-select"
          value={selectedKlubb}
          onChange={(e) => setSelectedKlubb(e.target.value)}
          disabled={loading || isDeleting}
        >
          <option value="">-- Velg en klubb --</option>
          {klubber.map((klubb) => (
            <option key={klubb._id} value={klubb._id}>
              {klubb.klubbNavn} ({klubb.kommune}, {klubb.fylke})
            </option>
          ))}
        </select>
      </div>

      {selectedKlubb && (
        <button
          onClick={handleDelete}
          disabled={isDeleting}
          className="delete-button"
        >
          {isDeleting ? 'Deleting...' : 'Slett valgt klubb'}
        </button>
      )}

      {deleteResult && <div className="success-message">{deleteResult}</div>}
      {error && <div className="error-message">{error}</div>}
    </div>
  );
};

export default SlettKlubb;