/**
 * SI
 */

'use client';

import s from './baneeditor.module.css'
import { useEffect, useRef, useState, useContext } from "react";
import { BrukerContext } from '@/app/context/BrukerProvider';
import { useRouter } from 'next/compat/router'; // Bruk compat-router for Pages Directory
import axios from "axios";
import { useSearchParams } from 'next/navigation';
import Map from "ol/Map";
import View from "ol/View";
import TileLayer from "ol/layer/Tile";
import { OSM } from 'ol/source';
import { fromLonLat, toLonLat } from "ol/proj";
import VectorLayer from "ol/layer/Vector";
import VectorSource from "ol/source/Vector";
import Feature from "ol/Feature";
import { Style, Icon, Text, Fill, Stroke } from "ol/style";
import { LineString, Point, Polygon } from 'ol/geom';
import XYZ from 'ol/source/XYZ';
import Editor from "./components/Editor";
import { nyVarsel } from './../../varsel/varsel.jsx';
import Modify from 'ol/interaction/Modify';
import { defaults as defaultInteractions } from 'ol/interaction';
import Draw from 'ol/interaction/Draw';
import Select from "ol/interaction/Select";
import { click } from "ol/events/condition";

import { Suspense } from 'react';
import URLParams from '../components/URLParams';

/**
 * SI editor for å plassere ut hull i bane. generell baneinfo endres av admin på baneside, bane puttes også andre steder
 * ganske lik spill/page.jsx med noen små endringer
 * page tar seg stort sett av api og kart, logikk utenom det ligger i komponenter
 * @returns 
 */
