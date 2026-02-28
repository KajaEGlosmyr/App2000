"use client";
// AM Hovedsiden til appen
import React from "react";
import Link from 'next/link';
import Header from "./components/header/page";
import "./styles/mainPage.css"; // Import the CSS file for styles
import Mellomrom from "./components/mellomromComp/page";
import { useContext } from "react"; 
import { BrukerContext } from "./context/BrukerProvider"; // Import the context
import { tilbakestillData } from "./components/tilbakestillData/tilbakestillData";



export default function Home() {

  const context = useContext(BrukerContext);


  return (
    <div>
        <div className="background-container">
        <img src="/images/aleksander-saks-vfjzfB7UsbA-unsplash.jpg" alt="Background" className="background-image" />
        </div>
        <Mellomrom />
        <div className="button-container">
        <button className="clean-button"><Link href="/kart">Finn baner</Link></button>
        </div> 
        <Mellomrom />
        
        <Mellomrom />
       
        <p>Knapp for sensor:</p>
        <button onClick={tilbakestillData}>Tilbakestill data</button>
    </div>
  );
}
