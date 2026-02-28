/**
 * SI Element for å velge filtrering for banesøk
 */

import {useState} from 'react';
import s from "./../kart.module.css";

//INNEHOLDER FILTERVINDUET
const Filterboks = ({setVisFilterBoks, setVisSøkeresultatBoks, setMaxAntHull, setMinAntHull, maxAntHull, minAntHull,
                            enkelVG, setEnkelVG, middelsVG, setMiddelsVG, utfordrendeVG, setUtfordendeVG
                            }) => {

    //søke med angitte verdier
    const visSøkeresultat = () => {
        setVisSøkeresultatBoks(true);
        setVisFilterBoks(false);
    }
    //lukke vindu og sette filter til default verdier
    const lukkFilter = () => {
        setVisFilterBoks(false);
    }

    const tilbakestill = () => {
        setMinAntHull(0);
        setMaxAntHull(100);
        setEnkelVG(true);
        setMiddelsVG(true);
        setUtfordendeVG(true);
    }

    const endreEnkelVG = () => {
        if(enkelVG)
            setEnkelVG(false);
        else if(!enkelVG)
            setEnkelVG(true);
    }

    const endreMiddelsVG = () => {
        if(middelsVG)
            setMiddelsVG(false);
        else if(!middelsVG)
            setMiddelsVG(true);
    }

    const endreUtfordrendeVG = () => {
        if(utfordrendeVG)
            setUtfordendeVG(false);
        else if(!utfordrendeVG)
            setUtfordendeVG(true);
    }

    //legg verdier inn i hooks heller også sent til metode hvis bekreft, og ikke hvis lukk
    //OBS LEGG IN SJEKK PÅ ANTHULL, MINHULL MÅ ALLTID VÆRE MINDRE ENN MAKSHULL OG MOTSATT

    //OBS2! gjør overskrift lik som i søkeboks
    return (
        <>
            <div className={s.BaneResultatFelt}>
                <h1 className={s.overskrift}>
                    Filtrert søk
                    <button className={s.lukknapp} onClick={lukkFilter}>X</button>
                </h1>
                <div className={s.filterkomponent}>
                    <label><b>Antall hull (min-max): </b></label>
                    <input  className={s.filterinputtext}
                            type = "text"
                            placeholder={minAntHull}
                            onBlur={(e) => setMinAntHull(e.target.value)}/>
                    <label> - </label>
                    <input  className={s.filterinputtext}
                            type = "text"
                            placeholder={maxAntHull}
                            onBlur={(e) => setMaxAntHull(e.target.value)}/>
                </div>
                <div className={s.filterkomponent}>
                    <label><b>Vanskelighetsgrad: </b></label>
                    <div>
                        <input  type = "checkbox"
                                checked = {enkelVG}
                                onChange = {endreEnkelVG} />
                        <label>Enkel</label>
                    </div>
                    <div>
                        <input  type = "checkbox"
                                checked = {middelsVG}
                                onChange = {endreMiddelsVG} />
                        <label>Middels</label>
                    </div>
                    <div>
                        <input  type = "checkbox"
                                checked = {utfordrendeVG}
                                onChange = {endreUtfordrendeVG} />
                        <label>Utfordrende</label>
                    </div>
                </div>
                <div className={s.søkogtilbakestill}>
                    <button className={s.tilbakestillknapp}
                            onClick={tilbakestill}>Tilbakestill</button>
                    <button className={s.standardknapp}
                            onClick={visSøkeresultat}>Søk</button>
                </div>
            </div>
        </>
    )
}

export default Filterboks;