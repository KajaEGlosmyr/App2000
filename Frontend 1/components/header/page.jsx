'use client';

import React, { useContext, useState } from 'react';
import Link from 'next/link';
import './header.css';
import { BrukerContext } from '@/app/context/BrukerProvider';
import { Varselliste } from './../../varsel/varsel.jsx';
/*
AM Header komponenten som håndterer navigasjon og brukerinnlogging.
*/
const Header = () => {
 // Brukercontext til å hente brukerdata for om brukeren er logget inn eller ikke
  const context = useContext(BrukerContext);
  // V2 AM Boolean state til meny
  const [isOpen, setIsOpen] = useState(false);

  const toggleMenu = () => {
    setIsOpen(!isOpen);
  };

  // Hondtere loggut
  const handleLoggut = () => {
    context.setBruker(null);
  };

  //  AM Hondtere klikk utenfor menyen
  return (
    <div>
      
      <header className="header">
        <div className="logo">
          {context.bruker?._id != null && <Varselliste/>}
          <Link href="/">
          <img src="/images/logo1.png" alt="Logo" />
          </Link>
        </div>
        {/*Navigasjonsmeny med Link import, sender til hvor href sender den*/}
        <nav className={`nav ${isOpen ? 'open' : ''}`}>
          {context.bruker?._id == null && <Link href="/profil/LagProfil">Lag Profil</Link>}
          {context.bruker?._id != null && <Link href="/profil/SeProfil">Min Profil</Link>}
          {context.bruker?._id == null && <Link href="/profil/Login">Logg inn</Link>}
          {context.bruker?._id != null && <Link href="/" onClick={() => {context.setBruker({})}}>Logg ut</Link>}
         
          <Link href="/kart">Baner</Link>
          <Link href="/klubber/klubberUtenKlubb">Klubber</Link>
          <Link href="/turnering/turneringer">Turneringer</Link>
          
        </nav>
        <div className="hamburgerMenu" onClick={toggleMenu}>
          <div className="bar"></div>
          <div className="bar"></div>
          <div className="bar"></div>
        </div>
      </header>
      <div className="subheader">
        
      </div>
    </div>
  );
};

export default Header;