'use client';

// KG
import React, { useEffect, useState, useContext, useMemo } from 'react';
import axios from 'axios';
import { useRouter } from 'next/navigation';
import './turneringer.css';
import BlogListe from "../../components/turneringPlate/page";
import Footer from '../../components/footer/page';
import { BrukerContext } from '@/app/context/BrukerProvider';

/* Her får man opp alle turneringene fra databasen.*/


const TurneringerPage = () => {
  const [arrangementer, setArrangementer] = useState([]);
  const [baner, setBaner] = useState([]);
  const [filter, setFilter] = useState('');
  const context = useContext(BrukerContext);
  const router = useRouter();

  const BASE_URL = process.env.NEXT_PUBLIC_DATABASE_URL;

  // Hjelp av IA
  // Får å hente ut bane informasjonen fra baner tabellen i databasen
  const baneLookup = useMemo(() => {
    return baner.reduce((acc, bane) => {
      acc[bane._id] = {
        navn: bane.navn,
        fylke: bane.fylke,
        kommune: bane.kommune
      };
      return acc;
    }, {});
  }, [baner]);

  // får å hente ut bane og sette den sammen med baneid fra arrangementer tabellen
  const getBaneNavn = (baneId) => baneLookup[baneId]?.navn || 'Ukjent bane';
  const getBaneFylke = (baneId) => baneLookup[baneId]?.fylke || 'Ukjent fylke';
  const getBaneKommune = (baneId) => baneLookup[baneId]?.kommune || 'Ukjent kommune';

  // Henter arrangementer og baner fra databasen
  useEffect(() => {
    const fetchData = async () => {
      try {
        const [arrResponse, banerResponse] = await Promise.all([
          axios.get(`${BASE_URL}/arrangements`),
          axios.get(`${BASE_URL}/baner`)
        ]);
        setArrangementer(arrResponse.data);
        setBaner(banerResponse?.data);
      } catch (error) {
        console.error('Error fetching data:', error);
      }
    };

    fetchData();
  }, []);

  // søke på bane navn, fylke og kommune i søkefelt
  const filteredArrangement = arrangementer.filter(arrangement => {
    const searchText = filter.toLowerCase();
    const baneNavn = getBaneNavn(arrangement.bane).toLowerCase();
    const baneFylke = getBaneFylke(arrangement.bane).toLowerCase();
    const baneKommune = getBaneKommune(arrangement.bane).toLowerCase();
    
    return (
      baneNavn.includes(searchText) ||
      arrangement.klubb.toLowerCase().includes(searchText) ||
      baneFylke.includes(searchText) ||
      baneKommune.includes(searchText)
    );
  });

  const handleKlikk = (id) => {
    if (!id) {
      console.error('Mangler arrangement ID');
      return;
    }
    router.push(`/turnering/arrangement?_id=${id}`);
  };

  return (
    <div>
      <div className="container">
        {filteredArrangement.map((arrangement, index) => (
          <div 
            key={arrangement._id} 
            className="blog-item"
            onClick={() => handleKlikk(arrangement._id)}
            style={{ cursor: 'pointer' }}
          >
            <BlogListe 
              filter={arrangement}
              bane={getBaneNavn(arrangement.bane)}
              dato={arrangement.dato}
              hovedText={arrangement.hovedText}
              subText={arrangement.subText}
              sted={`${getBaneFylke(arrangement.bane)}, ${getBaneKommune(arrangement.bane)}`}
              index={index}
            />
          </div>
        ))}
      </div>
      <Footer />
    </div>
  );
};

export default TurneringerPage;