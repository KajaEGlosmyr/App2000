
'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import './banerPlateAdmin.css';
import Link from 'next/link';
import axios from 'axios';


/** 
AM Denne komponenten lager en ny bane til klubb.

AI hjelp: API-integrasjon, state management, routing
@param {string} klubbId - ID-en til klubben der banen skal legges til.
*/



const BanerPlateAdmin = ({ klubbId }) => {

  const BASE_URL = process.env.NEXT_PUBLIC_DATABASE_URL;

  const router = useRouter();
  const [buttons, setButtons] = useState();
  const [klubber, setKlubber] = useState([]);
  const [selectedKlubb, setSelectedKlubb] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [banere, setBanere] = useState([]);


  // Fetch all klubber on component mount
  useEffect(() => {
    const fetchKlubber = async () => {
      try {
        const response = await axios.get(`${BASE_URL}/baner/${klubbId}`);
        setKlubber(response.data);
        setLoading(false);
      } catch (err) {
        setError(err.message || 'Failed to load klubber');
        setLoading(false);
      }
    };

    fetchKlubber();
  }, []);



const handleAddButtonClick = () => {
  router.push(`/baner/endre?klubbId=${selectedKlubb}`);
};



  return (
    <div className="baner-container">
      <div className="baner-buttons-grid">
        {/* Existing banere */}
        {banere.map((baner) => (
          <button
            key={baner._id}
            className="baner-button"
            onClick={() => handleBanerClick(baner._id)}
          >
            {baner.navn} 
          </button>
        ))}
        
        {/* Legg til ny bane */}
        <button 
          className="baner-button add-button" 
          onClick={handleAddButtonClick}
        >
          <p className="textLeggTil">+ Legg til Bane</p>
        </button>
      </div>
    </div>
  );
};

export default BanerPlateAdmin;