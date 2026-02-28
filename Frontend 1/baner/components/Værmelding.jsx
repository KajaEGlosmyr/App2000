/**
 * SI værelement fra yr api
 */

import s from './../baner.module.css'
import axios from "axios";
import { useEffect, useState } from "react";

const Værmelding = ({ bane }) => {

    const BASE_URL = process.env.NEXT_PUBLIC_DATABASE_URL; //føy på f.eks. lat=51.4&lon=9

    //https://api.met.no/doc/TermsOfService sier at man burde cache i backend, får gå ned på pri-lista trur eg.
    //OBS fant også ut: api, (eller met-int, eller yr elns) krever identifikasjon, men nettleser lar meg ikke sende det i fronten, derfor er det middleware
    //ikke mer enn 4 desimaler på lat og lon, var et ønske fra yr?
    //værsymbol henta fra: https://nrkno.github.io/yr-weather-symbols/

    const [værdata, setVærdata] = useState(null);

    /**
     * hentet fra yr sin github. De går sammen med bildenavna https://github.com/nrkno/yr-weather-symbols/blob/master/src/index.ts
     */
    const værkode = {
        clearsky_day: '01d',
        clearsky_night: '01n',
        clearsky_polartwilight: '01m',
        fair_day: '02d',
        fair_night: '02n',
        fair_polartwilight: '02m',
        partlycloudy_day: '03d',
        partlycloudy_night: '03n',
        partlycloudy_polartwilight: '03m',
        cloudy: '04',
        rainshowers_day: '05d',
        rainshowers_night: '05n',
        rainshowers_polartwilight: '05m',
        rainshowersandthunder_day: '06d',
        rainshowersandthunder_night: '06n',
        rainshowersandthunder_polartwilight: '06m',
        sleetshowers_day: '07d',
        sleetshowers_night: '07n',
        sleetshowers_polartwilight: '07m',
        snowshowers_day: '08d',
        snowshowers_night: '08n',
        snowshowers_polartwilight: '08m',
        rain: '09',
        heavyrain: '10',
        heavyrainandthunder: '11',
        sleet: '12',
        snow: '13',
        snowandthunder: '14',
        fog: '15',
        sleetshowersandthunder_day: '20d',
        sleetshowersandthunder_night: '20n',
        sleetshowersandthunder_polartwilight: '20m',
        snowshowersandthunder_day: '21d',
        snowshowersandthunder_night: '21n',
        snowshowersandthunder_polartwilight: '21m',
        rainandthunder: '22',
        sleetandthunder: '23',
        lightrainshowersandthunder_day: '24d',
        lightrainshowersandthunder_night: '24n',
        lightrainshowersandthunder_polartwilight: '24m',
        heavyrainshowersandthunder_day: '25d',
        heavyrainshowersandthunder_night: '25n',
        heavyrainshowersandthunder_polartwilight: '25m',
        lightssleetshowersandthunder_day: '26d',
        lightssleetshowersandthunder_night: '26n',
        lightssleetshowersandthunder_polartwilight: '26m',
        heavysleetshowersandthunder_day: '27d',
        heavysleetshowersandthunder_night: '27n',
        heavysleetshowersandthunder_polartwilight: '27m',
        lightssnowshowersandthunder_day: '28d',
        lightssnowshowersandthunder_night: '28n',
        lightssnowshowersandthunder_polartwilight: '28m',
        heavysnowshowersandthunder_day: '29d',
        heavysnowshowersandthunder_night: '29n',
        heavysnowshowersandthunder_polartwilight: '29m',
        lightrainandthunder: '30',
        lightsleetandthunder: '31',
        heavysleetandthunder: '32',
        lightsnowandthunder: '33',
        heavysnowandthunder: '34',
        lightrainshowers_day: '40d',
        lightrainshowers_night: '40n',
        lightrainshowers_polartwilight: '40m',
        heavyrainshowers_day: '41d',
        heavyrainshowers_night: '41n',
        heavyrainshowers_polartwilight: '41m',
        lightsleetshowers_day: '42d',
        lightsleetshowers_night: '42n',
        lightsleetshowers_polartwilight: '42m',
        heavysleetshowers_day: '43d',
        heavysleetshowers_night: '43n',
        heavysleetshowers_polartwilight: '43m',
        lightsnowshowers_day: '44d',
        lightsnowshowers_night: '44n',
        lightsnowshowers_polartwilight: '44m',
        heavysnowshowers_day: '45d',
        heavysnowshowers_night: '45n',
        heavysnowshowers_polartwilight: '45m',
        lightrain: '46',
        lightsleet: '47',
        heavysleet: '48',
        lightsnow: '49',
        heavysnow: '50',
      }

    useEffect(() => {
        hentVærdata();
    },[]);

    /**
     * henter værdata som backend henta fra yr-api.
     * kun nødvendig data legges så i en array som er litt lettere og håndtere senere (ialfall for min del.)
     */
    const hentVærdata = async() => {
        //yr krevde maks 4 desimaler, 1 bør være nøyaktig nok
        const avrLat = (bane?.hull[0]?.startLat.toFixed(1));
        const avrLon = (bane?.hull[0]?.startLon.toFixed(1));

        try {
            const res = await axios.get(`${BASE_URL}/met?lat=${avrLat}&lon=${avrLon}`);
            let hjelp = res.data
            let data = [];
            //7 neste timene, api-var litt tregt oppdater(viser vær som har vært) derfor +1 på hjelp index.
            for (let i = 0; i<6; i++){
                data[i] = {}
                data[i].ikon = hjelp.properties.timeseries[i+1].data.next_1_hours.summary.symbol_code; //for alt i html
                data[i].ikonKode = værkode[data[i].ikon];
                const tid = new Date(hjelp.properties.timeseries[i].time); //konverteres til date for å kunne bruke de neste metodene
                //litt hjelp fra chat på disse
                data[i].kl = tid.toLocaleTimeString().slice(0,5);
                data[i].dato = tid.toLocaleDateString('no-NO', {
                    day: '2-digit',
                    month: 'long', // "long" gir f.eks. 'mars' istedenfor 03
                  });
                data[i].temp = hjelp.properties.timeseries[i+1].data.instant.details.air_temperature;
                data[i].vind = hjelp.properties.timeseries[i+1].data.instant.details.wind_speed;
            }
            setVærdata(data);
        } catch (error) {
            console.error('Feil i henting av værdata')
        }
    }


    return (
        <>
            <div className={s.beholder}>
                {værdata && <h2 className={s.overskrift}>Været {værdata[1]?.dato}</h2>}
                {værdata?.map((e, index) => {
                    const ikonPath = 'værikon/' + e.ikonKode + '.png';
                    return(
                        <div className={s.værbeholder} 
                            key={index}>
                            <img className={s.værikon} src={ikonPath} alt={e.ikon}></img>
                            <p style={{fontSize: '13px'}}><b>{e.kl}</b></p>
                            <p style={{ color: e.temp > 0 ? 'red' : 'blue' }}><b>{e.temp}°</b></p>
                            <p style={{fontSize: '13px'}}>{e.vind}m/s</p>
                        </div>
                    );
                })}
                <p className={s.credit}>Værdata er hentet fra
                    <a  href='https://www.yr.no/nb' style={{textDecoration: 'underline'}}
                        target="_blank"> yr.no</a>
                </p>
            </div>
        </>
    )
};

export default Værmelding;