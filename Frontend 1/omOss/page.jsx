/* KK */

'use client';

import React, { useEffect, useState } from 'react';
import "../styles/mainPage.css";
import './omOss.css';
import Footer from '../components/footer/page';

const omOssPage = () => {

return (
  <div className='om-oss-page'>
    <main className='om-oss-content'>           
    <div className="om-oss-box">
      <h1>Om oss</h1>
      <p>Velkommen til Diskgolfforbundet &ndash; den digitale og sosiale møteplassen for alle som elsker diskgolf, eller er nysgjerrige på å prøve!</p>
      <h2>Hvem vi er</h2>
      <p>Diskgolfforbundet er en ideell organisasjon med base i vakre Bø i Telemark &ndash; midt i hjertet av Norges friluftseventyr. Herfra jobber vi for å gjøre diskgolf tilgjengelig, morsomt og inkluderende for alle, uansett alder, erfaring eller ambisjoner.</p>
      <p>Vi er en gjeng entusiaster med lidenskap for sporten, naturen og fellesskapet. Vårt mål er å fremme diskgolf i hele landet, gjennom både fysiske aktiviteter og digitale løsninger.</p>
      <h2>Hva er DiskG?</h2>
      <p>DiskG er vår egen webapplikasjon &ndash; et moderne verktøy for å registrere, følge og dele dine diskgolfopplevelser.</p>
      <p className='om-oss-listeoverskrift'>Her kan du:</p>
      <ul>        
        <li>🌍 Finne og utforske baner i nærheten</li>
        <li>🧑‍🤝‍🧑 Koble deg med venner og spille sammen</li>
        <li>📊 Holde oversikt over egne resultater og statistikk</li>
        <li>🏆 Delta i uformelle turneringer</li>
      </ul>
      <p>Vi utvikler DiskG kontinuerlig for å gjøre det lettere og morsommere å spille, lære og forbedre seg &ndash; enten du er nybegynner eller erfaren spiller.</p>
    </div>          
    </main>
    <Footer />
  </div>
);
};
export default omOssPage;