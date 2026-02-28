/**
 * SI
 */

"use client";

import s from './baner.module.css';
import { Varselknapp } from './../varsel/varsel.jsx';
import axios from "axios";
import { useState, useEffect, useRef, useContext } from 'react';
import { BrukerContext } from '@/app/context/BrukerProvider';
import Værmelding from './components/Værmelding';
import Ratings from './components/Ratings';
import Link from 'next/link';
import Lokasjonskart from './components/Lokasjonskart';

import { Suspense } from 'react';
import URLParams from './components/URLParams';

//test bane usn: 
export default function BanerPage(){
    
    // får tilgang til variabler i .env
    const BASE_URL = process.env.NEXT_PUBLIC_DATABASE_URL;
   
    const [id, setId] = useState(null); //baneid fra url legges her, brukes siden til å hente bane fra api
    const [bane, setBane] = useState(''); //baneobjektet som skal vises frem
    const context = useContext(BrukerContext); //innlogget bruker
    const [ikkeIBruk, setIkkeIBruk] = useState(false); //ikke slett, er et element som trenger en ekstra parameter
    const [klubbnavn, setKlubbnavn] = useState('');

    /**
     * samme som i spill
     */
    useEffect(() => {
        hentBaneFraAPI();
    }, [id]);

    useEffect(() => {
        hentKlubbFraAPI();
    }, [bane]);
    
    /**
    * Samme som i spill. Get på bane-API med id i URL
    */
    const hentBaneFraAPI = () => {
        console.log("hei fra hentbane");
        if(id){
            const fetchBane = async () => {
                try {
                    const response = await axios.get(`${BASE_URL}/baner/baneid/${id}`);
                    setBane(response.data);
                    console.log(response.data);
                } catch (error) {
                    console.error('Feil i fetchBaner)');
                }
            }
            fetchBane();
        }
    }

    const hentKlubbFraAPI = () => {
        if(bane.klubbid){
            const fetchKlubb = async () => {
                try {
                    const response = await axios.get(`${BASE_URL}/klubb/${bane.klubbid}`);
                    setKlubbnavn(response.data.klubbNavn);
                } catch (error) {
                    console.error('Feil i fetchKlubb)', error);
                }
            }
            fetchKlubb();
        }
    }

    /**
     * sendes som prop til Ratingelement
     * @param {*} nytt baneobjekt
     */
    const updateBane = async(ny) =>{
        if(id){
            try{
                const response = await axios.put(`${BASE_URL}/baner/${id}`, ny);
                setBane(response.data);

            } catch (e) {
                console.error('feil ved oppdatering av bane:', e);
            }
        }
    }

    return (
        <>
            <Suspense fallback={<div>Laster parametere...</div>}> {/* suspense forteller at dette må være lastet før den fortsetter */}
                <URLParams setId={setId} setNyBane={setIkkeIBruk}/>
            </Suspense>
            <div className={s.fremviser}>
                <div className={s.baneinfoboks}>
                    {context?.bruker?.brukerType === 'admin' && context?.bruker?.klubbid === bane.klubbid &&
                        <div className={s.adminknapper}>
                            <button className={s.adminknapp}>
                                <Link   href={{ pathname: '/baner/endre',
                                                query: {_id : id}}} >Endre info</Link>
                            </button>
                            <button className={s.adminknapp}>
                                <Link href={{pathname: '/baner/baneeditor/',
                                            query: {_id : bane._id}}}>Baneeditor</Link>
                            </button>
                        </div>
                    }
                    <div className={s.banenavnbeholder}>
                        <div className={s.banenavnbeholder}>
                            <h1 style={{marginTop: '10px', fontFamily: 'Calibri Light'}}>{bane.navn}</h1>
                            {context?.bruker?._id && <Varselknapp varsler_id={id}/>}
                        </div>
                        <p style={{ color: bane?.status === 'åpen' ? 'green' : 'red' }}><b>{bane?.status}</b></p>
                    </div>
                    <p>
                        <img className={s.ikon} src='../baneikon/posisjonsmarkør.png' alt='posisjon'/>{bane?.kommune}, {bane.fylke}</p>
                    <p><i>({bane?.besøk} besøk)</i></p>
                    {klubbnavn !== '' &&
                    <Link   href={{ pathname: `/klubber/klubberInformasjon`,
                                    query: {_id : bane.klubbid}}}><b>{klubbnavn}</b></Link>}
                    <p style={{marginTop: '10px', }}>
                        <img className={s.ikon} src='../spillikon/hull.png' alt='kurv'/> {bane?.antHull}</p>
                    <p>
                        <img className={s.ikon} src={`../baneikon/${bane?.vanskelighetsgrad}.png`} alt='vanskelighetsgrad'/> {bane?.vanskelighetsgrad}</p>
                    <p style={{ marginBottom: '10px'}}>
                        <img className={s.ikon} src='../baneikon/gul_stjerne.png' alt='stjerne'/> <b>{bane?.rating <= 0 || bane?.rating == null ? '-' : bane?.rating}</b> / 5 ({bane?.ratings?.length || 0} vurderinger)</p>
                    {bane.status == 'åpen' && <button className={s.spillknapp}>
                        <Link href={{   pathname: '/spill/',
                                        query: {_id : bane._id}}}>Spill</Link>
                    </button>}
                </div>
                <div className={s.beholder}>
                    <h2 className={s.overskrift}>Om</h2>
                    {bane?.baneAnnonsering}
                </div>
                <Lokasjonskart  bane={bane}/>
                {bane && <Værmelding bane = {bane}/>}
                {bane && <Ratings   bane={bane}
                                    setBane={setBane}
                                    context={context}
                                    updateBane={updateBane}
                                    hentBaneFraAPI={hentBaneFraAPI}></Ratings>}
            </div>
        </>
    );
}