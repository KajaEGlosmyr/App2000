/**
 * SI
 * mellomvare av værdata. Yr eller met-inst elns krevde headers(identifisering), 
 * men det fikk jeg ikke sende gjennom nettleser via frontend, derfor mellomvare
 */

const express = require('express');
const axios = require('axios');
const router = express.Router();

router.get('/', async (req, res) => {
    const lat = req.query.lat;
    const lon = req.query.lon;

    if (!lat || !lon){
        return;
    }

    try {
        const met = await axios.get(`https://api.met.no/weatherapi/locationforecast/2.0/compact?lat=${lat}&lon=${lon}`, {
            headers: {'User-Agent': 'APP2000_G03_25 https://github.com/SiRoIv/APP2000_G03_25'} //identifikasjon som yr ville ha. Uten risikerte man å bli svartelista elns.
        });
        res.json(met.data);
    } catch (error){
        res.status(500).json({ error: error.message });
    }
})

module.exports = router;