'use client';
import { useEffect, useState } from 'react';
import axios from 'axios';
import './viewIkkeMedlemNyheter.css';

/**
AM Denne komponenten henter og viser nyheter for ikke-medlemmer av en klubb.
AI hjelp: API-integrasjon, state management og feilhåndtering.
@param {string} klubbId - ID-en til klubben hvis nyheter skal vises.
*/
export default function ViewIkkeMedlemNyheter({ klubbId }) {
  const [news, setNews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const BASE_URL = process.env.NEXT_PUBLIC_DATABASE_URL;

  useEffect(() => {
    const fetchNews = async () => {
      if (!klubbId) {
        setError('Ingen klubbId angitt.');
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        setError(null);

        const apiUrl = `${BASE_URL}/klubb/${klubbId}/ikkeMedlemNyheter`;
        console.log('Henter nyheter fra:', apiUrl);

        const response = await axios.get(apiUrl);
        console.log('Responsdata:', response.data);

        setNews(Array.isArray(response.data) ? response.data : []);
      } catch (err) {
        console.error('Feil ved henting av nyheter:', err);
        setError(err.response?.data?.message || err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchNews();
  }, [klubbId]);

  if (loading) return <div>Laster nyheter...</div>;
  if (error) return <div className="error-message">Feil: {error}</div>;

  return (
    <div className="news-container">
      <h2>Informasjon</h2>
      {news.length === 0 ? (
        <p>Ingen nyheter tilgjengelig</p>
      ) : (
        <ul>
          {news.map((item, index) => (
            <li key={index}>
              <h3>{item.mainText}</h3>
              {item.subText && <p>{item.subText}</p>}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
