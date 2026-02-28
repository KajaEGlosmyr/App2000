/* KK */

'use client';

import React, { useEffect, useState } from 'react';
import './regler.css';
import Footer from '../components/footer/page';

const reglerpage = () => {

return (
  <div className='regler-page'>
    <main className='regler-main-content'>           
    <div className="regler-box">
      <h1>Regler for diskgolf</h1>

      <h2>Hva er diskgolf?</h2>
      <p>
        Diskgolf er en morsom og inkluderende sport som passer for alle aldre &ndash; enten du er barn, voksen eller besteforelder. 
        Spillet ligner på vanlig golf, men i stedet for ball og kølle bruker du spesialdesignede frisbeer (kalt disker), 
        og målet er å kaste disken i en metallkurv.
      </p>

      <h2>Hvordan spilles det?</h2>
      <ul>
        <li><strong>Startpunkt:</strong> Hver bane har et utkastfelt der spillerne kaster sin første disk.</li>
        <li><strong>Mål:</strong> Kom deg frem til kurven og kast disken oppi med så få kast som mulig.</li>
        <li><strong>Baner:</strong> En vanlig runde består av 9 eller 18 hull, og du får ett poeng per kast. Lavest poengsum vinner!</li>
      </ul>

      <h2>Grunnregler</h2>
      <ul>
        <li>Kast én disk av gangen, og kast neste fra der disken landet.</li>
        <li>Du må alltid stå bak forrige kast når du kaster igjen.</li>
        <li>Hver kurv har et "par" &ndash; antall kast man bør bruke. Færre kast? Flott!</li>
        <li>Noter antall kast per hull, så får du total poengsum til slutt!</li>
      </ul>

      <h2>Sikkerhet og respekt</h2>
      <ul>
        <li><strong>Se deg rundt</strong> før du kaster, og <strong>vent til andre er ute av veien</strong>.</li>
        <li>Vis hensyn til naturen og andre på banen.</li>
        <li>Oppfør deg hyggelig &ndash; det skal være trivelig for alle.</li>
      </ul>

      <h2>Hvor mange kan spille?</h2>
      <p>
        Du kan spille alene, én mot én, eller i større grupper. I grupper spiller man ofte i tur &ndash; den som er lengst unna kurven kaster først.
      </p>

      <h2>Utstyr</h2>
      <p>
        Du trenger bare én disk for å komme i gang, men mange bruker flere typer:
      </p>
      <ul>
        <li><strong>Driver</strong> &ndash; for lange kast fra start.</li>
        <li><strong>Midrange</strong> &ndash; for mellomlange kast.</li>
        <li><strong>Putter</strong> &ndash; for korte, presise kast mot kurven.</li>
      </ul>

      <h2>Tips for nybegynnere</h2>
      <ul>
        <li>Ikke stress &ndash; det viktigste er å ha det gøy.</li>
        <li>Prøv å kaste rolig og kontrollert i starten, heller enn langt.</li>
        <li>Øvelse gjør mester &ndash; du vil merke fremgang raskt!</li>
      </ul>

      <p className='regler-bottom-paragraph'>
      &#129505; Velkommen til diskgolfens verden! Ta med en venn, nyt naturen, og prøv deg frem. Diskgolf er sosialt, aktivt og gratis å spille de fleste steder.
      </p>
    </div>          
    </main>
    <Footer />
  </div>
);
};
export default reglerpage;