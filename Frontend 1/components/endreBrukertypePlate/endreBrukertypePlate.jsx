/**
 * SI
 * Komponent for super-bruker som kan endre bruktertypen til hvilken som helst bruker
 */

import s from "./endreBrukertypePlate.module.css";
import axios from "axios"
import { useState } from "react";
import BlogListe from "../blogListe/page";

export default function EndreBrukertypePlate(){
    
    const BASE_URL = process.env.NEXT_PUBLIC_DATABASE_URL;
    
    const [søkeord, setSøkeord] = useState('');
    const [søkeresultat, setSøkeresultat] = useState([]);
    
    /**
     * SI henter brukere som stemmer med søkeord
     */
    const hentBrukere = async() => {
        try{
            const response = await axios.get(`${BASE_URL}/users/hentFlere?brukernavn=${søkeord}`)
            setSøkeresultat(response.data);
            console.log(response.data);
        } catch (e){
            console.error('feil i henting av brukere: ', e);
        }
    }

    /**
     * SI oppdatere brukers brukertype
     * @param {*} id brukerid
     * @param {*} nyBrukertype 
     */
    const oppdaterBrukerType = async(id, nyBrukertype) => {
        console.log("hei inni oppdater")
        try{
            const response = await axios.put(`${BASE_URL}/users/putBrukertype/${id}`, {
                brukertype: nyBrukertype
              });
              console.log("hei inni try")
            if(response.data){
                hentBrukere();
            }
        } catch (e){
            console.error('feil i oppdatering av brukertype: ', e);
        }
    }

    return (
        <>
            <div className={s.beholder}>
            <h2 className={s.overskrift}>Endre brukertyper</h2>
            <BlogListe>
                <div style = {{ display: 'flex', justifyContent: 'flex-start', alignItems: 'center' }}>
                    <input  className={s.søkefelt}
                            type="text"
                            onChange={(e) => setSøkeord(e.target.value)}/>
                    <button className={s.søkeknapp}
                            onClick={hentBrukere}>Hent brukere</button>
                </div>
                {søkeresultat?.length > 0 && søkeresultat.map((e, i) => {
                    return(
                            <div key={i} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                <label><b>{e?.username} </b></label>
                                <div>
                                    <button className={s.knapp}
                                            onClick={() => oppdaterBrukerType(e?._id, 'bruker')}
                                            disabled={e?.brukerType?.toLowerCase() === 'bruker'}>Gjør til bruker</button>
                                    <button className={s.knapp}
                                            onClick={() => oppdaterBrukerType(e?._id, 'admin')}
                                            disabled={e?.brukerType?.toLowerCase() === 'admin'}>Gjør til admin</button>
                                </div>
                            </div>
                    );
                })}
                
                </BlogListe>
            </div>
        </>
    )
}