/**
 * SI
 */

"use client";

import s from "./kart.module.css";
import { useEffect, useRef, useState } from "react";
import axios from "axios";
import Map from "ol/Map";
import View from "ol/View";
import TileLayer from "ol/layer/Tile";
import OSM from "ol/source/OSM";
import { fromLonLat } from "ol/proj";
import VectorLayer from "ol/layer/Vector";
import VectorSource from "ol/source/Vector";
import Feature from "ol/Feature";
import Point from "ol/geom/Point";
import Style from "ol/style/Style";
import Icon from "ol/style/Icon";
import { click } from "ol/events/condition"; // håndtere klikk på kartting
import Select from "ol/interaction/Select"; //for å velge kartobjekt

import Infoboks from "./components/Infoboks";
import Søkeboks from "./components/Søkeboks";

export default function KartPage() {

  // får tilgang til variabler i .env
  const BASE_URL = process.env.NEXT_PUBLIC_DATABASE_URL;
  

  const mapRef = useRef(null);
  const [valgtBane, setValgtBane] = useState(null); //holder på det som skal sendes til Søkeboks når markør trykkes på.
  const [baner, setBaner] = useState([]); //til å legge baner fra API i.
  const [markerSource] = useState(new VectorSource()); //lagrer geografiske objekter som vektorer. Kan legge features i den (markørene i dette tilfellet)
  const [lat, setLat] = useState(59.413006); //brukerposisjon, default er satt midt i bøgata
  const [lon, setLon] = useState(9.069477);
  const [hooverId, setHooverId] = useState(null);

  useEffect(() => {
    fetchBaner();
    lagKart();
    hentPosisjon();
  }, []);

  useEffect(() =>{
    tegnMarkører();
  }, [baner, hooverId]);

  /**
   * Lager map og legger lytter på
   * @returns cleanup ved unmounting
   */
  const lagKart = () => {
    if (!mapRef.current) return; // Sikre at div-en er lastet

    //henta fra: https://openlayers.org/doc/tutorials/concepts.html
    const map = new Map({
      target: mapRef.current, //kart skal vises i html når det refereres til mapRef
      controls: [], //legg til eventuelt
      layers: [
        new TileLayer({ //kartbilder/tiles. Etter behov(kun det som er på skjermen, men det er ikke så viktig)
          source: new OSM(), //bruke openstreetmap sine tiles
        }),
      ],
      //ENDRE VERDIER I ENDELIG VERSJON
      view: new View({ //view når siden åpnes
        center: fromLonLat([9, 59.4]), // Koordinater i EPSG:3857 (fromLonLat konverterer fra 3857 til 4326 trur eg? var visst no forskjell der)
        zoom: 6,
      }),
    });

    const vectorLayer = new VectorLayer({ //vektorlag (dette kommer oppå selve kartet) som viser markørene i markerSource
      source: markerSource,
    });
    map.addLayer(vectorLayer); //legger laget oppå

    const selectClick = new Select({ //lytter etter klikk på kartobjekter
      condition: click, //lytter kun etter vanlig klikk
      style: null, //gjør at markøren ikke endrer seg når den klikkes på
    });

    //god hjelp fra chat her.
    selectClick.on("select", (e) => {
      const selectedFeature = e.selected[0]; //markøren som klikkes legges i e.selected[0]
      if (selectedFeature) { //hvis markør klikkes(mao. ikke tomt område)
        const baneData = { //selecterFeatur er markørobjektet til ol, så et nytt baneobjekt må opprettes
          _id: selectedFeature.get("_id"),
          navn: selectedFeature.get("navn"),
          startLat: selectedFeature.get("startLat"),
          startLon: selectedFeature.get("startLon"),
          status: selectedFeature.get("status"),
          antallHull: selectedFeature.get("antallHull"),
          //baneAnnonsering: selectedFeature.get("baneAnnonsering"),
          rating: selectedFeature.get("rating"),
          besøk: selectedFeature.get("besøk"),
          fylke: selectedFeature.get("fylke"),
          kommune: selectedFeature.get("kommune"),
          vanskelighetsgrad: selectedFeature.get("vanskelighetsgrad"),
        }
        setValgtBane( baneData );
        console.log(baneData);
      }
      else {
        setValgtBane(null);
      }
    });

    map.addInteraction(selectClick); //legge til slik at kart oppfatter interaksjoner.

    return () => map.setTarget(null); // Cleanup når komponenten unmountes. 
    // chatgpts ord: Denne funksjonen sørger for å rydde opp når komponenten fjernes fra DOM-en. 
    // Den fjerner kartet fra mapRef ved å sette map.setTarget(null), noe som unngår minnelekkasjer.
  }

  /**
   * henter brukerposisjon for å regne ut avstand i Søkeboks
   */
  const hentPosisjon = () => { 
    //hente brukerposisjon, NB! hentet fra chat:
    // Sjekk om Geolocation API er tilgjengelig, veit ikkje håffår den ville det?
    if ("geolocation" in navigator) {
      navigator.geolocation.getCurrentPosition(
          (position) => {
              // Når posisjonen er hentet, sett lat og lon i state
              setLat(position.coords.latitude);
              setLon(position.coords.longitude);
              console.log(position.coords.latitude);
              console.log(position.coords.longitude)
          },
          (error) => {
              console.error("Feil med å hente posisjonen: ", error);
          }
      );
    } else {
        console.error("Geolocation ikke støttet av nettleseren");
    }

  }

  /**
   * henter baner fra API for å plassere ut på kart
   */
  const fetchBaner = async() => {
    try {
      const response = await axios.get(`${BASE_URL}/baner/`);
      setBaner(response.data);
    } catch (error) {
      console.error('Feil i fetchBaner(når man trykker på kart)')
    }
  }

  /**
   * legger icons på features i kartet
   */
  const tegnMarkører = () => {
    markerSource.clear(); //?? fjern gamle markører før nye legges til sier chat

    let marker = null;
    baner.forEach(markerData => {
        if (!markerData.hull?.[0] && !markerData.hull?.[0]) return; //sjekk som gjør det mulig å ha bane uten hull, men den vises ikke på kart, kun i søk
        
        marker = new Feature({ //feature er et geografisk objekt, new Point er et punkt.
          //bruk lon og lat til start på første hull
          geometry: new Point(fromLonLat([markerData.hull?.[0].startLon, markerData.hull?.[0].startLat])),//konverting igjen til epsg:3857 (navnet er uviktig, men det er kartprojeksjonen brukt av open layers)
        });
        //Spørsmål til meg sjølv: bedre å bare sende id og hente på ny fra api i Infoboks? Litt enklere kode ialfall
        marker.set("navn", markerData.navn);
        marker.set("startLat", markerData.hull[0].startLat);
        marker.set("startLon", markerData.hull[0].startLon);
        marker.set("status", markerData.status);
        marker.set("antallHull", markerData.hull.length);
        //marker.set("baneAnnonsering", markerData.baneAnnonsering);
        marker.set("rating", markerData.rating);
        marker.set("_id", markerData._id); 
        marker.set("besøk", markerData.besøk);
        marker.set("fylke", markerData.fylke);
        marker.set("kommune", markerData.kommune);
        marker.set("vanskelighetsgrad", markerData.vanskelighetsgrad);

        let ikon = "/spillikon/hull.png";
        if (hooverId == markerData._id){
          ikon = "/spillikon/kurv_rød.png";
        }

        //legge til markørikon
        marker.setStyle(
            new Style({
                image: new Icon({
                    src: ikon,
                    anchor: [0.5, 1],
                    scale: 0.05,
                })
            })
        );

        //legg markør i VectorSource, slik at den blir tilgjengelig for kartet på ett vis
        markerSource.addFeature(marker);
      
    });
  }

  return (
    <>
      <Søkeboks 
        brukerLon = {lon}
        brukerLat = {lat}
        setHooverId = {setHooverId}/>
      {valgtBane && <div className={s.InfoboksIKartPlassering}>
                      <div className={s.Infoboks}>
                        <Infoboks
                          _id = {valgtBane._id}
                          navn =  {valgtBane.navn}
                          status = {valgtBane.status}
                          rating = {valgtBane.rating}
                          antallHull = {valgtBane.antallHull}
                          besøk = {valgtBane.besøk}
                          fylke = {valgtBane.fylke}
                          kommune = {valgtBane.kommune}
                          vanskelighetsgrad = {valgtBane.vanskelighetsgrad}
                          setHooverId = {setHooverId}/>
                      </div>
                    </div>}
      <div ref={mapRef} style={{ width: "100%", height: "100vh" }} />
    </>
  );
}