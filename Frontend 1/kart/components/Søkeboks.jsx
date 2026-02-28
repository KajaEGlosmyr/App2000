/**
 * SI Søkefelt, filterknapp og sorterknapp, søkelogikk og søkeresultater vises med denne
 */

import {useState, useEffect} from 'react';
import axios from 'axios';
import Infoboks from "./Infoboks"
import Filterboks from './Filterboks';
import BlogListe from '@/app/components/blogListe/page';
import s from "./../kart.module.css";

//INNEHOLDER ALT SOM HAR MED BANESØK Å GJØRE. LOGIKK, ELEMENTER OSV, props til utregning av avstand.
const Søkeboks = ({brukerLon, brukerLat, setHooverId}) => {

    //henter inn verdier fra .env filen
    const BASE_URL = process.env.NEXT_PUBLIC_DATABASE_URL;
    
    const resPrSide = 3; //denne må stemme overens med backend, risikerer å trykke neste og havne på tom side, men det får gå bra.

    const [søkeverdi, setSøkeverdi] = useState('');
    const [søkeresultat, setSøkeresultat] = useState([]);
    const [visSøkeresultat, setVisSøkeresultat] = useState([]);
    const [visSøkeresultatBoks, setVisSøkeresultatBoks] = useState(false);
    const [visFilterBoks, setVisFilterBoks] = useState(false);
    const [sortering, setSortering] = useState('');
    const [minAntHull, setMinAntHull] = useState(0);
    const [maxAntHull, setMaxAntHull] = useState(100);
    const [enkelVG, setEnkelVG] = useState(true);
    const [middelsVG, setMiddelsVG] = useState(true);
    const [utfordrendeVG, setUtfordrendeVG] = useState(true);
    const [page, setPage] = useState(0);
    
    useEffect(() => {
        hentBaner();
    }, [søkeverdi, sortering, visFilterBoks, page]); //søker mens man skriver, sorterer, går ut av filterboks og endrer side

    /**
     * henter api med alle søke og filterbetingelser
     */
    const hentBaner = async () => {
        //gjør om til string her for allerede skrevet kode på VG når jeg kom hit håndterte boolean bedre
        let vgE = '';
        let vgM = '';
        let vgU = '';
        if(enkelVG)
            vgE = 'enkel';
        if(middelsVG)
            vgM = 'middels';
        if(utfordrendeVG)
            vgU = 'utfordrende'
        try {
            const response = await axios.get(
                `${BASE_URL}/baner/sok?q=${søkeverdi}&sort=${sortering}&lat=${brukerLat}&lon=${brukerLon}&minHull=${minAntHull}&maxHull=${maxAntHull}&vgE=${vgE}&vgM=${vgM}&vgU=${vgU}&page=${page}`
            );
            setSøkeresultat(response.data);
            setVisSøkeresultat(response.data);
            console.log(response.data);
        } catch (error) {
            console.error('Feil i hentBaner(når man søker)')
        }
    }

    /**
     * endrer sidetallet som skal vises bakover
     */
    const forrigePage = () => {
        if(page > 0)
            setPage(page - 1)
    }

    /**
     * endrer sidetall fremmover
     */
    const nestePage = () => {
        setPage(page + 1);
    }
    
    return (
        <>
            <div className={s.wrapper}>
                <div className={s.søkelinje}>
                    <button className={s.filterknapp}
                            onClick={() => {setVisFilterBoks(true); setVisSøkeresultatBoks(false);}}>
                        <img    src="/knappeikon/filterikon.png" 
                                alt="filterikon"
                                style={{width: '30px'}}/>
                    </button>
                    <select className={s.sortergardin}
                            onChange={(e) => setSortering(e.target.value)}>
                        <option value="naermest">Nærmest</option>
                        <option value="rating">Rating</option>
                        <option value="hullSynkende">Hull synkende</option>
                        <option value="hullStigende">Hull stigende</option>
                        <option value="besok">Popularitet</option>
                    </select>
                    <input
                        className={s.søkefelt}
                        type="text" 
                        placeholder=" Søk på navn eller lokasjon"
                        onFocus={() => {setVisFilterBoks(false); setVisSøkeresultatBoks(true);}}
                        onChange={(e) => setSøkeverdi(e.target.value)}>
                    </input>
                </div>
            </div>
            {visFilterBoks && <Filterboks   setVisFilterBoks = {setVisFilterBoks}
                                            setVisSøkeresultatBoks = {setVisSøkeresultatBoks}
                                            setMaxAntHull = {setMaxAntHull}
                                            setMinAntHull = {setMinAntHull}
                                            maxAntHull = {maxAntHull}
                                            minAntHull = {minAntHull}
                                            enkelVG = {enkelVG}
                                            setEnkelVG = {setEnkelVG}
                                            middelsVG = {middelsVG}
                                            setMiddelsVG = {setMiddelsVG}
                                            utfordrendeVG = {utfordrendeVG}
                                            setUtfordendeVG = {setUtfordrendeVG}
                                            />}
            {visSøkeresultatBoks && (
                <div>
                    <div className={s.overskriftbeholder}>
                        <h1 className={s.overskrift}>
                            Søkeresultat
                            <button className={s.lukknapp} onClick={() => {setVisSøkeresultatBoks(false);}}>X</button>
                        </h1>
                    </div>
                    <div className={s.BaneResultatFelt}>  
                        <BlogListe filter=''> 
                            {visSøkeresultatBoks && visSøkeresultat.map((res) => (
                                <div    key={res._id}>
                                    <Infoboks 
                                        _id={res._id}
                                        navn={res.navn}
                                        status = {res.status}
                                        rating = {res.rating}
                                        antallHull = {res.hull.length}
                                        besøk = {res.besøk}
                                        fylke = {res.fylke}
                                        kommune = {res.kommune}
                                        vanskelighetsgrad = {res.vanskelighetsgrad}
                                        avstand = {res.distance}
                                        setHooverId = {setHooverId}/>
                                </div>
                            ))}
                            <div className={s.sideKontroller}>
                                {page > 0 && <button className={s.forrigeSide} onClick = {forrigePage}>&lt;</button>}
                                <label className={s.sidetall}>{page + 1}</label>
                                {søkeresultat.length > resPrSide-1 && <button className={s.nesteSide} onClick = {nestePage}>&gt;</button>}
                            </div>
                        </BlogListe>
                    </div>
                </div>
            )}
        </>
    );
};

export default Søkeboks;