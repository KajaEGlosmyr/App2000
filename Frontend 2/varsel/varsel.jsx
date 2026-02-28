/**
 * SI
 * denne inneholder en metode (nyVarsel) og to emelement for eksportering hentes slik:
 * import { nyVarsel, Varselliste, Varselknapp } from *filsti*.../varsel.jsx
 */

import './varsel.css';
import { useEffect, useState, useContext } from "react";
import axios from "axios";
import { BrukerContext } from '@/app/context/BrukerProvider';
import BlogListe from "../components/blogListe/page";
import Link from "next/link";

const BASE_URL = process.env.NEXT_PUBLIC_DATABASE_URL;



/**
 * sI metode for å opprette nytt varsel, poster nytt varsel med parametre
 * @param {*} varsler_id 
 * @param {*} overskrift 
 * @param {*} route 
 * @param {*} tekst 
 */
export const nyVarsel = async({varsler_id, overskrift, route, tekst}) => {

    const varsel = {
        varsler_id: varsler_id,
        overskrift: overskrift,
        route: route,
        tekst: tekst,
        dato: new Date()
    }

    try {
        const response = await axios.post(`${BASE_URL}/varsel/`, varsel);
        console.log("varsel sendt: " + response.data);
    } catch (error) {
        console.error('Feil i postVarsel)');
    }
};

//========================================================================================================
//========================================================================================================
/**
 * SI returnerer varselknapp og liste som skal vises i header
 * BUG Å FIKSE: viser at det er ny varsel om det ikke er noen varsel. kan klikkes vekk, men dukker opp når man logger inn
 * @returns 
 */
export const Varselliste = () => {

    const [varsler, setVarsler] = useState(null);
    const [visListe, setVisListe] = useState(false);
    const context = useContext(BrukerContext); //innlogget bruker
    const [nyeVarsler, setNyeVarsler] =  useState(true); //dafault at det er nye varsler


    /**
     * For å få opp eventuelt nye varsler ved mount,
     * deretter sjekker den om det har kommet nye varsler hvert minutt
     * intervallgreia tipset chat om
     */
    useEffect(() => {
        hentVarsler();
        const intervalId = setInterval(() => {
            hentVarsler();
        }, 60000);
        return () => {clearInterval(intervalId);};
    },[])

    /**
     * Denne tar hånd om å sette ny forrigeVarsel hos bruker når man åpner varselliste
     */
    useEffect(() => {
        hentVarsler();
    },[visListe])

    /**
     * henter varsler med bruker sine valgte varsler
     * setter nyVarsler til false hvis det ikke er nye,
     * hvis ikke setter forrigeVarselid til nyeste varsel.
     */
    const hentVarsler = async () => {
        const ids = context?.bruker?.varslinger;

        if (Array.isArray(ids) && ids.length > 0) {
            try {
                // Sender en kommaseparert liste av ID-er, hjelp fra chat. returnerer varsler hvor varslerid er lik en av id'ene i listen
                const response = await axios.get(`${BASE_URL}/varsel/sok?_id=${ids.join(',')}`); 
                let hjelp = response.data;
                setVarsler(hjelp);
                if(hjelp[0]?._id === context?.bruker?.forrigeVarselid){
                    setNyeVarsler(false);
                }
                else if(hjelp[0]?._id !== context?.bruker?.forrigeVarselid){
                    setNyeVarsler(true);
                }
                if(visListe){ //setter nytt forrigeVarsel
                    context.bruker.forrigeVarselid = hjelp[0]?._id;
                    try{
                        const response = await axios.put(`${BASE_URL}/users/varsel/${context.bruker._id}`, 
                                                    {forrigeVarselid: hjelp[0]._id})
                        console.log(response.data);
                    } catch (error) {
                        console.error("Feil under put forrigeVarsel:", error);
                    }
                }
            } catch (error) {
                console.error("Feil under henting av data:", error);
            }
        }
    }

    /**
     * når man trykker på varselknappen i header skal varsellisten vises og ikke annenhver gang
     */
    const endreVisListe = () => {
        if(visListe == false){
            setVisListe(true);
            setNyeVarsler(false);
        }
        else if(visListe == true){
            setVisListe(false);
            setNyeVarsler(false);
        }
    }

    return(
        <>
            <button style={{background: 'none', border: 'none'}}
                    onClick={endreVisListe}>
                <img    style={{ width: '20px', height: 'auto', marginRight: '15px'}} 
                        src={nyeVarsler ? '/knappeikon/ny_varsel.png' : '/knappeikon/grå_varsel.png'}
                        alt='bjelle'></img>
            </button>
            {visListe && varsler && 
                <div className="varselbeholder">
                    <BlogListe>
                        {varsler.map((e, i) => {
                            const date = new Date(e.dato);
                            return (
                                <div className="varsel" 
                                    key={i}>
                                    <Link href={e.route}><b>{e.overskrift}</b></Link>
                                    <p style={{marginLeft: '5px'}}>{e.tekst}</p>
                                    <p style={{fontSize: '12px', marginTop: '5px'}}>
                                        <i>{date.toLocaleDateString('no-NO', { month: 'long', day: 'numeric' })}</i>
                                    </p>
                                </div>
                            );
                        })}
                    </BlogListe>
                </div>
            }
        </>
    )
}


//========================================================================================================
//========================================================================================================

/**
 * SI Varselknapp som tar imot en id fra enten klubb eller bane
 * Lyser gult om varsel er på på siden du er på
 * @param {*} param0 
 * @returns 
 */
export const Varselknapp = ({varsler_id}) => {
    const[erPå, setErPå] = useState(false);
    const context = useContext(BrukerContext); //innlogget bruker

    /**
     * sjekker om bruker har varsler_id i sin varslerliste og utformer knapp deretter
     */
    useEffect(() => {
        context.bruker?.varslinger?.forEach(e => {
            if(e === varsler_id){
                setErPå(true)
            }
        });
    },[varsler_id])
    
    /**
     * Oppdaterer brukerens varselliste med put,
     * enten med å legge til eller fjerne
     */
    const håndterTrykk = () => {
        if(erPå){
            setErPå(false);
            let hjelp = {...context?.bruker};
            hjelp.varslinger = hjelp.varslinger.filter(item => item !== varsler_id); //tips fra chat
            putVarslinger(hjelp.varslinger);
            context.setBruker(hjelp);
        }
        else if(!erPå){
            setErPå(true);
            let hjelp = {...context?.bruker};
            if (!hjelp.varslinger.includes(varsler_id)) {
                hjelp.varslinger.push(varsler_id);
            }
            putVarslinger(hjelp.varslinger);
            context.setBruker(hjelp);
        }
    }

    /**
     * put med varsellisten som kalles i håndterTrykk
     * @param {*} liste ny varselliste
     */
    const putVarslinger = async(liste) => {
        try{
            const response = await axios.put(`${BASE_URL}/users/varsel/${context.bruker._id}`, 
                                        {varslinger: liste})
            console.log(response.data);
        } catch (error) {
            console.error("Feil under put forrigeVarsel:", error);
        }
    }

    return(
        <button style={{background: 'none', border: 'none'}}
                onClick={() => håndterTrykk()}>
            <img style={{ width: '20px', height: 'auto', marginRight: '15px'}} 
                src={erPå ? '/knappeikon/gul_varsel.png' : '/knappeikon/grå_varsel.png'}
                alt='bjelle'></img>
        </button>
    )
}