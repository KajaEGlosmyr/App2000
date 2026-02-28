/**
 * SI viser spill og inneholder spillogikk
 */

import s from './../spill.module.css'
import axios from 'axios';
import { useState, useEffect, useRef, useContext } from 'react';
import Spillresultatboks from './Spillresultatboks';
import { BrukerContext } from '@/app/context/BrukerProvider';

const Spillboks = ({spillPågår, setSpillPågår, hullNr, setHullNr, bane, spillNr, setSpillNr, brukerIDer}) => {

    const BASE_URL = process.env.NEXT_PUBLIC_DATABASE_URL;
    
    

    let spillPostet = false; //ikke usestate til slik sjekk, den endret seg ikke raskt nok.
    //KOMPONENTEN LAGRER IKKE POSISJONEN TIL KASTA, BARE ANTALL KAST, LEGGE TIL HVIS TID? ELLER VIKTIG FOR OUT-OF-BOUNDS?
    const [antKast, setAntKast] = useState(0);
    const [maxHullNådd, setMaxHullNådd] = useState(false);
    const [avstand, setAvstand] = useState(0);
    const [par, setPar] = useState(null);
    const [antHull, setAntHull] = useState(0);
    const [spillId, setSpillId] = useState(null);
    const [nesteMelding, setNesteMelding] = useState('neste');
    const context = useContext(BrukerContext); //innlogget bruker
    const [spill, setSpill] = useState({
        baneid: bane._id,
        banenavn: bane.navn,
        brukerid: context.bruker._id,
        brukernavn: context.bruker.username,
        spillNr: spillNr, //null om ikke bruker har joinet spill, et nummer hvis bruker har joinet
        dato: new Date(),
        spillPågår: spillPågår,
        hull: [],
    });

    useEffect(() => {
        hentNyttSpillnummer();
        setAntHull(bane?.hull?.length);
    },[]);

    useEffect(() => {
        postSpill();
        spillPostet = true;
    },[spillNr]); //Når spillet starter

    //for hull nr1, de andre taes hånd om i økHullNr()
    useEffect(() => {
        beregnAvstand();
        hentHullPar();
    },);
    
    const økHullNr = () => {
        const hjelpeTab = spill;
        hjelpeTab.hull.push({hull: hullNr, par: -bane.hull[hullNr-1].par + antKast})
        setSpill(hjelpeTab);
        setHullNr(hullNr + 1);
        setAntKast(0);
        sjekkMaxHull();
        beregnAvstand();
        hentHullPar();
        if (hullNr == bane.hull.length-1){
            setNesteMelding("fullfør");
        }
        if (hullNr == bane.hull.length){
            spill.spillPågår = false; //bruker denne fordi det var en del forsinkelse med setspillpågår.
            setSpillPågår(false);
        }
        updateSpill(); //update for hvert nye hull fordi senere versjoner kanskje vil kunne komme tilbake til uferdige spill
        //tilbakestill states ved spillslutt? -> if spillpågår=false
    }

    const sjekkMaxHull = () => {
        if (hullNr == bane.hull.length){
            setMaxHullNådd(true);
        }
    }

    //omtrentlig utregning av banelengde, utregningshjelp fra chat
    const beregnAvstand = () => {
        if (hullNr <= bane?.hull?.length){
            const lat1 = bane.hull[hullNr-1].startLat;
            const lon1 = bane.hull[hullNr-1].startLon;
            const lat2 = bane.hull[hullNr-1].hullLat;
            const lon2 = bane.hull[hullNr-1].hullLon;

            const deltaLat = (lat2 - lat1) * 111000; // konvertering til meter
            const deltaLon = (lon2 - lon1) * 111000 * Math.cos(lat1 * Math.PI / 180); // justering med hensyn på hvilken breddegrad man er på

            //pytagoras
            const avst = Math.sqrt(Math.pow(deltaLat, 2) + Math.pow(deltaLon, 2));
            setAvstand(Math.round(avst));
        }
    }

    const hentHullPar = () => {
        if (hullNr <= bane?.hull?.length)
            setPar(bane.hull[hullNr-1].par);
    }

    const postSpill = async() => {
        if (spillPostet == false && spill.spillNr != null){ //måtte ha mange sjekker for at denne ikke skulle kjøre to ganger
            try{
                const response = await axios.post(`${BASE_URL}/spill`, spill);
                setSpillId(response.data._id);
                console.log("spill lagret:", response.data);
            } catch (e) {
                console.error('feil ved lagring av spill:', e);
            }
        }
        spillPostet = true;
    }
    
    const økAntKast = () => {
        setAntKast(antKast + 1);
    }

    const reduserAntKast = () => {
        if(antKast > 0)
            setAntKast(antKast - 1);
    }

    const updateSpill = async() => {
        try{
            const response = await axios.put(`${BASE_URL}/spill/${spillId}`, spill)
            console.log("spill oppdatert: ", response.data);
        } catch (e) {
            console.error('feil ved oppdatering av spill:', e);
        }
    }

    const hentNyttSpillnummer = async() => {
        if (spill.spillNr == null){ //hvis null betyr det at bruker ikke har koblet seg på spill, da gis nytt spillnummer
            let nyttSpillnummer = 0;
            try{
                const response = await axios.get(`${BASE_URL}/spill/siste`)
                nyttSpillnummer = response.data[0].spillNr + 1;
                console.log("spillnummer hentet:" + nyttSpillnummer);
            } catch (e) {
                console.error('feil ved lagring av spill:', e);
            }
            spill.spillNr = nyttSpillnummer;
            setSpillNr(nyttSpillnummer);
        }
        setAntHull(bane?.hull?.length);
    }

    return (
        <>
            {spillPågår && 
            <div className={s.spillboks}>
                <h1 className={s.overskrift}>#{spillNr} | {bane.navn}</h1>
                <div className={s.infoboksbeholder}>
                    <h2 className={s.infoboks}>{antHull} hull</h2>
                    <h2 className={s.infoboks}>par {par}</h2>
                    <h2 className={s.infoboks}>{avstand} m</h2>
                </div>
                {!maxHullNådd && (
                    <div className={s.infoboksbeholder}>
                        <div className={s.kastboks}>
                            <div>
                                <h2 className={s.telleroverskrift}>kast</h2>
                                <p className={s.spillteller}>{antKast}</p>
                            </div>
                            <button className={s.reduserAntKast}
                                    onClick={reduserAntKast}>-</button>
                            <button className={s.økAntKast}
                                    onClick={økAntKast}>+</button>
                        </div>
                        <div className={s.hullboks}>
                            <div>
                                <h2 className={s.telleroverskrift}>hull</h2>
                                <p className={s.spillteller}>{hullNr}</p>
                            </div>
                            <button className={s.nesteHull}
                                    onClick={økHullNr}>{nesteMelding}</button>
                        </div>
                        
                    </div>
                )}
            </div>}
            {!spillPågår && <Spillresultatboks  spill = {spill}
                                                bane = {bane}
                                                brukerIDer = {brukerIDer}/>}
        </>
    )
};

export default Spillboks;