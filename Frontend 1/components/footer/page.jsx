/* KK */
'use client';

import React, { useContext } from 'react';
import Link from 'next/link';
import './footer.css';
import { BrukerContext } from '@/app/context/BrukerProvider';

const Footer = () => {

  const context = useContext(BrukerContext);

  return (
    <footer className="footer">
      <div className="footer-links">
        <div className="footer-column">
          {context.bruker?._id == null && <Link href="/profil/Login">Logg inn</Link>}
          {context.bruker?._id != null && <Link href="/profil/SeProfil">Min Profil</Link>}
          {context.bruker?._id == null && <Link href="/profil/LagProfil">Lag Profil</Link>}
          {context.bruker?._id != null && <Link href="/profil/RedigerProfil">Rediger Profil</Link>}
        </div>
        <div className="footer-column">
          <Link href="/kart">Baner</Link>
          <Link href="/klubber/klubberUtenKlubb">Klubber</Link>
        </div>
        <div className="footer-column">
          <Link href="/turnering/turneringer">Arrangement</Link>
          <Link href="/omOss">Om oss</Link>
        </div>
        <div className="footer-column">
          <Link href="/regler">Regler</Link>
          <Link href="/">Hjem</Link>
        </div>
      </div>
      <div className="footer-divider-container">
        <div className="footer-divider"></div>
      </div>  
      <div className="footer-trademark">© 2025 Diskgolfforbundet. All rights reserved.</div>
    </footer>
  );
};

export default Footer;