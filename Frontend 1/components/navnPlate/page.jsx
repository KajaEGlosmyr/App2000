// AM Navnplate med bilde og navn

/*
AM
AI hjelp:  
*/


  /* BASE_URL PAKKE!

  const BASE_URL = process.env.DATABASE_URL; 

  const response = await axios.get(`${BASE_URL}/baner`);

  */

"use client";
import React from 'react';
import './navnPlate.css';
import { useState, useEffect } from 'react';
import axios from 'axios';
import Link from 'next/link';

const NavnPlate = ({ firstName, lastName, valgtKlubb, brukerType }) => {
  const [klubbNavn, setKlubbNavn] = useState('');

  const BASE_URL = process.env.NEXT_PUBLIC_DATABASE_URL;

    useEffect(() => {
        const fetchKlubbNavn = async () => {
            if (!valgtKlubb) {
                setKlubbNavn('Ingen klubb valgt');
                return;
            }

            try {
              // Fetch klubbNavn fra api for å hente klubbnavn
                const response = await axios.get(`${BASE_URL}/klubb/${valgtKlubb}`);
                setKlubbNavn(response.data.klubbNavn || 'Ukjent klubb');
            } catch (error) {
                console.error('Error fetching klubbNavn:', error);
                setKlubbNavn('Kunne ikke hente klubbnavn');
            }
        };

        fetchKlubbNavn();
    }, [valgtKlubb]);


    return (
        <div className="navnPlate">
            <div className="profile-picture">
                <div className="default-avatar">
                    {firstName?.charAt(0)}{lastName?.charAt(0)}
                </div>
            </div>            
            <div className="user-info">
                <div className="name">
                    <h2>{firstName} {lastName}</h2>
                </div>
                <div className="club">
                    <Link href={`/klubber/klubberInformasjon?id=${valgtKlubb}`}>
                        Klubb: {klubbNavn || 'Ingen klubb valgt'}
                    </Link>
                </div>
                <div className="user-type">
                    <p>Type: {brukerType}</p>
                </div>
            </div>            
        </div>
    );
};

export default NavnPlate;