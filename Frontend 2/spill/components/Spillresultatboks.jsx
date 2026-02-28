/**
 * SI
 * Resultater fra ferdig spill
 */

import s from './../spill.module.css'
import { useEffect, useState } from "react";
import axios from 'axios';
import Link from 'next/link';

const Spillresultatboks = ({ spill, bane, brukerIDer }) => {

    const BASE_URL = process.env.NEXT_PUBLIC_DATABASE_URL;

    const par = spill?.hull?.reduce((sum, o) => sum + o.par, 0); //finner total par. chat tipset om reduce fremfor lengere for-eachløkke
    const [motstanderRes, setMotstanderRes] = useState([]);

    useEffect(() => {
        //hentOgOppdaterMotstandere();
        finnMotstanderresultater();
    },[])

    //denna gir error men bane blir oppdatert? kaller den to ganger elsn? funker ialfall, men litt irri med error...
    const oppdaterBane = async() => {
        const antBesøk = bane?.besøk + 1;
        try {
            const response = await axios.put(`${BASE_URL}/baner/${bane?._id}`, {besøk: antBesøk});
            setBane(response.data);
        } catch (error) {
            console.error('Feil i oppdaterBaner');
        }
    }

    const finnMotstanderresultater = async() => {
        //finn spill som inneholder spill.spillNr, hent bruker på brukerID, vis brukerid og totalscore for hver.
        try {
            const response = await axios.get(`${BASE_URL}/spill/search?query=${spill?.spillNr}`);
            const res = response.data;
            const hjelpeTab = [];
            for (let i=0; i<res.length; i++) {
                if(res[i].spillPågår === false){
                    const totPar = res[i].hull?.reduce((sum, o) => sum + o.par, 0); //Gjennomsnittspar
                    hjelpeTab.push({brukerid: res[i].brukerid,
                                    par: totPar,
                                    brukernavn: res[i].brukernavn });
                }
            }
            hjelpeTab.sort((a, b) => a.par - b.par);
            setMotstanderRes(hjelpeTab);

        } catch (error) {
        console.error('Feil i finnMotstanderresultat(i Spillresultatboks)',error)
        }
    }

    return (
        <>
            <div className={s.boks}>
                <h1 className={s.overskrift}>Resultat</h1>
                <p style={{paddingLeft: '30px'}}><b>Din totale score: {par}</b></p>
                <div className={s.resboks}>
                    <div style={{display: 'flex'}}>
                        <p className={s.statbeholder}>Hull</p>
                        <p className={s.statbeholder}>Par</p>
                        <p className={s.statbeholder}>Kast</p>
                        <p className={s.statbeholder}>Din par</p>
                    </div>
                    {bane?.hull?.map((hull, i) => (
                        <div style={{display: 'flex'}} key={i}>
                            <p className={s.statbeholder}>{hull.hullNr}</p>
                            <p className={s.statbeholder}>{hull.par}</p>
                            <p className={s.statbeholder}>{hull.par+spill.hull[i].par}</p>
                            <p className={s.statbeholder}>{spill.hull[i].par}</p>
                        </div>
                    ))}
                </div>
                {motstanderRes && <div className={s.motstanderresboks}>
                    {motstanderRes && motstanderRes?.map((e, i) => (
                        <div style={{display: 'flex'}} key={i}>
                            <p  className={s.statbeholder} 
                                style={{width: '15%', fontWeight: e.brukerid == spill.brukerid ? 'bold' : 'normal'}} key={i}>{i+1}.</p>
                            <p  className={s.statbeholder} 
                                style={{width: '70%', fontWeight: e.brukerid == spill.brukerid ? 'bold' : 'normal'}}>{e.brukernavn}</p>
                            <p  className={s.statbeholder} 
                                style={{width: '15%', fontWeight: e.brukerid == spill.brukerid ? 'bold' : 'normal'}}>{e.par}</p>
                        </div>
                    ))}
                </div>}
                <button className={s.refreshknapp} onClick={()=>{finnMotstanderresultater()}}>
                    <img src="../../knappeikon/refresh.png" alt="refreshikon" className={s.ikonibilde}></img>
                </button>
                <button className={s.startSpillknapp} onClick={oppdaterBane}>
                    <Link   href={{ pathname: '/baner',
                                    query: {_id : bane._id}}} >Fullfør</Link>
                </button>
            </div>
        </>
    );
};

export default Spillresultatboks;