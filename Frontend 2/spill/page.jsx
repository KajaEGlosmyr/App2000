/**
 * SI
 */

'use client'

import s from "./spill.module.css";
//det som bruker useRouter og useSearchParams er henta fra https://nextjs.org/docs/pages/api-reference/functions/use-router#the-nextcompatrouter-export
import { useState, useEffect, useRef, useContext } from 'react';
import { useRouter } from 'next/compat/router'; // Bruk compat-router for Pages Directory
import axios from "axios";
import { useSearchParams } from 'next/navigation';
import Map from "ol/Map";
import View from "ol/View";
import XYZ from 'ol/source/XYZ';
import TileLayer from "ol/layer/Tile";
import { OSM } from 'ol/source';
import { fromLonLat } from "ol/proj";
import VectorLayer from "ol/layer/Vector";
import VectorSource from "ol/source/Vector";
import Feature from "ol/Feature";
import { Style, Icon, Text, Fill, Stroke } from "ol/style";
import { LineString, Point, Polygon } from 'ol/geom';
import Spillvalgboks from './components/Spillvalgboks';
import Spillboks from './components/Spillboks';
import { BrukerContext } from '@/app/context/BrukerProvider';
import Link from 'next/link';

//AM Heroku oppdateringer: ⨯ useSearchParams() should be wrapped in a suspense boundary at page "/spill".
// https://nextjs.org/docs/messages/missing-suspense-with-csr-bailout
import { Suspense } from 'react';
import URLParams from './components/URLParams';

