'use client';
import { useState } from 'react';
import axios from 'axios';
import './inputTextBoxIkkeMedlem.css';
/**  
AM Denne komponenten lar brukeren sende nyheter til klubbsiden for ikke-medlemmer.
AI hjelp:  
Laget en komponent for å sende nyheter til klubbsiden for ikke-medlemmer. Bruker axios for å sende POST-forespørsel til serveren.
Samt ekstra Håndterer feil og suksessmeldinger etter muye feilsøking.
@param {string} klubbId - ID-en til klubben der nyhetene skal legges til.
*/
export default function InputTextBoxIkkeMedlem({ klubbId }) {
  const BASE_URL = process.env.NEXT_PUBLIC_DATABASE_URL;

  const [mainText, setMainText] = useState('');
  const [subText, setSubText] = useState('');
  const [status, setStatus] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatus('Sending...');

    if (!klubbId) {
      setStatus('Feil: klubbId mangler');
      return;
    }

    try {
      const url = `${BASE_URL}/klubb/${klubbId}/ikkeMedlemNyheter`;

      const response = await axios.post(url, {
        mainText: mainText.trim(),
        subText: (subText || '').trim()
      });

      console.log('Success response:', response.data);
      setStatus('Lagret!');
      setMainText('');
      setSubText('');
    } catch (err) {
      console.error('Request failed:', err);
      setStatus(`Error: ${err.response?.data?.message || err.message}`);
    }
  };

  return (
    <div className="inputTextBox">
      <h3>Nyheter for klubbsiden (alle)</h3>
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
