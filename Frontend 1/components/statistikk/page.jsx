 // KK
'use client';

import React, { useState, useEffect, useContext } from 'react';
import './statistikk.css';
import BlogListe from '../blogListe/page';
import { BrukerContext } from "@/app/context/BrukerProvider";

// V7 KK - Det er satt på useStates og useEffects for dynamisk endring av data for alt som skulle trenge det.
// Mounter ut liste med banenavn, score og eventuelt dato
// Sorteres etter siste spill (default). Har to knapper til å endre sortering
// Antall spill og gjennomsnittscore i egen blokk over spilliste.

const Statistikk = () => {
  
  /* AM BASE_URL PAKKE!

  const BASE_URL = process.env.NEXT_PUBLIC_DATABASE_URL;
  const response = await axios.get(`${BASE_URL}/baner`);

  */

  // KK
  
  const { bruker } = useContext(BrukerContext);

  const id = bruker?._id;

  const [spillData, setSpillData] = useState([]);
  const [sortering, setSortering] = useState("siste");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [antallSpill, setAntallSpill] = useState(null);
  const [sortertData, setSortertData] = useState([]);
  const [gjennomsnittScore, setGjennomsnittScore] = useState(null);
    
  const BASE_URL = process.env.NEXT_PUBLIC_DATABASE_URL;

  useEffect(() => {
    if (!id) return; // Venter til bruker er lastet inn
    setError(null); // Nullsetter error

    const fetchSpillData = async () => {
      try {
        const response = await fetch(`${BASE_URL}/spill/bruker/${id}`); // Sender med innlogget brukerId for å finne alle brukerens spill
        if (!response.ok) {
          throw new Error('Failed to fetch spill data');
        }
        const data = await response.json();
        setSpillData(data); // Setter dataen i useState        
      } catch (error) {
        console.error('Error fetching spill data:', error);
        setError('Noe gikk galt under henting av spill.');
      } finally {
        setLoading(false); // Setter loading til false etter fetchingen
      }
    };  
    fetchSpillData();
  }, []); // Fetcher data kun etter første render   

  // Funksjon for å få sortert liste, etter beste eller siste
  useEffect(() => {
    const hentSortertData = () => {
      const kopiert = [...spillData]; // Muterer ikke originalen direkte
  
      if (sortering === "beste") {
        return kopiert.sort((a, b) => {
          const sumA = a.hull.reduce((s, h) => s + h.par, 0);
          const sumB = b.hull.reduce((s, h) => s + h.par, 0);
          return sumA - sumB; // Lavere score skulle vel være bedre
        });
      } else {
        return kopiert.sort((a, b) => new Date(b.dato) - new Date(a.dato));
      }
    };    
    setSortertData(hentSortertData());
  }, [spillData, sortering]);

  // KK AI assist - Avrunder til heltal
  useEffect(() => {
    setGjennomsnittScore(
      spillData.length > 0
        ? Math.round(
            spillData.reduce((acc, spill) => {
              const score = spill.hull.reduce((sum, h) => sum + h.par, 0);
              return acc + score;
            }, 0) / spillData.length
          )
        : 0
    );
  }, [spillData]);
  
  // KK AI assist - Funksjon for å få pent datoformat. Blir kun brukt hvis vi vil ha dato i statistikken
  const formatDato = (datoStr) => { 
    const dato = new Date(datoStr);
    const day = String(dato.getDate()).padStart(2, "0");
    const month = String(dato.getMonth() + 1).padStart(2, "0");
    const year = dato.getFullYear();
    return `${day}.${month}.${year}`;
  };


  // Setter antall spill
  useEffect(() => {
    if (spillData) {
      setAntallSpill(spillData.length);
    }    
  }, [spillData])
  

  return (
    <div>
      {/* Fire forskjellige conditional renderings under*/}

      {/* For loading */}
      {loading && <div className='stat-beskjed'>Laster spillstatistikk...</div>}

      {/* For data funnet */}
      {!loading && sortertData && spillData.length > 0 && (
        <div className="statistikk-wrapper">
          <h2 className='statistikk-headline'>Statistikk</h2>
          <div className="statistikk-container">
            <div className="stat-box stat-box-venstre">
              <h2>{antallSpill}</h2>
              <p className='stat-beskrivelse'>antall spill</p>
            </div>
            <div className="stat-box stat-box-høyre">
              <h2>{gjennomsnittScore > 0 ? `+${gjennomsnittScore}` : gjennomsnittScore}</h2> {/* Legger til et plusstegn hvis det er et positivt tall */}
              <p className='stat-beskrivelse'>i gjennomsnitt</p>
            </div>
          </div>
          <BlogListe>
            <div className="spillsortering">
              <button className={`btnSorter btnSorterSiste ${sortering === "siste" ? "aktiv" : ""}`} onClick={() => setSortering("siste")}>Siste</button>
              <button className={`btnSorter btnSorterBeste ${sortering === "beste" ? "aktiv" : ""}`} onClick={() => setSortering("beste")}>Beste</button>
            </div>
            {sortertData.slice(0, 10).map((spill) => (
              <div key={spill._id}>
                <div className="statlinje">                            
                  {/* dato kan kanskje vurderes */}
                  {/* <div>{formatDato(spill.dato)} på {spill.banenavn}</div> */}
                  <div>{spill.banenavn}</div>
                  <div>{spill.hull.reduce((sum, h) => sum + h.par, 0)}</div>
                </div>
              </div>
            ))}
          </BlogListe>
        </div>
      )}

      {/* For ingen spill funnet */}
      {!loading && spillData?.length === 0 && !error && (
        <div className="statistikk-wrapper">
          <h2 className='statistikk-headline'>Statistikk</h2>
          <div className="statistikk-container">
            <div className="stat-box stat-box-venstre">
              <h2>0</h2>
              <p className='stat-beskrivelse'>antall spill</p>
            </div>
            <div className="stat-box stat-box-høyre">
              <h2>0</h2>
              <p className='stat-beskrivelse'>i gjennomsnitt</p>
            </div>
          </div>
          <BlogListe>
            <div className="spillsortering">
              <button className={`btnSorter btnSorterSiste ${sortering === "siste" ? "aktiv" : ""}`}>Siste</button>
              <button className={`btnSorter btnSorterBeste ${sortering === "beste" ? "aktiv" : ""}`}>Beste</button>
            </div>
            <div>Foreløpig ingen spill</div>
          </BlogListe>
        </div>
      )}

      {/* For error ved henting av data */}
      {!loading && error && <div className='stat-beskjed'>{error}</div>}    
    </div>    
  );
};

export default Statistikk;
