"use client";

import React, { useState, useContext } from "react";
import "../../styles/mainPage.css"; 
import "./SeProfil.css";
import BlogListe from "../../components/blogListe/page";
import NavnPlate from "../../components/navnPlate/page";
import Mellomrom from "../../components/mellomromComp/page";
import Footer from "../../components/footer/page";
import SokBar from "../../components/sokBar/page";
import { BrukerContext } from "@/app/context/BrukerProvider";
import Link from "next/link";
import ViewMedlemNyheter from "@/app/components/viewMedlemNyheter/page";
import EndreBrukertypePlate from "@/app/components/endreBrukertypePlate/endreBrukertypePlate";
import Statistikk from "@/app/components/statistikk/page";



// v3 AM Siden til se profil, her skal informasjon til brukeren
// vises, samt mulighet for å endre informasjonen
// v4 AM Her kan det lages en funksjon i profilbilde, navn som henter inn automatisk
// v5 AM nå lagt til en fungerende søkerbar som er itegrert i blogliste!
// v6 AM siste er navnplaten som henter riktig informasjon fra brukercontext!


export default function SeProfil() {
    const [filter, setFilter] = useState('');
    const { bruker } = useContext(BrukerContext);
    
    if (!bruker) {
        return (
            <div className="loading-container">
                <p>Må være logget inn for å kunne se profil!</p>
            </div>
        );
    }

    return (
        
        <div className="profile-page">
            <div className="seProfile-main">
                <Mellomrom />
                <NavnPlate 
                    firstName={bruker.firstName}
                    lastName={bruker.lastName}
                    valgtKlubb={bruker.valgtKlubb}
                    brukerType={bruker.brukerType}
                />            
                <Mellomrom />
                <div className="button-container">
                <Link href="./RedigerProfil">
                <button className="blue-button">Rediger Profil</button>
                </Link>
                </div>
                <BlogListe filter={filter}>
                <ViewMedlemNyheter klubbId={bruker.valgtKlubb} />
                </BlogListe>
                <Mellomrom />
            <Statistikk /> 
                <Mellomrom />
            </div>
            <Footer />
        </div>
    );
}
