'use client';
import { useEffect, useState } from 'react';
import './redigerViewIkkeMedlemNyheter.css';

/** 
AM Denne komponenten viser og redigerer nyheter for ikke-medlemmer i en klubb. 
Admin skal kunne redigere og slette nyheter. 
AI hjelp: API-integrasjon, state management og feilhåndtering.
@param {string} klubbId - ID-en til klubben hvis nyheter skal vises.   
*/




export default function RedigerViewIkkeMedlemNyheter({ klubbId }) {
  const [news, setNews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [editingItem, setEditingItem] = useState(null);

  const BASE_URL = process.env.NEXT_PUBLIC_DATABASE_URL;

  const fetchNews = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await fetch(
        `${BASE_URL}/klubb/${klubbId}/ikkeMedlemNyheter`,
        {
          method: 'GET',
          headers: {
            'Accept': 'application/json',
          },
        }
      );

      if (!response.ok) {
       
        let errorData;
        try {
          errorData = await response.json();
        } catch {
          errorData = { message: response.statusText || `HTTP error ${response.status}` };
        }
        throw new Error(errorData.message);
      }

      
      const contentLength = response.headers.get('content-length');
      if (contentLength === '0') {
        setNews([]);
        return;
      }
      // Sjekker om responsen har innhold før parsing!
      const data = await response.json();
      // AI hjelp: Sjekker om data er en array før oppdatering av state
      setNews(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error('Fetch error:', err);
      setError(err.message || 'Failed to load news');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (klubbId) fetchNews();
  }, [klubbId]);

  const handleEdit = (item) => {
    setEditingItem({ ...item });
  };
  // hondterer oppdatering av nyhet
  const handleUpdate = async () => {
    try {
      const response = await fetch(
        `${BASE_URL}/klubb/${klubbId}/ikkeMedlemNyheter/${editingItem.id}`,
        {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            'Accept': 'application/json',
          },
          body: JSON.stringify({
            mainText: editingItem.mainText,
            subText: editingItem.subText || ''
          }),
        }
      );

      if (!response.ok) {
        let errorData;
        try {
          errorData = await response.json();
        } catch {
          errorData = { message: response.statusText || `HTTP error ${response.status}` };
        }
        throw new Error(errorData.message);
      }

      // sjekker om responsen har innhold før parsing
      const contentLength = response.headers.get('content-length');
      if (contentLength === '0') {
        await fetchNews();
        setEditingItem(null);
        return;
      }

      const updatedItem = await response.json();
      
      setNews(prevNews =>
        prevNews.map(item => item.id === editingItem.id ? updatedItem : item)
      );
      setEditingItem(null);
    } catch (err) {
      console.error('Update error:', err);
      setError(err.message || 'Failed to update news item');
    }
  };

  const handleDelete = async (itemId) => {
    try {
      const response = await fetch(
        `${BASE_URL}/klubb/${klubbId}/ikkeMedlemNyheter/${itemId}`,
        {
          method: 'SLETT',
          headers: {
            'Accept': 'application/json',
          },
        }
      );

      if (!response.ok) {
        let errorData;
        try {
          errorData = await response.json();
        } catch {
          errorData = { message: response.statusText || `HTTP error ${response.status}` };
        }
        throw new Error(errorData.message);
      }

      
      const contentLength = response.headers.get('content-length');
      if (contentLength !== '0') {
        await response.json(); 
      }

      setNews(prevNews => prevNews.filter(item => item.id !== itemId));
    } catch (err) {
      console.error('Delete error:', err);
      setError(err.message || 'Failed to delete news item');
    }
  };

  if (loading) return <div>Loading news...</div>;
  if (error) return <div className="error-message">Error: {error}</div>;

  return (
    <div className="news-container">
      <h2>Ikke-Medlem Nytt</h2>
      {news.length === 0 ? (
        <p>Ingen Nyheter</p>
      ) : (
        <ul>
          {news.map((item) => (
            <li key={item.id}>
              {editingItem?.id === item.id ? (
                <div>
                  <input
                    type="text"
                    value={editingItem.mainText || ''}
                    onChange={(e) => 
                      setEditingItem({...editingItem, mainText: e.target.value})
                    }
                  />
                  <textarea
                    value={editingItem.subText || ''}
                    onChange={(e) => 
                      setEditingItem({...editingItem, subText: e.target.value})
                    }
                  />
                  <button onClick={handleUpdate}>Lagre</button>
                  <button onClick={() => setEditingItem(null)}>Avbryt</button>
                </div>
              ) : (
                <div>
                  <h3>{item.mainText}</h3>
                  {item.subText && <p>{item.subText}</p>}
                  <button onClick={() => handleEdit(item)}>Endre</button>
                  <button onClick={() => handleDelete(item.id)}>Slett</button>
                </div>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}