export default function SpillPage() {

    const BASE_URL = process.env.NEXT_PUBLIC_DATABASE_URL;
    

    const mapRef = useRef(null);
    const viewRef = useRef(null);
    const [markerSource] = useState(new VectorSource());
    const [polygonSource] = useState(new VectorSource());
    const [id, setId] = useState(null); //baneid fra url legges her, brukes siden til å hente bane fra api
    const [bane, setBane] = useState(''); //baneobjektet til banen hvor spillet foregår stå med en verdi som default for å kunne laste kartet, kanskje fjerne sjekk?
    const [lat, setLat] = useState(59.413006); //markere brukerposisjon, default bøgata
    const [lon, setLon] = useState(9.069477); //markere brukerposisjon
    const [hullNr, setHullNr] = useState(1); //ha kontroll på hvilken hull bruker er på
    const [spillPågår, setSpillPågår] = useState(false); //bestemmer komponenter som skal vises og hvilke data som skal inn i databasen
    const [visSpillboks, setVisSpillboks] = useState(false); //bestemmer om Spillboks skal vises
    const [spillNr, setSpillNr] = useState(null); //deles ut et løpende, eller bruker angir samme som annet pågående spill for å spille sammen
    const [brukerIDer, setBrukerIDer] = useState([]); //inneholder brukerid til eventuelle andre med samme spillNr.
    const [brukerMelding, setBrukerMelding] = useState(''); //melding til bruker, i hovedsak når det ikke er gps-signal
    const context = useContext(BrukerContext);


    useEffect(() => {
        hentBaneFraAPI();
    }, [id]);

    useEffect(() => {
        lagKart();
        tegnBaner();
        tegnOb();
    }, [bane]);

    useEffect(() => {
        følgBrukerposisjon();
    }, []);

    useEffect(() => {
        tegnBaner();
        flyttViewTilHullNr();
    },[hullNr]);

    /**
     * Get på bane-API med id i URL
     */
    const hentBaneFraAPI = () => {
        if(id){
            const fetchBane = async () => {
                try {
                    const response = await axios.get(`${BASE_URL}/baner/baneid/${id}`);
                    setBane(response.data);
                    console.log(response.data);
                } catch (error) {
                    console.error('Feil i fetchBaner)');
                }
            }
            fetchBane();
        }
    }
    
    /**
     * lager view og vector layer med markersource (hvor features kan legges)
     * @returns //cleanup
     */
    const lagKart = () => {
        if (!mapRef.current || !bane) return; // Sikre at div-en er lastet og at bane har verdi

        const view = new View({ //view når siden åpnes
            center: fromLonLat([bane?.hull?.[0].startLon, bane?.hull?.[0].startLat-0.000300]), // Koordinater i EPSG:3857 (fromLonLat konverterer fra 3857 til 4326 trur eg? var visst no forskjell der)
            zoom: 18,
            maxZoom: 20,
        })
        
        viewRef.current = view;

        //henta fra: https://openlayers.org/doc/tutorials/concepts.html
        const map = new Map({
        target: mapRef.current, //kart skal vises i html når det refereres til mapRef
        controls: [],
        layers: [
            new TileLayer({ //kartbilder/tiles. Etter behov(kun det som er på skjermen, men det er ikke så viktig)
            source: new OSM(), //bruke openstreetmap sine tiles
            }),
            new TileLayer({
                source: new XYZ({
                    url: 'https://mt1.google.com/vt/lyrs=s&x={x}&y={y}&z={z}', // ESRI World Imagery URL
                }),
            }),
            new VectorLayer({
                source: polygonSource
            }),
        ],
        view: view
        });

        const vectorLayer = new VectorLayer({ //vektorlag (dette kommer oppå selve kartet) som viser markørene i markerSource
        source: markerSource,
        });
        map.addLayer(vectorLayer); //legger laget oppå kartet

        return () => map.setTarget(null); // Cleanup når komponenten unmountes. 
        // chatgpts ord: Denne funksjonen sørger for å rydde opp når komponenten fjernes fra DOM-en. 
        // Den fjerner kartet fra mapRef ved å sette map.setTarget(null), noe som unngår minnelekkasjer.
    }
    
    /**
     * setter en watch på brukerposisjon, OBS: tror denne flytter posisjon kontinuerlig? gjør test på mobil!
     * @returns cleanup, slutte å følge posisjon når man går til annen side
     */
    const følgBrukerposisjon = () => {
        //hente brukerposisjon, NB! hentet fra chat:
        // Sjekk om Geolocation API er tilgjengelig, dvs. at nettleser støtter geolokasjon?
        if ("geolocation" in navigator) {
            const watch = navigator.geolocation.watchPosition(
                (position) => {
                    // Når posisjonen er hentet, sett lat og lon i state
                    setLat(position.coords.latitude);
                    setLon(position.coords.longitude);
                },
                (error) => {
                    console.error("Feil med å hente posisjonen: ", error);
                    setBrukerMelding('finner ikke posisjon');
                },
                {
                    enableHighAccuracy: true, // For bedre nøyaktighet
                    timeout: 10000, // Maks ventetid på posisjon før den gir feilmelding
                    maximumAge: 0, // Hent alltid en ny posisjon (ikke cache)
                }
            );
            return () => {
                navigator.geolocation.clearWatch(watch); 
            }

        } else {
            console.error("Geolocation ikke støttet av nettleseren");
        }
        watch();
    }

    /**
     * Tegner opp baner med tees, hull og linje mellom disse
     * linjen til hullnummer brukeren er på tegnes kraftigere
     */
    const tegnBaner = () => {
        //fjern markører før nye tegnes
        markerSource.clear();

        //legge til posisjonsmarkering
        const posMarker = new Feature({
            geometry: new Point(fromLonLat([lon, lat])),
        });
        posMarker.setStyle(
            new Style({
                image: new Icon({
                    src: "spillikon/posisjon.png",
                    anchor: [0.5, 0.5],
                    scale: 0.1,
                })
            })
        )
        markerSource.addFeature(posMarker);

        bane?.hull?.forEach((o) => {
            const startMarker = new Feature({
                geometry: new Point(fromLonLat([o.startLon, o.startLat])),//konverting igjen til epsg:3857 (navnet er uviktig, men det er kartprojeksjonen brukt av open layers)
            });
            const sluttMarker = new Feature({
                geometry: new Point(fromLonLat([o.hullLon, o.hullLat])),
            });
            const linje = new Feature({
                geometry: new LineString([
                    fromLonLat([o.startLon, o.startLat]),
                    fromLonLat([o.hullLon, o.hullLat]),
                ]),
            });

            //legge til markørikon
            startMarker.setStyle(
                new Style({
                    image: new Icon({
                        src: "spillikon/utslag.png",
                        anchor: [0.5, 0.5],
                        scale: 0.1,
                    }),
                    //OBS TRENGS DENNE???
                    text: new Text({
                        text: `${o.hullNr}`, // Teksten som skal vises
                        font: 'bold 20px Arial', // Fontstil
                        fill: new Fill({
                            color: 'black', // Tekstfargen
                        }),
                    }),
                })
            );
            sluttMarker.setStyle(
                new Style({
                    image: new Icon({
                        src: "spillikon/hull.png",
                        anchor: [0.5, 1],
                        scale: 0.1,
                    })
                })
            );
            let rgba = 'rgba(119, 198, 255, 0.3)';
            let linjebredde = 10;
            if (o.hullNr === hullNr){
                rgba = 'rgba(119, 198, 255, 0.7)'
                linjebredde = 12;
            }

            linje.setStyle(
                new Style({
                stroke: new Stroke({
                    color: rgba, // Linjefarge
                    width: linjebredde, // Linjens bredde
                }),
                })
            );
    
            //legg markør i VectorSource, slik at den blir tilgjengelig for kartet på ett vis
            markerSource.addFeature(linje);
            markerSource.addFeature(startMarker);
            markerSource.addFeature(sluttMarker);
        });
    }

    /**
     * Tegner ob områder
     * @returns cleanup
     */
    const tegnOb = () => {
        polygonSource.clear();

        if (!bane.ob) return;

        bane.ob.forEach((e) => {

           e.forEach((o) =>{ 
            const polygon = new Feature({
                geometry: new Polygon([o.map(coord => ([coord[0], coord[1]]))]) //konverterer til rett koordinatformat
            })

            polygon.setStyle(
                new Style({
                    fill: new Fill({
                        color: 'rgba(255, 0, 0, 0.1)'
                    }),
                    stroke: new Stroke({
                    color: 'rgba(255, 0, 0, 0.5)',
                    width: 2
                    })
                })
            )

            polygonSource.addFeature(polygon);
            });
        });
    }

    /**
     * Flytter view til brukerposisjon, benyttes på gps/posisjonsknapp
     */
    const finnPos = () => {
        if (viewRef.current){
            viewRef.current.animate({
                center: fromLonLat([lon,lat]),
                duration: 1000,
            });
        }
    }

    /**
     * Flytter view til hullnummerret
     */
    const flyttViewTilHullNr = () => {
        bane?.hull?.forEach((o) => {
            if (o.hullNr == hullNr){
                viewRef.current.animate({
                    center: fromLonLat([o.startLon,o.startLat-0.000300]), //flytt opp med noen meter gav bedre plassering
                });
                return;
            }
        })
    }

    return(
         
        <>
            <Suspense fallback={<div>Laster parametere...</div>}> {/* suspense forteller at dette må være lastet før den fortsetter */}
                <URLParams setId={setId} setSpillNr={setSpillNr} />
            </Suspense>
            {context?.bruker?._id != null && <div>
                <button className = {s.finnPosKnapp} onClick={finnPos}>
                    <img src="../../spillikon/posisjon.png" alt="posisjonsikon" className={s.posisjonsikon}/>
                </button>
                {visSpillboks == false && (<Spillvalgboks   setSpillPågår = {setSpillPågår}
                                                            spillNr = {spillNr}
                                                            setSpillNr = {setSpillNr}
                                                            bane = {bane}
                                                            setVisSpillboks = {setVisSpillboks}
                                                            brukerIDer = {brukerIDer}
                                                            setBrukerIDer = {setBrukerIDer}
                                        />)}
                {visSpillboks && (<Spillboks    spillPågår = {spillPågår}
                                                setSpillPågår = {setSpillPågår}
                                                hullNr = {hullNr}
                                                setHullNr = {setHullNr}
                                                bane = {bane}
                                                spillNr = {spillNr}
                                                setSpillNr = {setSpillNr}
                                                brukerIDer = {brukerIDer}
                                />)}
                <div ref={mapRef} style={{ width: "100%", height: "100vh" }} />
                <h2>{brukerMelding}</h2>
            </div>}
            {context?.bruker?._id == null && <div>
                <p><Link href="/profil/Login" style={{ textDecoration: 'underline' }}>Logg inn</Link> for å spille</p>
            </div>}
            </>
        
    );
}