export default function Baneeditor() {

    const BASE_URL = process.env.NEXT_PUBLIC_DATABASE_URL;

    const mapRef = useRef(null);
    const viewRef = useRef(null);

    const [bane, setBane] = useState('');
    const [polygonSource] = useState(new VectorSource()); //holde på ob-data
    const [markerSource] = useState(new VectorSource()); //holde på hull og tee data og slikt.
    const [id, setId] = useState(''); //Id fra url skal plasseres her
    const [lat, setLat] = useState(59.413006); //markere brukerposisjon, default bøgata
    const [lon, setLon] = useState(9.069477); //markere brukerposisjon
    const [brukerMelding, setBrukerMelding] = useState([]); //melding til bruker, i hovedsak når det ikke er gps-signal
    const [hullNr, setHullNr] = useState(1); //dafault 1
    const [fantPos, setFantPos] = useState(false);
    const [klartForKart, setKlartForKart] = useState(false);
    const [ob, setOb] = useState(null);
    const context = useContext(BrukerContext);
    const [slettPolygon, setSlettPolygon] = useState(false);
    const [selectClick, setSelectClick] = useState(null);
    const [map, setMap] = useState(null);
    const [modify, setModify] = useState(null);
    const [ikkeIBruk, setIkkeIBruk] = useState(false); //kun fordi et element trenger en ekstra parameter/atributt
    

    useEffect(() => {
        hentBaneFraAPI();
    }, [id]);

    useEffect(() => {
        plasserFørsteNyBane();
        tegnBane(); //se om trengs
        tegnOb();
        console.log(bane.ob)
    }, [bane]);

    useEffect(() => {
        flyttViewTilTee();
        tegnBane();
    }, [hullNr]);

    useEffect(() => {
        følgBrukerposisjon();
    }, []);

    useEffect(() => {
        slettOb();
        endreOb();
    }, [map]);
    

    useEffect(() => {
        slettOb();
    }, [slettPolygon]);


    useEffect(() => {
        lagKart();
    }, [klartForKart]);

    /**
     * SI hvis banen ikke hadde hull plasseres denne automatisk, enten på lokasjon eller på default lokasjon.
     */
    const plasserFørsteNyBane = () => {
        if(bane?.hull?.length === 0){
            let hjelp = {...bane};
            hjelp.hull[0] = {
                hullNr: 1,
                par: 1,
                startLon: lon,
                startLat: lat,
                hullLon: lon,
                hullLat: lat
            }
            setBane(hjelp);
            setHullNr(1);
        }
    }

    /**
     * SI samme som i spill/page.jsx med små modifikasjoner, henter et baneobjekt
     */
    const hentBaneFraAPI = () => {
        if(id){
            const fetchBane = async () => {
                try {
                    const response = await axios.get(`${BASE_URL}/baner/baneid/${id}`);
                    setBane(response.data);
                    if (response.data.hull.length > 0)
                        setHullNr(response.data.hull.length); //setter hullnr til siste hull så fort banen hentes og hvis banen har hull
                    setKlartForKart(true);
                } catch (error) {
                    console.error('Feil i fetchBaner)');
                }
            }
            fetchBane();
        }
    }

    /**
     * SI samme som i spill/page.jsx. lager kartet med views og layers
     * @returns cleanup
     */
    const lagKart = () => {
        if (!mapRef.current || !bane ) return; // Sikre at div-en er lastet og at bane har verdi
        let viewLon = lat;
        let viewLat = lon;

        //sjekk om bane ikke har hull sett til posisjon(om den er funnet), eller default(bøgata)
        if(bane.hull && bane.hull.length > 0){
            viewLon = bane?.hull?.[bane.hull.length-1].startLon;
            viewLat = bane?.hull?.[bane.hull.length-1].startLat;
        }

        const view = new View({ //view når siden åpnes //fromlonlat konverterer for verdier som visst nok er bra for kartvisning.
            center: fromLonLat([viewLon, viewLat]), // Koordinater i EPSG:3857 (fromLonLat konverterer fra 3857 til 4326 trur eg? var visst no forskjell der)
            zoom: 18,
            maxZoom: 20,
        })
        
        viewRef.current = view;

        //henta fra: https://openlayers.org/doc/tutorials/concepts.html
        const mapHjelp = new Map({
        target: mapRef.current, //kart skal vises i html når det refereres til mapRef
        controls: [],
        layers: [
            new TileLayer({
                source: new XYZ({
                    url: 'https://mt1.google.com/vt/lyrs=s&x={x}&y={y}&z={z}', //Google sine kartbilder
                }),
            }),
            new VectorLayer({ //vektorlag (dette kommer oppå selve kartet) som viser markørene i markerSource
                source: markerSource,
            }),
            new VectorLayer({
                source: polygonSource
            }),
        ],
        view: view
        });

        setMap(mapHjelp);

        setSelectClick(new Select({ //lytter etter klikk på kartobjekter
            condition: click, //lytter kun etter vanlig klikk
            style: null, //gjør at markøren ikke endrer seg når den klikkes på
        }));
        

        //setter polygonSource mulig å endre på
        setModify(new Modify({
            source: polygonSource, // Kilde for geometriendringer
        }));

        //Eventlistener på polygon, fått fra chat. ble mye kluss med konvertering her, men konvertering er igrunnen ikke vits i
        

        return () => map.setTarget(null); // Cleanup når komponenten unmountes. 
        // chatgpts ord: Denne funksjonen sørger for å rydde opp når komponenten fjernes fra DOM-en. 
        // Den fjerner kartet fra mapRef ved å sette map.setTarget(null), noe som unngår minnelekkasjer.
    }

    /**
     * SI Endred ob-område når man drar i det, kode er ikke fra chatGPT, men spørsmål og veiledning fra chatGPT hjalp stort her
     */
    const endreOb = () => {
        if(modify){
            modify.on('modifyend', function(event){
                const features = polygonSource.getFeatures(); //henter alle features i polygonSource

                const hjelp = [];

                if(features.length > 0){

                    for (let i = features.length - 1; i >= 0; i--) {
                        hjelp[i] = features[i].getGeometry().getCoordinates(); //henter ein og ein feature, hjelp[i] er på format: [[]]
                        console.log(features[i].getGeometry().getCoordinates())

                        for (let y = hjelp[i].length - 1; y >= 0; y--){ //masse nøsta arrays for å komme ned til koordniater
                            
                            for (let x = hjelp[i][y].length - 2; x >= 0; x--){

                                //hvis to punkt nærmere enn viss avstand (ca.2-3 meter eller no), i ol sitt format, så blir det ett punkt
                                if (Math.abs(hjelp[i][y][x][0] - hjelp[i][y][x+1][0]) < 3 && 
                                    Math.abs(hjelp[i][y][x][1] - hjelp[i][y][x+1][1]) < 3){
                                        hjelp[i][y].splice(x + 1, 1);
                                    }
                            }
                            
                            hjelp[i][y][hjelp[i][y].length - 1] = hjelp[i][y][0]; //sette siste koordinat lik siste
                        }

                        features[i].getGeometry().setCoordinates(hjelp[i]); //setter nye koordinater i features
                    }

                    setBane(prevState => ({
                        ...prevState,  // Behold alle tidligere verdier i objektet
                        ob: hjelp
                    }));
                }
            });
            map.addInteraction(modify);
        }
    }

    /**
     * SI sletter ob-området som klikkes på hvis slettPolygon knapp er aktivert
     */
    const slettOb = () => {
        const slett = (e) => {
            console.log(slettPolygon);
            const selectedFeature = e.selected[0]; //markøren som klikkes legges i e.selected[0]
            if (selectedFeature && slettPolygon){ //&& slettPolygon === true) {
                console.log(selectedFeature.get('i'))
                const indeks = selectedFeature.get('i')
                const hjelp = [...bane.ob];
                //hjelp.splice(indeks, 1);
                hjelp[indeks] = []; //ila økten blir polygon man fjerner til romme arrays for å ikke klusse til indekser
                setBane(prevState => ({
                    ...prevState, 
                    ob: hjelp
                }));
                setSlettPolygon(false);
            }
        }
        //slett når polygon trykkes på
        if(selectClick && slettPolygon){
            selectClick.on("select", slett);
            map.addInteraction(selectClick);
        }
        else if (selectClick && !slettPolygon){ //ikke mulig å trykke når ikke slettpolygon er av
            selectClick.un('select', slett);
            map.removeInteraction(selectClick);
        }
    }

    /**
     * SI samme som i spill/page.jsx
     * @returns 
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
                    setFantPos(true);
                    //console.log('fantpos')
                },
                (error) => {
                    console.error("Feil med å hente posisjonen: ", error);
                    setBrukerMelding('finner ikke posisjon');
                    setFantPos(false);
                    //console.log('fantikkepos')
                },
                {
                    enableHighAccuracy: true, // For bedre nøyaktighet
                    timeout: 10000, // Maks ventetid på posisjon før den gir feilmelding
                    maximumAge: 0, // Hent alltid en ny posisjon (ikke cache) ??????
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
     * flytter view til gps-posisjon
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
     * SI samme som i spill/page.jsx med små modifikasjoner
     */
    const flyttViewTilTee = () => {
        bane?.hull?.forEach((o) => {
            if (o.hullNr == hullNr){
                if(viewRef.current){
                viewRef.current.animate({
                    center: fromLonLat([o.startLon, o.startLat]),
                });
                return;
                }
            }
        })
    }

    /**
     * SI samme som i spill/page.jsx med små modifikasjoner
     */
    const flyttViewTilHull = () => {
        bane?.hull?.forEach((o) => {
            if (o.hullNr == hullNr){
                viewRef.current.animate({
                    center: fromLonLat([o.hullLon,o.hullLat]),
                });
                return;
            }
        })
    }

    /**
     * tegner features på kartet
     * @returns cleanup
     */
    const tegnBane = () => {
        //fjern markører før nye tegnes
        markerSource.clear();

        //legge til posisjonsmarkering
        if(fantPos){
            const posMarker = new Feature({
                geometry: new Point(fromLonLat([lon, lat])),
            });
            posMarker.setStyle(
                new Style({
                    image: new Icon({
                        src: "../spillikon/posisjon.png",
                        anchor: [0.5, 0.5],
                        scale: 0.1,
                    })
                })
            )
            markerSource.addFeature(posMarker);
        }

        if(!bane || !bane.hull || bane.hull.length == 0) return; //sjekk på om bane finnes.

        const i = hullNr-1;
        const startMarker = new Feature({
            geometry: new Point(fromLonLat([bane?.hull[i]?.startLon, bane?.hull[i]?.startLat])),//konverting igjen til epsg:3857 (navnet er uviktig, men det er kartprojeksjonen brukt av open layers)
        });
        const sluttMarker = new Feature({
            geometry: new Point(fromLonLat([bane?.hull[i]?.hullLon, bane?.hull[i]?.hullLat])),
        });
        const linje = new Feature({
            geometry: new LineString([
                fromLonLat([bane?.hull[i]?.startLon, bane.hull[i]?.startLat]),
                fromLonLat([bane?.hull[i]?.hullLon, bane.hull[i]?.hullLat]),
            ]),
        });

        //legge til markørikon
        startMarker.setStyle(
            new Style({
                image: new Icon({
                    src: "../spillikon/utslag.png",
                    anchor: [0.5, 0.5],
                    scale: 0.1,
                }),
            })
        );
        sluttMarker.setStyle(
            new Style({
                image: new Icon({
                    src: "../spillikon/hull.png",
                    anchor: [0.5, 1],
                    scale: 0.1,
                })
            })
        );

        linje.setStyle(
            new Style({
            stroke: new Stroke({
                color: 'rgba(119, 198, 255, 0.3)', // Linjefarge
                width: 10, // Linjens bredde
            }),
            })
        );

        markerSource.addFeature(linje);
        markerSource.addFeature(startMarker);
        markerSource.addFeature(sluttMarker);
    }

    /**
     * tegner ob områder på kart
     * @returns cleanup
     */
    const tegnOb = () => {

        polygonSource.clear();

        if (!bane.ob) return;

        bane.ob.forEach((e, i) => {

           e.forEach((o) =>{ 
            const polygon = new Feature({
                geometry: new Polygon([o.map(coord => ([coord[0], coord[1]]))]) //konverterer til rett koordinatformat
            })

            polygon.set('i', i);

            polygon.setStyle(
                new Style({
                    fill: new Fill({
                        color: 'rgba(255, 0, 0, 0.3)'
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
     * Oppdaterer bane når man trykker lagre
     */
    const updateBane = async() => {
        
        const nyOb = bane?.ob?.filter(o => o.length > 0);

        try{
            const response = await axios.put(`${BASE_URL}/baner/${id}`, {
                hull: bane.hull,
                antHull: bane.antHull,
                ob: nyOb
            });
            console.log("bane oppdatert: ", response.data);
            nyVarsel({  varsler_id: id,
                        overskrift: bane.navn,
                        route: `/baner?_id=${id}`,
                        tekst: 'Baneoppsettet er endret',
                    })
        } catch (e) {
            console.error('feil ved oppdatering av spill:', e);
        }
    }

    //OBS VIKTIG Å IKKE KUNNE SCROLLE PÅ SIDEN FOR Å PLASSERE UT TEE OG HULL FINT
    return(
        <>
            <Suspense fallback={<div>Laster parametere...</div>}> {/* suspense forteller at dette må være lastet før den fortsetter */}
                <URLParams setId={setId} setNyBane={setIkkeIBruk}/>
            </Suspense>
            <button className = {s.finnPosKnapp} onClick={finnPos}>
                <img src="../../spillikon/posisjon.png" alt="posisjonsikon" className={s.posisjonsikon}/>
            </button>
            { context?.bruker?._id != null && context?.bruker?.brukerType == "admin" && context?.bruker?.klubbid == bane.klubbid && <div>
                <Editor bane = {bane}
                        setBane = {setBane}
                        hullNr = {hullNr}
                        setHullNr = {setHullNr}
                        flyttViewTilTee = {flyttViewTilTee}
                        flyttViewTilHull = {flyttViewTilHull}
                        lon = {lon}
                        lat = {lat} 
                        markerSource = {markerSource}
                        tegnBane = {tegnBane}
                        viewRef = {viewRef}
                        updateBane={updateBane}
                        slettPolygon={slettPolygon}
                        setSlettPolygon={setSlettPolygon}/>
                <div className={s.kartbeholder}>
                    <div ref={mapRef} className={s.kart}/>
                </div>
                <h2>{brukerMelding}</h2>
            </div>}
            { !(context?.bruker?._id != null && context?.bruker?.brukerType == "admin" && context?.bruker?.klubbid == bane.klubbid) && <div>
                <h1>Kun administratorer av banens klubb kan endre banen</h1>
            </div>}
        </>
    )
}