'use client';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import axios from 'axios';
import './lagNyKlubb.css';


/** 
AM Lager ny klubb med API fra kartverket.no. Her kan admin lage ny klubb og velge fylke og kommune 
og lage en klubb med faktiske kommuner ved hjelp fra kartverket.no.

AI hjelp: Feilhåndtering, API-integrasjon, state management, routing og finjustering for å hente fra lagret routies laget i backend. 
@returns {JSX.Element} LagNyKlubb
@param {function} onKlubbSelected - Callback-funksjon som kalles når en klubb er valgt.
*/


const LagNyKlubb = () => {
  const [klubbName, setKlubbName] = useState('');
  const [kommune, setKommune] = useState('');
  const [fylke, setFylke] = useState('');
  const [isCreating, setIsCreating] = useState(false);
  const [error, setError] = useState(null);
  const [fylker, setFylker] = useState([]);
  const [kommuner, setKommuner] = useState([]);
  
  const BASE_URL = process.env.NEXT_PUBLIC_DATABASE_URL;

  // Fetch fylker når komponenten lastes inn
  useEffect(() => {
    const fetchFylker = async () => {
      try {
        const response = await axios.get('https://api.kartverket.no/kommuneinfo/v1/fylker');
        console.log('API Response:', response.data);
        setFylker(response.data);
      } catch (error) {
        console.error('Error:', error);
        setError('Failed to load fylker. Please try again later.');
      }
    };
    fetchFylker();
  }, []);

  // Fetch kommuner når en fylke er valgt!! 
  useEffect(() => {
    if (fylke) {
      const fetchKommuner = async () => {
        try {
          // Finner fylkesnummeret til den valgte fylke
          const selectedFylke = fylker.find(f => f.fylkesnavn === fylke);
          if (!selectedFylke) return;
          

           const response = await axios.get(
            `https://api.kartverket.no/kommuneinfo/v1/fylker/${selectedFylke.fylkesnummer}`
            
          );
          console.log('Kommuner response:', response.data);
          setKommuner(response.data.kommuner);
        } catch (error) {
          console.error('Error fetching kommuner:', error);
          setError('Failed to load kommuner for selected fylke.');
        }
      };
      fetchKommuner();
    } else {
      setKommuner([]);
    }
  }, [fylke, fylker]);


  const handleCreate = async () => {
    if (!klubbName.trim() || !kommune.trim() || !fylke.trim()) {
      setError('All fields are required');
      return;
    }
    
    
    setIsCreating(true);
    setError(null);
  
    try {
      const formData = new FormData();
      formData.append('klubbNavn', klubbName);
      formData.append('kommune', kommune);
      formData.append('fylke', fylke);
      formData.append('ikkeMedlemNyheter', JSON.stringify([])); // Default empty array
      formData.append('medlemNyheter', JSON.stringify([])); // Default empty array
  
      console.log('Sending form data to server');
  
      const response = await axios.post(`${BASE_URL}/klubb/new`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
  
     alert('Klubb Laget!');
    } catch (err) {
      console.error('Error creating klubb:', err.response?.data || err.message);
      setError(err.response?.data?.message || 'Failed to create new klubb');
    } finally {
      setIsCreating(false);
    }
  };

  return (
    <div className="create-klubb-form">
    <h2>Lag Ny Klubb</h2>
    {error && <div className="error">{error}</div>}

    <div className="form-group">
      <label>Klubb Navn:</label>
      <input
        type="text"
        value={klubbName}
        onChange={(e) => setKlubbName(e.target.value)}
        placeholder="Enter klubb name"
      />
    </div>
    <div className="form-group">
        <label>Fylke:</label>
        <select
          value={fylke}
          onChange={(e) => setFylke(e.target.value)}
          style={{
            display: 'block',
            width: '100%',
            padding: '8px',
            fontSize: '16px',
            marginBottom: '20px'
          }}
        >
          <option value="">Velg Fylke</option>
          {fylker.map((fylke) => (
            <option key={fylke.fylkesnummer} value={fylke.fylkesnavn}>
              {fylke.fylkesnavn}
            </option>
          ))}
        </select>
      </div>

      <div className="form-group">
  <label>Kommune:</label>
  <select
    value={kommune}
    onChange={(e) => setKommune(e.target.value)}
    disabled={!fylke || isCreating}
    style={{
      display: 'block',
      width: '100%',
      padding: '8px',
      fontSize: '16px',
      border: '1px solid #ccc',
      borderRadius: '4px'
    }}
  >
    <option value="">Velg Kommune</option>
    {kommuner.map((kommune) => (
      <option key={kommune.kommunenummer} value={kommune.kommunenavn}>
        {kommune.kommunenavn}
      </option>
    ))}
  </select>
</div>
      

      <button onClick={handleCreate} disabled={isCreating}>
        {isCreating ? 'Creating...' : 'Lag Ny Klubb'}
      </button>
    </div>
  );
};

export default LagNyKlubb;