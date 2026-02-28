'use client';
import { useState } from 'react';
import axios from 'axios';
import './inputTextBoxMedlem.css';

 /**
  AM Denne komponenten lar brukeren legge til nyheter for medlemmer i en klubb.
  AI hjelp: Laget en komponent for å sende nyheter til klubbsiden for medlemmer. Bruker axios for å sende POST-forespørsel til serveren.
  Håndterer feil og suksessmeldinger etter mye feilsøking.
  @param {string} klubbId - ID-en til klubben der nyhetene skal legges til.
  */
export default function InputTextBoxMedlem({ klubbId }) {
  const [mainText, setMainText] = useState('');
  const [subText, setSubText] = useState('');
  const [status, setStatus] = useState('');

  const BASE_URL = process.env.NEXT_PUBLIC_DATABASE_URL;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatus('Sending...');

    if (!klubbId) {
      setStatus('Feil: klubbId mangler');
      return;
    }

    try {
      const url = `${BASE_URL}/klubb/${klubbId}/medlemNyheter`;
      const response = await axios.post(url, {
        mainText: mainText.trim(),
        subText: (subText || '').trim()
      });

      console.log('Full response:', response.data);
      setStatus('Lagret!');
      setMainText('');
      setSubText('');
    } catch (err) {
      console.error('Full error:', err);
      setStatus(`Error: ${err.response?.data?.message || err.message}`);
    }
  };

  return (
    <div className="inputTextBox">
      <h3>Nyheter KUN for medlemmer</h3>
      <form onSubmit={handleSubmit}>
        <input
          value={mainText}
          onChange={(e) => setMainText(e.target.value)}
          placeholder="Tittel*"
          required
        />
        <textarea
          value={subText}
          onChange={(e) => setSubText(e.target.value)}
          placeholder="Undertekst*"
        />
        <button type="submit">
          {status.includes('Sending') ? 'Saving...' : 'Lagre'}
        </button>
      </form>
      {status && (
        <p className={status.includes('Error') ? 'error' : 'success'}>
          {status}
        </p>
      )}
    </div>
  );
}
