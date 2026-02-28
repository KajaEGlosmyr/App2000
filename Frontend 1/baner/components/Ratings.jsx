/**
 * SI viser kommentarer og ratings på banen
 */

import s from './../baner.module.css';
import BlogListe from "@/app/components/blogListe/page";
import { useEffect, useState } from "react";
import Link from 'next/link';
import axios from "axios";

const Ratings = ({bane, setBane, context, updateBane, hentBaneFraAPI}) => {

    const BASE_URL = process.env.NEXT_PUBLIC_DATABASE_URL;

    const[antall, setAntall] = useState(3); //default viser tre første kommentarer
    const[visFram, setVisFram] = useState([]);
    const[kommentar, setKommentar] = useState('');
    const[antStjerner, setAntStjerner] = useState(null);
    const[stjernePath, setStjernePath] = useState(new Array(5).fill('/baneikon/hvit_stjerne.png'));

    /**
     * viser frem tre kommentarer ved mount
     */
    useEffect(() => {
        økVisteKommentarer();
    }, [])

    /**
     * øker hvor mange kommentarer som skal vises, 
     * sia statesa er litt trege så økes antallet etter denne har kjørt, så staten er klar når knappen trykkes igjen
     */
    const økVisteKommentarer = async() => {
        let hjelp = [];
        for(let i=0; i<antall; i++){
            if(bane?.ratings[i]){
                hjelp.push(bane?.ratings[i]);
                hjelp[i].username = await hentBrukernavn(bane?.ratings[i].brukerid)
                const dato = new Date(hjelp[i]?.dato);
                if(hjelp[i])
                    hjelp[i].dato = dato.toLocaleDateString('no-NO', { year: 'numeric', month: 'long', day: 'numeric' });
            }
        }
        setVisFram(hjelp);
        setAntall(antall + 3);
    }

    /**
     * setter kommentarer som skal vises frem, med date i litt fint format.
     */
    const refreshKommentarvisning = async() => {
        let hjelp = [];
        for(let i=0; i<antall-3; i++){
            if(bane?.ratings[i]){
                hjelp.push(bane?.ratings[i]);
                hjelp[i].username = await hentBrukernavn(bane?.ratings[i].brukerid)
                const dato = new Date(hjelp[i]?.dato);
                if(hjelp[i])
                    hjelp[i].dato = dato.toLocaleDateString('no-NO', { year: 'numeric', month: 'long', day: 'numeric' });
            }
        }
        setVisFram(hjelp);
    }

    /**
     * kall på bruker for å hente brukernavn i kommentar. 
     * Denne er istedenfor brukernavn i kommentar fordi man kanskje i senere versjon vil hente bilder og div
     * burde egentlig henta i batch istedenfor for hver eneste kommentar, for dette kan bli ganske tregt trur eg,
     * men etter ei stund med prøving så blei det sånn... Kan eventuelt sette begrensing på antall kommentarer man kan se.
     * @param {*} id som skal finnes
     * @returns 
     */
    const hentBrukernavn = async(søkeid) => {
        if(søkeid){
            try {
                const response = await axios.get(`${BASE_URL}/users/${søkeid}`);
                if(response.data != null)
                    return response.data.username;
                return ''
            } catch (error) {
                if (error.response.status === 404) {
                    console.error('Bruker ikke funnet (404), bruker er trolig slettet', error);
                    return '';
                }
                console.error('Feil i hentBrukernavn', error);
            }
        }
    }

    /**
     * oppdaterer baneobjekt med ny kommentar og snittrating
     *  og kaller på update
     */
    const leggTilKommentar = () => {
        const nyKommentar = {
            brukerid: context.bruker._id,
            //username: context.bruker.username,
            rating: antStjerner,
            kommentar: kommentar,
            dato: new Date(),
        }
        const hjelp = {...bane};
        hjelp.ratings.unshift(nyKommentar); //legger kommentar i indeks 0
        hjelp.rating = (hjelp.ratings.reduce((acc, curr) => acc + curr.rating, 0) / hjelp.ratings.length).toFixed(1); //ny snittrating
        setBane[hjelp];
        updateBane(hjelp);
        refreshKommentarvisning();
    }

    /**
     * setter så mange gule stjerneikon som det er valgt antall stjerner.
     * @param {*} ant
     */
    const endreStjerner = (ant) => {
        setAntStjerner(ant);
        const hjelp = new Array(5).fill('/baneikon/hvit_stjerne.png');
        for (let i = 0; i < ant; i++) {
            hjelp[i] = '/baneikon/gul_stjerne.png';
        }
        setStjernePath(hjelp);
    };

    return (
        <>
            <div className={s.beholder}>
                <h2 className={s.overskrift}>Vurderinger</h2>   
                <BlogListe>
                    {context?.bruker?._id && 
                        <div>
                            <div className={s.kommenterbeholder}>
                                <textarea   className={s.vurderingInnput}
                                            placeholder="Legg til vurdering..."
                                            value={kommentar}
                                            onChange={(e)=>setKommentar(e.target.value)}>
                                </textarea>
                                {antStjerner != null && <button onClick={()=>{leggTilKommentar(); setKommentar(''); endreStjerner(0)}} 
                                                                className={s.vurderknapp}>+</button>}
                            </div>
                            <div className={s.stjernebeholder}>
                                {stjernePath.map((e, i) => {
                                    return(
                                        <button key={i} value={i+1} className={s.stjerneBtn} onClick={() => endreStjerner(i+1)}>
                                            <img className={s.stjerne} src={e} alt='stjerne'></img>
                                        </button>)
                                })}
                            </div>
                        </div>}
                    {!context?.bruker?._id && <div>
                            <p><Link    href={{pathname: '/profil/Login/'}} 
                                        style={{ textDecoration: 'underline'}}>Logg inn </Link>for å legge til vurdering</p>
                        </div>}
                    {visFram.map((e, i) => {
                        return (
                                <div key={i} className={s.kommentarboks}>
                                    <div className={s.banenavnbeholder}>
                                        {e?.username !== '' && (
                                            <Link
                                                style={{ fontFamily: 'Calibri Light', fontSize: '17px' }}
                                                className={s.brukernavn}
                                                href={{
                                                    pathname: '/profil/seProfil/',
                                                    query: { _id: e?.brukerid }
                                                }}>
                                                <b>{e?.username}</b>
                                            </Link>
                                        )}
                                        {e?.username == '' && (
                                            <p  style={{ fontFamily: 'Calibri Light', fontSize: '17px' }}
                                                className={s.brukernavn}>
                                                (Brukeren er slettet)
                                            </p>
                                        )}
                                        <p><i>{e?.dato}</i></p>
                                    </div>
                                    <p>
                                        <img className={s.ikon} src='../../baneikon/gul_stjerne.png' alt='stjerne'/> <b>{e?.rating}</b>/5</p>
                                    <p style={{marginTop: '5px'}}>{e?.kommentar}</p>
                                </div>)
                    })}
                    {visFram.length < bane.ratings?.length && <button className={s.visflerknapp} onClick={økVisteKommentarer}>Vis fler...</button>}
                </BlogListe>
            </div>
        </>
    )
};

export default Ratings;