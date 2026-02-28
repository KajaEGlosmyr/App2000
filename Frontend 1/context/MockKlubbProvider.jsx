'use client';

import React, { createContext, useState, useEffect } from 'react';

export const MockKlubbContext = createContext();

const MockKlubbProvider = ({ children }) => {
  const [klubbData, setKlubbData] = useState({
    _id: "",
    klubbNavn: '',
    ikkeMedlemNyheter: [],
    medlemNyheter: [],
  }); // Initialize with empty/default values
  const [loading, setLoading] = useState(true); // State to handle loading

  useEffect(() => {
    const fetchKlubbData = async () => {
      try {
        const response = await fetch('http://localhost:5001/api/klubb/');
        if (!response.ok) {
          throw new Error('Failed to fetch klubb data');
        }
        const data = await response.json();
        setKlubbData(data); // Set the fetched data
      } catch (error) {
        console.error('Error fetching klubb data:', error);
      } finally {
        setLoading(false); // Set loading to false after fetching
      }
    };

    fetchKlubbData();
  }, []); // Fetch data only once when the component mounts

  if (loading) {
    return <div>Loading klubb data...</div>; // Show a loading message while fetching data
  }
/*
  if (!klubbData || !klubbData._id) {
    return <div>No klubb data available</div>; // Handle case where no data is available
  }
**/
  return (
    <MockKlubbContext.Provider value={klubbData}>
      {children}
    </MockKlubbContext.Provider>
  );
};

export default MockKlubbProvider;