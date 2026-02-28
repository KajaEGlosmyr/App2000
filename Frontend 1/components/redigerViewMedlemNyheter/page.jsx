'use client';
import { useEffect, useState } from 'react';
import './redigerViewMedlemNyheter.css';

/** 
AM Denne komponenten håndterer redigering av medlem nyheter for en spesifikk klubb.
AI hjelp: API-integrasjon, state management og feilhåndtering.
@param {string} klubbId - ID-en til klubben hvis medlem nyheter skal vises.  
*/


export default function RedigerViewMedlemNyheter({ klubbId }) {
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
        `${BASE_URL}/klubb/${klubbId}/medlemNyheter`,
        {
          method: 'GET',
          headers: {
            'Accept': 'application/json',
          },
        }
      );

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(errorText || `HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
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

  const handleUpdate = async () => {
    try {
      const response = await fetch(
        `${BASE_URL}/klubb/${klubbId}/medlemNyheter/${editingItem.id}`,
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
        const errorText = await response.text();
        throw new Error(errorText || `HTTP error! status: ${response.status}`);
      }

      // Check if response has content
      const contentLength = response.headers.get('content-length');
      if (contentLength === '0' || contentLength === null) {
        // If no content, just refresh the list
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
        `${BASE_URL}/klubb/${klubbId}/medlemNyheter/${itemId}`,
        {
          method: 'DELETE',
          headers: {
            'Accept': 'application/json',
          },
        }
      );

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(errorText || `HTTP error! status: ${response.status}`);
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
      <h2>Medlem Nytt</h2>
      {news.length === 0 ? (
        <p>No news available</p>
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