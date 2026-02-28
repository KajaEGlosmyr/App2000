/**
 * SI editorkomponent som viser knapper for å endre banegreier
 */
import s from './../baneeditor.module.css'
import { useEffect, useRef, useState } from "react";
import { toLonLat } from "ol/proj";
import Link from 'next/link';

const Editor = ({bane, setBane, hullNr, setHullNr, flyttViewTilTee, flyttViewTilHull, 
                    lon, lat, markerSource, tegnBane, viewRef, updateBane, slettPolygon, setSlettPolygon}) => { 

    const [par, setPar] = useState(bane?.hull[bane?.hull?.length-1]?.par || 1); //default siste hullet
    const [visPanel, setVisPanel] = useState(true);
    const [tegnHull, setTegnHull] = useState(false);
    const [tegnTee, setTegnTee] = useState(false);
    const [visHjelp, setVisHjelp] = useState(false);

    /**
     * flytter bruker mellom hullene
     */
    const økHullNr = () => {
        bane.hull.forEach( o => {
            if(o.hullNr == hullNr+1)
                setPar(o.par);
        });
        setHullNr(hullNr+1);
    }

    /**
     * flytter bruker mellom hullene
     */
    const reduserHullNr = () => {
        bane.hull.forEach(o => {
            if(o.hullNr == hullNr-1)
                setPar(o.par);
        })
        setHullNr(hullNr-1);
    }

    /**
     * Endrer par på hullet
     */
    const økPar = () => {
        bane.hull.forEach( o => {
            if(o.hullNr == hullNr){
                o.par = par+1;
            }
        });
        setPar(par+1);
    }

    /**
     * Endrer par på hullet
     */
    const reduserPar = () => {
        bane.hull.forEach( o => {
            if(o.hullNr == hullNr){
                o.par = par-1;
            }
        });
        setPar(par-1);
    }

    /**
     * Endrer hullnummer til hull man står på, samt forskyver alle som må forskyves
     * @returns hvis man står på øverste hull
     */
    const flyttHullNrOpp = () => {
        //øk hullnummer på den du står på, reduser på den over deg
        //uferdig flytter ikke view av en eller annen grunn
        
        const k = {...bane}; //konst går fint her, forde det fortsatt er det samme objektet
        if(hullNr >= k.hull.length) return;
        console.log(k);
        for (let i=0; i<k.hull.length; i++){
            if (k.hull[i].hullNr == hullNr){
                k.hull[i].hullNr++;
                k.hull[i+1].hullNr--;
                break;
            }
        }
        k.hull.sort((a, b) => a.hullNr - b.hullNr);
        console.log(k);
        setBane(k);
        økHullNr();
        
    }

    /**
     * Endrer hullnummer til hull man står på, samt forskyver alle som må forskyves
     * @returns hvis man står på nederste hull
     */
    const flyttHullNrNed = () => {
        
        const k = {...bane};
        if(hullNr <= 1) return;
        console.log(k);
        for (let i=0; i<k.hull.length; i++){
            if (k.hull[i].hullNr == hullNr){
                k.hull[i].hullNr--;
                k.hull[i-1].hullNr++;
                break;
            }
        }
        k.hull.sort((a, b) => a.hullNr - b.hullNr);
        console.log(k);
        setBane(k);
        console.log(bane);
        reduserHullNr();
        console.log(hullNr);
        
    }

    /**
     * Metoder som skjer når man trykker på plasser hull
     */
    const plasserHull = () => {
        //prøver å plassere alt(view og img) midt i skjerm, men på noen dimensjoner ble det litt forskyvning, tror det er så godt jeg får det.
        markerSource.clear();
        setVisPanel(false);
        setTegnHull(true);
        flyttViewTilHull();
    }

    /**
     * Metoder som skjer når man trykker på plasser tee
     */
    const plasserTee = () => {
        markerSource.clear();
        setVisPanel(false);
        setTegnTee(true);
        flyttViewTilTee();
    }

    /**
     * lagrer plassering av hull eller tee
     */
    const lagrePlassering = () => {
        setVisPanel(true);
        const hjelp = {...bane};
        const senter = toLonLat(viewRef.current.getCenter());
        console.log(senter);
        if(tegnHull){
            hjelp.hull[hullNr-1].hullLon = senter[0];
            hjelp.hull[hullNr-1].hullLat = senter[1];
        }
        else if(tegnTee){
            hjelp.hull[hullNr-1].startLon = senter[0];
            hjelp.hull[hullNr-1].startLat = senter[1];
        }
        setTegnTee(false);
        setTegnHull(false);
        setBane(hjelp);
    }

    /**
     * Bestemmer hvilke elementer som skal vises i ui
     */
    const lukkPlassering = () => {
        setVisPanel(true);
        setTegnHull(false);
        setTegnTee(false);
        tegnBane();
    }

    /**
     * legger til hull i brukerobjektet plassert etter det man står på i rekkefølge
     */
    const leggTilHull = () => {
        setPar(1);
        const senter = toLonLat(viewRef.current.getCenter()); //for å plassere ut ny tee og hull der man står
        const k = {...bane};
        //lag hullobjekt(ny) med hullNr = hullNr+1
        const ny = { 
          hullNr: hullNr+1,
          par: 1,
          startLon: senter[0],
          startLat: senter[1],
          hullLon: senter[0],
          hullLat: senter[1]
        }
        //og alle hullNr høyere enn den du la til, sikkert bedre rekkefølge og struktur på dette, men var slik det gav mening i huet mitt.
        for(let i = hullNr; i<k.hull?.length; i++){
            k.hull[i].hullNr++;
        }
        k.hull?.push(ny);
        k.hull?.sort((a, b) => a.hullNr - b.hullNr);
        k.antHull = k.hull.length;
        setBane(k);
        setHullNr(hullNr+1);
    }

    /**
     * fjerner hullet man er på i brukerobjektet
     */
    const slettHull = () => {
        //OBS LEGG INN EN KONTROLL HER
        const k = {...bane};

        for(let i = 0; i<k.hull?.length; i++){
            if(k.hull[i].hullNr == hullNr)
                k.hull.splice(i,1);
        }

        for(let i = hullNr-1; i<k.hull?.length; i++){
            k.hull[i].hullNr--;
        }
        k.antHull = k.hull.length;
        setHullNr(hullNr-1);
        setBane(k);
    }
    
    /**
     * legger til out-of-bounds i brukerobjektet
     */
    const leggTilOb = () => {
        const senter = viewRef.current.getCenter(); // i openlayer formatet
        const nyOb = [
            [senter[0], senter[1]],
            [senter[0]+30, senter[1]],
            [senter[0], senter[1]+30],
            [senter[0], senter[1]],
        ]
        const hjelp = [...bane.ob]
        hjelp.push([nyOb]);

        setBane(prevState => ({
            ...prevState,  // Behold alle tidligere verdier i objektet
            ob: hjelp
        }));
    }

    /**
     * SI endrer en state for å kunne bestemme hva som skal vises til bruker
     */
    const endreSlettPolygon = () => {
        if (slettPolygon === true){
            setSlettPolygon(false);
        }
        else if (slettPolygon === false){
            setSlettPolygon(true);
        }
    }

    /**
     * SI endrer en state for å kunne bestemme hva som skal vises til bruker
     */
    const endreVisHjelp = () => {
        if (visHjelp === true){
            setVisHjelp(false);
        }
        else if (visHjelp === false){
            setVisHjelp(true);
        }
    }

    return (
        <>
            {visPanel &&
                <div className={s.editorpanel}>
                    <button className={s.slettknapp} 
                            style={{ 
                                backgroundColor: visHjelp ? 'rgb(203, 203, 203)' : '', 
                                position: 'absolute', 
                                top: '-40px' 
                              }}
                            onClick={endreVisHjelp}>
                        ?
                        {visHjelp &&    <label className={s.beskjed}>
                                            <img src='/images/editorhjelp.png'
                                                 style={{height: '300px', width: 'auto'}}></img>
                                        </label>}
                    </button>
                    <h1 className={s.overskrift}>
                        <button className={s.slettknapp}
                                onClick={slettHull}>
                            <img className={s.knappeikon} src="/knappeikon/slett.png"/>
                        </button>
                        <button className={s.banebak}
                                onClick={reduserHullNr}
                                disabled={hullNr<=1}>&lt;
                        </button>
                            hull {hullNr}/{bane?.hull?.length}
                        <button className={s.banefrem}
                                onClick={økHullNr}
                                disabled={hullNr>=bane?.hull?.length}>&gt;
                        </button>
                        <button className={s.leggTilknapp} onClick={leggTilHull}>+</button>
                    </h1>
                    <div className={s.kontrollerWrapper}>
                        <div className={s.kontrollerBoks}>
                            <label>OB-omr.</label>
                            <button className={s.venstreKontollerKnapp}
                                    onClick={endreSlettPolygon}
                                    disabled={bane?.ob?.length <= 0}
                                    style={slettPolygon ? {backgroundColor: 'rgb(101, 134, 157)'} : {}}>
                                        <img className={s.knappeikon} src="/knappeikon/slett.png"/>
                                        {slettPolygon && <label className={s.beskjed}>
                                                            Klikk på out-of-bounds-området du vil slette.
                                                        </label>}
                            </button>
                            <button className={s.høyreKontollerKnapp}
                                    onClick={leggTilOb}>+</button>
                        </div>
                        <div className={s.kontrollerBoks}>
                            <label>Par:{par}</label>
                            <button className={s.venstreKontollerKnapp}
                                    onClick={reduserPar}
                                    disabled={par<=1}>-</button>
                            <button className={s.høyreKontollerKnapp}
                                    onClick={økPar}>+</button>
                        </div>
                        <div className={s.kontrollerBoks}>
                            <label>Endre</label>
                            <button className={s.venstreKontollerKnapp} 
                                    onClick={plasserHull}>
                                        <img src="../../spillikon/hull.png" alt="kurv" className={s.plasseringsbildeKontroller}></img>
                            </button>
                            <button className={s.høyreKontollerKnapp} 
                                    onClick={plasserTee}>
                                        <img src="../../spillikon/utslag.png" alt="tee" className={s.plasseringsbildeKontroller}></img>
                            </button>
                        </div>
                        <div className={s.kontrollerBoks}>
                            <label>Hull#</label>
                            <button className={s.venstreKontollerKnapp}
                                    onClick={flyttHullNrNed}
                                    disabled={hullNr <= 1}>-</button>
                            <button className={s.høyreKontollerKnapp}
                                    onClick={flyttHullNrOpp}
                                    disabled={hullNr >= bane?.hull?.length}>+</button>
                        </div>
                    </div>
                    <div>
                        <button className={s.forkastknapp}>
                            <Link href={{   pathname: "/baner/", query: { _id: bane._id }}}>Forkast</Link>
                        </button>
                        <button className={s.lagreknapp} onClick={updateBane}>
                            <Link href={{   pathname: "/baner/", query: { _id: bane._id }}}>Lagre</Link>
                        </button>
                    </div>
                    
                </div>
            }
            {!visPanel &&
                <div className={s.plasseringsknapper}>
                    <button className={s.lagreknapp} onClick={lagrePlassering}>Plasser</button> 
                    <button className={s.forkastknapp} onClick={lukkPlassering}>Lukk</button>
                </div>
            }
            {tegnHull &&
                <img src="../../spillikon/hull.png" alt="kurv" className={s.plasseringsbildeHull}></img>
            }
            {tegnTee && 
                <img src="../../spillikon/utslag.png" alt="tee" className={s.plasseringsbildeTee}></img>
            }
        </>
    );
};

export default Editor;