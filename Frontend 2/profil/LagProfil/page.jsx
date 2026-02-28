'use client';

// KG
import { useState, useEffect } from "react";
import axios from "axios";
import "../../styles/mainPage.css";
import "./LagProfil.css";
import "../../components/header/header.css"; 
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import KlubbSelector from "@/app/components/listKlubber/page";


const LagProfil = () => {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const router = useRouter();
  const [selectedKlubb, setSelectedKlubb] = useState("");

  const BASE_URL = process.env.NEXT_PUBLIC_DATABASE_URL;

  /* Brukes til å opprette en bruker med å hete ut fra tekstboksene
   og lagre dem i databasen Hashing skjer i tjener delen */
  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      const response = await axios.post(
        `${BASE_URL}/users/registrer`,
        {
          username,
          password,
          firstName,
          lastName,
          // AM selected klubb gir verdien valgt i KlubbSelector
          // og sendes til backend i body!
          valgtKlubb: selectedKlubb,
          brukerType: 'Bruker'
        },
        {
          headers: {
            'Content-Type': 'application/json',
          },
        }
      );
      
      if (response.status === 201) {
        router.push('/profil/Login');
      }
    } catch (error) {
      console.error('Error creating profile:', error);
    }
  };

  const handleKlubbSelected = (klubbId) => {
    setSelectedKlubb(klubbId);
  };

  return (
    <div className="content-container">
      <form className="profile-form" onSubmit={handleSubmit}>
        <div className="form-group">
          <label htmlFor="username">Brukernavn</label>
          <input
            type="text"
            id="username"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            required
          />
        </div>
        <div className="form-group">
          <label htmlFor="password">Passord</label>
          <input
            type="password"
            id="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
        </div>
        <div className="form-group">
          <label htmlFor="firstName">Fornavn</label>
          <input
            type="text"
            id="firstName"
            value={firstName}
            onChange={(e) => setFirstName(e.target.value)}
            required
          />
        </div>
        <div className="form-group">
          <label htmlFor="lastName">Etternavn</label>
          <input
            type="text"
            id="lastName"
            value={lastName}
            onChange={(e) => setLastName(e.target.value)}
            required
          />
        </div>
        {/* AM KLubbslesctor implementert henter alle reigstrerte
            klubber i database, og gir brukeren valg til å velge klubb 
            eller ikke, ikke gir en tom String!  */}
        <KlubbSelector onKlubbSelected={handleKlubbSelected} />
        
        <button type="submit" className="clean-button">
          Lage profil
        </button>
      </form>
    </div>
  );
};

export default LagProfil;