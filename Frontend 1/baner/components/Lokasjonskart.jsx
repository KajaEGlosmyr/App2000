/**
 * SI viser kartoppsett på baneside
 */

import s from './../baner.module.css'
import { useState, useEffect, useRef, useContext } from 'react';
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
import { LineString, Point } from 'ol/geom';

const Lokasjonskart = ({bane}) => {

    const mapRef = useRef(null);
    const viewRef = useRef(null);
    const [markerSource] = useState(new VectorSource());

    useEffect(() => {
            lagKart();
            tegnBaner();
        }, [bane]);

    /**
     * omtrent samme som spill
     * @returns cleanup
     */
    const lagKart = () => {
        if (!mapRef.current || !bane) return; // Sikre at div-en er lastet og at bane har verdi

        const senter = Math.round(bane?.hull?.length/2 - 0.1); //plassere omtrent midt på (-0.1 gir indeks 0 hvis det er ett hull)

        const view = new View({ //view når siden åpnes
            center: fromLonLat([bane?.hull[senter]?.startLon, bane?.hull[senter]?.startLat-0.000300]), 
            zoom: 16,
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
            ],
            view: view
        });

        const vectorLayer = new VectorLayer({ //vektorlag (dette kommer oppå selve kartet) som viser markørene i markerSource
        source: markerSource,
        });
        map.addLayer(vectorLayer); //legger laget oppå kartet

        return () => map.setTarget(null); 
    }

    /**
     * Samme som spill omtrent, tegner kart features
     */
    const tegnBaner = () => {
        //fjern markører før nye tegnes
        markerSource.clear();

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

            linje.setStyle(
                new Style({
                stroke: new Stroke({
                    color: 'rgba(119, 198, 255, 0.8)', // Linjefarge
                    width: 10, // Linjens bredde
                }),
                })
            );
    
            //legg markør i VectorSource, slik at den blir tilgjengelig for kartet på ett vis
            markerSource.addFeature(linje);
            markerSource.addFeature(startMarker);
            markerSource.addFeature(sluttMarker);
        });
    }

    return (
        <>
            {bane?.hull?.length > 0 && <div    className={s.beholder} 
                    ref={mapRef} 
                    style={{ width: "100%", height: "400px", padding: '36px 0px 0px 0px'}}>
                <h2 className={s.overskrift}>Layout
                    <a  style={{position: 'absolute', right: '5px'}}
                        href={`https://www.google.com/maps?q=${bane?.hull[0]?.startLat},${bane?.hull[0]?.startLon}`}
                        target="_blank">
                        <i style={{fontSize: '12px'}}>Veibeskrivelse</i>
                        <img    src='/knappeikon/nytt_vindu.png' 
                                style={{width: '15px', height: 'auto', marginLeft: '3px'}}
                                alt='nytt vindu'></img>
                    </a>
                </h2>
            </div>}
        </>
    )
};

export default Lokasjonskart;