/**
 * SI
 * side for å legge til eller endre bane. Ved endring vises alt av input med banens verdier, ved ny bane er ingen verdier valgt.
 */

"use client";

import s from "./../baner.module.css"
import axios from "axios";
import { useState, useEffect, useRef, useContext } from 'react';
import { BrukerContext } from '@/app/context/BrukerProvider';
import Link from 'next/link';
import { nyVarsel } from './../../varsel/varsel.jsx';

import { Suspense } from 'react';
import URLParams from "../components/URLParams.jsx";

//test bane usn: 
export default function BanerPage(){
    
    
    // får tilgang til variabler fra .env filen
    const BASE_URL = process.env.NEXT_PUBLIC_DATABASE_URL;

    const [id, setId] = useState(null); //baneid fra url legges her, brukes siden til å hente bane fra api
    const [bane, setBane] = useState(''); //baneobjektet som skal vises frem
    const context = useContext(BrukerContext); //innlogget bruker
    const [fylker, setFylker] = useState(null); //tar vare på alle fylker hentet fra kartverkets api https://api.kartverket.no/kommuneinfo/v1/#/
    const [kommuner, setKommuner] = useState(null); //tar vare på alle kommuner hentet fra kartverkets api
    const [nyBane, setNyBane] = useState(true); //holde kontroll på om det opprettes ny bane
    const [bekreftSlett, setBekreftSlett] = useState(false);
    const [brukermelding, setBrukermelding] = useState('');

    /**
     * samme som i spill henter bane fra api
     */
    useEffect(() => {
        hentBaneFraAPI();
    }, [id]);

    /**
     * hente fylker ved mount
     */
    useEffect(() => {
        hentFylker();
    }, []);

    /**
     * hente kommune ved mount(denne kjører ca ved mount pga hentFylker() i mount) hvis bane finnes
     * set anthull og besøk hvis ny bane.
     */
    useEffect(() => {
        if(id)
            hentKommuner();
        if(!id){
            let hjelp = {...bane};
            hjelp.antHull = 0;
            hjelp.besøk = 0;
            setBane(hjelp);
        }
    }, [fylker]);

    /**
     * henter kommuner når bane endres, det vil si når fylker er funnet
     */
    useEffect(() => {
        hentKommuner();
    }, [bane]);
    
    /**
    * Samme som i spill. Get på bane-API med id i URL
    */
    const hentBaneFraAPI = () => {
        if(id){
            const fetchBane = async () => {
                try {
                    const response = await axios.get(`${BASE_URL}/baner/baneid/${id}`);
                    setBane(response.data);
                } catch (error) {
                    console.error('Feil i fetchBane)');
                }
            }
            fetchBane();
        }
    }

    /**
     * Oppdaterer bane når hvis bane fantes fra før
     * @param {*} oppdatert baneobjekt 
     */
    const updateBane = async(ny) =>{
        if(id){
            try{
                const response = await axios.put(`${BASE_URL}/baner/${id}`, ny); //sorter ut kun det som skal oppdateres?
                setBane(response.data);
                setBrukermelding("Info er oppdatert");
                nyVarsel({  varsler_id: id, 
                            overskrift: bane?.navn, 
                            route:`/baner?_id=${id}`, 
                            tekst:`Baneinformasjonen er oppdatert`});
            } catch (e) {
                console.error('feil ved oppdatering av bane:', e);
            }
        }
    }

    /**
     * delete bane
     */
    const slettBane = async() => {
        if(id){ //siste sjekk for sikkerhetsskyld
            try{
                const response = await axios.delete(`${BASE_URL}/baner/${id}`); //sorter ut kun det som skal oppdateres?
                //setBane(response.data);
            } catch (e) {
                console.error('feil ved sletting av bane:', e);
            }
        }
    }

    /**
     * Oppretter ny bane når ikke id fulgte med i url
     * @param {*} nytt baneobjekt 
     */
    const createBane = async(ny) => {
        console.log(ny);
        ny.klubbid = context?.bruker?.klubbid; //siden kun medlem av klubb kan endre klubbs baner, kan klubbid være lik brukerens id
        try{
            const response = await axios.post(`${BASE_URL}/baner/`, ny)
            setBane(response.data);
        } catch(e) {
            console.error('feil ved opprettelse av bane:', e);
        }
    }

    /**
     * henter fylker fra kartverket
     */
    const hentFylker = async() => {
        try{
            const res = await axios.get(`https://api.kartverket.no/kommuneinfo/v1/fylker`);
            setFylker(res.data);

        } catch (e) {
            console.error('feil ved henting av fylker: ', e);
        }
    }

    /**
     * henter kommuner fra kartverket
     */
    const hentKommuner = async() => {
        let nr = null;
        fylker?.forEach(e => {
            if(e.fylkesnavn === bane?.fylke)
                nr = e.fylkesnummer;
        });
        if(nr){
            try{
                const res = await axios.get(`https://api.kartverket.no/kommuneinfo/v1/fylker/${nr}`);
                setKommuner(res.data.kommuner);
                console.log(res.data);
            } catch (e) {
                console.error('feil ved henting av fylker: ', e);
            }
        }
    }
    
    /**
     * Setter nytt navn
     * @param {*} e nytt navn
     */
    const håndterNavn = (e) => {
        const hjelp = {...bane};
        hjelp.navn = e;
        setBane(hjelp);
        setBrukermelding('');
    }

    const håndterOm = (e) => {
        const hjelp = {...bane};
        hjelp.baneAnnonsering = e;
        setBane(hjelp);
        setBrukermelding('');
    }

    const håndterVanskelighetsgrad = (e) => {
        const hjelp = {...bane};
        hjelp.vanskelighetsgrad = e;
        setBane(hjelp);
        setBrukermelding('');
    }

    const håndterStatus = (e) => {
        const hjelp = {...bane};
        hjelp.status = e;
        setBane(hjelp);
        setBrukermelding('');
    }

    const håndterFylkesvalg = (e) => {
        const hjelp = {...bane};
        hjelp.fylke = e;
        setBane(hjelp);
        setBrukermelding('');
        
    }

    const håndterKommunevalg = (e) => {
        const hjelp = {...bane};
        hjelp.kommune = e;
        setBane(hjelp);
        setBrukermelding('');
    }

    return (
        <>
            <Suspense fallback={<div>Laster parametere...</div>}> {/* suspense forteller at dette må være lastet før den fortsetter */}
                <URLParams setId={setId} setNyBane={setNyBane}/>
            </Suspense>
            <div className={s.fremviser} style={{marginTop: "20px"}}>
                <div className={s.beholder}>
                    <h2 className={s.overskrift}>Endre baneinfo</h2>
                    <div>
                        <h3 style={{marginTop: "10px"}}>Navn</h3>
                        <input  style = {{width: "100%"}}
                                onChange={(e) => håndterNavn(e.target.value)}
                                value={bane?.navn || ''}>    
                        </input>
                        <h3 style={{marginTop: "10px"}}>Om</h3>
                        <textarea   style = {{width: "100%", height: "100px"}}
                                    onChange={(e) => håndterOm(e.target.value)}
                                    value={bane?.baneAnnonsering || ''}>
                        </textarea>
                        <h3 style={{marginTop: "10px"}}>Vanskelighetsgrad</h3>
                        <form>
                        <label>
                            <input  type='radio' 
                                    name='vankelighetsgrad' 
                                value='enkel'
                                onChange={(e) => håndterVanskelighetsgrad(e.target.value)} 
                                checked={bane?.vanskelighetsgrad === 'enkel'}/>Enkel
                    </label>
                    <label>
                        <input  type='radio' 
                                name='vankelighetsgrad' 
                                value='middels' 
                                onChange={(e) => håndterVanskelighetsgrad(e.target.value)} 
                                checked={bane?.vanskelighetsgrad === 'middels'}/>Middels
                    </label>
                    <label>
                        <input  type='radio' 
                                name='vankelighetsgrad' 
                                value='utfordrende' 
                                onChange={(e) => håndterVanskelighetsgrad(e.target.value)} 
                                checked={bane?.vanskelighetsgrad === 'utfordrende'}/>Utfordrende
                    </label>
                </form>
                <h3 style={{marginTop: "10px"}}>Status</h3>
                <form>
                    <label>
                        <input  type='radio' 
                                name='status' 
                                value='åpen'
                                onChange={(e) => håndterStatus(e.target.value)}
                                checked={bane?.status === 'åpen'}/>Åpen
                    </label>
                    <label>
                        <input  type='radio' 
                                name='status' 
                                value='stengt' 
                                onChange={(e) => håndterStatus(e.target.value)}
                                checked={bane?.status === 'stengt'}/>Stengt
                    </label>
                </form>
                <h3 style={{marginTop: "10px"}}>Fylke</h3>
                <select style = {{width: "100%"}}
                        value={bane?.fylke} 
                        onChange={(e) => håndterFylkesvalg(e.target.value)}>
                    {fylker?.map((e, i) => {
                        return(
                            <option value={e.fylkesnavn} key={i}>{e.fylkesnavn}</option>
                        )
                    })}
                </select>
                <h3 style={{marginTop: "10px"}}>Kommune</h3>
                
                <select style = {{width: "100%"}}
                        value={bane?.kommune} 
                        onChange={(e) => håndterKommunevalg(e.target.value)} 
                        disabled={!kommuner}>
                    {kommuner?.map((e, i) => {
                        return(
                            <option key={i}>{e.kommunenavn}</option>
                        )
                    })}
                </select>
                <div>
                    <button disabled={!(bane.navn && bane.baneAnnonsering && bane.vanskelighetsgrad && bane.status && bane.fylke && bane.kommune)} 
                            onClick={() => nyBane ? createBane(bane) : updateBane(bane)}
                            className={s.spillknapp}
                            style={{position: "relative", marginTop: "20px"}}>Lagre
                    </button>
                    <label>{brukermelding}</label>
                    {bane._id &&
                        <div>
                        <button className={s.spillknapp}
                                style={{position: "relative", marginTop: "20px", backgroundColor: "rgb(119, 198, 255)"}}>
                            <Link href={{pathname: '/baner/',
                                        query: {_id : bane?._id}}}>
                                Tilbake
                            </Link>
                        </button>
                        <button className={s.spillknapp}
                                style={{position: "relative", marginTop: "20px", backgroundColor: "rgb(229, 229, 229)"}}
                                onClick={() => setBekreftSlett(true)}>
                            Slett
                        </button></div>}
                    {!bane._id && 
                        <button className={s.spillknapp}
                                style={{position: "relative", marginTop: "20px", backgroundColor: "rgb(229, 229, 229)"}}>
                            <Link href={{ pathname: `/klubber/klubberInformasjon`,
                                        query: {_id : bane.klubbid}}}>
                                Forkast
                            </Link>
                        </button>}
                </div>
                {bekreftSlett && 
                    <div className={s.beholder}
                         style={{marginTop: "-100px"}}>
                        <h2 className={s.overskrift}>Bekreft sletting</h2>
                        <button className={s.spillknapp}
                                style={{position: "relative", marginTop: "20px"}}
                                onClick={() => {slettBane()}}>
                            <Link href={{ pathname: `/klubber/klubberInformasjon`,
                                    query: {_id : bane.klubbid}}}>
                                Bekreft
                            </Link>
                        </button>
                        <button className={s.spillknapp}
                                style={{position: "relative", marginTop: "20px", backgroundColor: "rgb(119, 198, 255)"}}
                                onClick={() => {setBekreftSlett(false)}}>
                            Avbryt
                        </button>
                    </div>}
                </div>
            </div>
            </div>
        </>
    );
}