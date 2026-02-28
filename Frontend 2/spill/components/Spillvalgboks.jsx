/**
 * SI Før man starter spill kan man enten koble seg med andre spillere eller starte nytt spill
 */

import s from './../spill.module.css'
import { useState, useEffect } from "react";
import axios from 'axios';

const Spillvalgboks = ({ setSpillPågår, setSpillNr, spillNr, bane, setVisSpillboks, setBrukerIDer, brukerIDer }) => {

    const BASE_URL = process.env.NEXT_PUBLIC_DATABASE_URL;

    

    const [søkeverdi, setSøkeverdi] = useState('');
    const [melding, setMelding] = useState('');
    

    /**
     * Setter søkeverdi lik spillnummer sendt med URL, f.eks. ved turneringer.
     */
    useEffect(() => {
        if (spillNr != null){
            setSøkeverdi(spillNr);
        }
    }, [bane]);

    /**
     * sjekker spillnrgyldighet for å få opp de som er med i turnering. gjøres når søkeverdi er klar
     */
    useEffect(() => {
        if (spillNr != null){
            sjekkSpillNrGyldighet();
        }
    }, [søkeverdi]);
    
    /**
     * ved trykk på start knapp 
     */
    const startSpill = () => {
        setSpillPågår(true);
        setVisSpillboks(true);
        if (melding == "fant spillere"){
            setSpillNr(søkeverdi);
        }
    }

    /**
     * sjekker om spillet finnes og om det pågår.
     * legger spill som innfrir betingelser i tabell
     */
    const sjekkSpillNrGyldighet = async() => {
        let id = [];
        let fantSpill = false;
        try {
            const response = await axios.get(`${BASE_URL}/spill/search?query=${søkeverdi}`);
            const sjekk = response.data;
            //hvis spillet pågår
            if(sjekk.length > 0){
                sjekk.forEach(o => {
                    if(o.spillPågår === true && bane._id === o.baneid){ //hvis en eller flere spillere er aktive i spillet
                        fantSpill = true;
                        id.push(o.brukernavn)
                    }
                });
                setBrukerIDer(id);
            }
            if (fantSpill)
                setMelding("fant spillere");
            else
                setMelding("fant ikke spillere");
        } catch (error) {
        console.error('Feil i sjekkspillnrgyldighet(når man søker)')
        }
    }
    
    //test turneringsroute: http://localhost:3000/spill?_id=67b2f92c818c29802acc242d&spillNr=2
    return (
        <>
            <div className={s.boks}>
                <h1 className={s.overskrift}>{bane.navn}</h1>
                {spillNr == null && 
                    <div>
                        <label style={{ textAlign: 'center', display: 'block' }}>
                            Koble sammen spill
                        </label>
                        <div className={s.finnSpillWrapper}>
                            <input
                                className={s.søkefelt}
                                type="text"
                                placeholder="skriv spill#"
                                onChange={(e) => setSøkeverdi(e.target.value) }>
                            </input>
                            <button
                                className={s.tilkoblingsknapp}
                                onClick={sjekkSpillNrGyldighet}>
                                <img src='/knappeikon/koble.png' alt='koble sammen' style={{height:'25px'}}></img>
                            </button>
                        </div>
                    </div>}
                <button 
                    className={s.startSpillknapp}
                    onClick={startSpill}>
                    Start spill
                </button>
                {melding === "fant ikke spillere" && <p className={s.medspillermelding}>{melding}</p>}
                {melding === "fant spillere" && (
                    <div className={s.medspillerliste}>
                        <ul>
                            {brukerIDer.map((id, index) => (
                                <li key={index}>{id}</li> // Vis brukerIDene i en liste
                            ))}
                        </ul>
                    </div>)
                }
            </div>
        </>
    )
};

export default Spillvalgboks;