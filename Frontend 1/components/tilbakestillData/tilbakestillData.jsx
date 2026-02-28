/**
 * SI
 */

import axios from 'axios';
import { useEffect } from 'react';

/**
 * For sensor sin tilbakestillknapp. sletter og oppretter testdata.
 */
export const tilbakestillData = () => {

    const BASE_URL = process.env.NEXT_PUBLIC_DATABASE_URL;
    /*
    lag klubb (spar på klubbid)
    lag user (bruk klubbid)
        - un: admin, pw: S-hPfA2.CB
        - un: bruker, pw: S-hPfA2.CB
        - un: super, pw: S-hPfA2.CB
    bane (bruk klubbid)
    */

    const deleteKlubb = async() => {
        try{
            const response = await axios.delete(`${BASE_URL}/klubb`);
        } catch(e){
            console.error('feil ved sletting av klubber:', e);
        }
    }

    const deleteArrangements = async() => {
        try{
            const response = await axios.delete(`${BASE_URL}/arrangements/`);
        } catch(e){
            console.error('feil ved sletting av arrangementer', e);
        }
    }

    const deleteBrukere = async() => {
        try{
            const response = await axios.delete(`${BASE_URL}/users/`);
        } catch(e){
            console.error('feil ved sletting av brukere', e);
        }
    }

    const deleteBaner = async() => {
        try{
            const response = await axios.delete(`${BASE_URL}/baner/`);
        } catch(e){
            console.error('feil ved sletting av baner', e);
        }
    }

    const deleteSpill = async() => {
        try{
            const response = await axios.delete(`${BASE_URL}/spill/`);
        } catch(e){
            console.error('feil ved sletting av spill', e);
        }
    }

    const deleteVarsler = async() => {
        try{
            const response = await axios.delete(`${BASE_URL}/varsel/`);
        } catch(e){
            console.error('feil ved sletting av varsler', e);
        }
    }

    deleteKlubb();
    deleteArrangements();
    deleteBrukere();
    deleteBaner();
    deleteSpill();
    deleteVarsler();

//===============================================================================

    const postKlubb = async() => {
        const nyKlubb = {
            klubbNavn: "nullstillKlubb",
            kommune : "Midt-Telemark",
            fylke: "Telemark",
            ikkeMedlemNyheter: JSON.stringify([]),
            medlemNyheter: JSON.stringify([]),
            medlemInfoPDF: null,
        };
        
        try{
            const response = await axios.post(`${BASE_URL}/klubb/new`, nyKlubb);
            postBruker("admin", "admin", response.data._id);
            postBruker("bruker", "bruker", response.data._id);
            postBruker("super", "super", response.data._id);
            postBane(response.data._id)
        } catch(e){
            console.error('feil ved oppretting av testklubb:', e);
        }
    }
    
    postKlubb();

//===============================================================================

    const postBruker = async(username, brukerType, klubbid) => {
        const nyBruker = {
            username: username,
            password: "S-hPfA2.CB", //OBS. BYTT MED pw: S-hPfA2.CB
            firstName: "Ola",
            lastName: "Normann",
            valgtKlubb: klubbid,
            brukerType: brukerType
        };
    
        try{
            const response = await axios.post(`${BASE_URL}/users/registrer`, nyBruker);
        } catch(e){
            console.error('feil ved oppretting av testklubb:', e);
        }
    }
    
//===============================================================================

    const postBane = async(klubbid) => {
        const nyBane = {
            navn: "USN Bø",
            status: "åpen",
            baneAnnonsering: "Dette er en testbane.",
            besøk: 0,
            fylke: "Telemark",
            kommune: "Midt-Telemark",
            vanskelighetsgrad: "middels",
            antHull: 2,
            klubbid: klubbid,
            hull: [
                {
                    "hullNr": 1,
                    "startLon": 9.05929531740486,
                    "startLat": 59.40941795071021,
                    "hullLon": 9.058328926398696,
                    "hullLat": 59.40881413222769,
                    "par": 3,
                }, {
                    "hullNr": 2,
                    "startLon": 9.057798523920416,
                    "startLat": 59.40852655630738,
                    "hullLon": 9.057794181434579,
                    "hullLat": 59.40920563122842,
                    "par": 2,
                }
            ],
            ratings: [],
            ratings: null,
        }

        try{
            const response = await axios.post(`${BASE_URL}/baner/`, nyBane);
            postArrangement(nyBane.navn);
        } catch(e){
            console.error('feil ved oppretting av testklubb:', e);
        }
    }

//===============================================================================

    const postArrangement = async(banenavn) => {
        const nyttArrangement = {
            bane: banenavn,
            dato: "2025-07-10T11:00:00.000Z",//new Date(2025, 6, 10, 13, 0, 0), //år, mnd, dato, time, min, sek
            hovedText: "Turnering",
            subText: "Dette er ett testarrangement, ikke et faktisk ett, så ikke møt opp!",
            klubb: "nullstillKlubb"
        }

        try{
            const response = await axios.post(`${BASE_URL}/arrangements/`, nyttArrangement);
        } catch(e){
            console.log('feil ved oppretting av arrangement:', e);
        }
    }
}
