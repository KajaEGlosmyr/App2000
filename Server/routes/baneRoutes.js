/**
 * SI OBS HUSK TRYCATCH
 */

const express = require('express');
const Bane = require('../models/Bane');
const mongoose = require('mongoose');
const router = express.Router();

// SI CREATE
router.post('/', async (req, res) => {
  try{
    const bane = new Bane(req.body);
    await bane.save();
    res.json(bane);
  } catch (error) {
    console.error('Feil ved create av bane:', error);
    res.status(500).json({ error: 'Kunne ikke create bane.' });
  }
});

// SI READ (Hent alle baner)
router.get('/', async (req, res) => {
  try{
    const baner = await Bane.find();
    res.json(baner);
  } catch (error) {
    console.error('Feil ved get av bane:', error);
    res.status(500).json({ error: 'Kunne ikke get bane.' });
  }
});

// SI READ litt hjelp fra chat
router.get('/search', async (req, res) => {
  const søkeord = req.query.query; // henter det som står i /search?query=*

  try {
    const baner = await Bane
    .find({
      $or: [
        { navn: { $regex: søkeord, $options: 'i' } },
        { fylke: { $regex: søkeord, $options: 'i' } },
        { kommune: { $regex: søkeord, $options: 'i' } }
      ]
    });
    res.json(baner);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});


// AM og SI - Get bane med klubbid!
router.get('/klubbid', async (req, res) => {
  const søkeord = req.query.klubbid;
  try{
    const baner = await Bane.find({ klubbid: søkeord });
    res.json(baner);
  } catch (e){
    console.log(e);
  }
});



// SI SØK MED FILTRERING, SORTERING OG PAGIATION(eller hva det heter), insp fra: https://www.youtube.com/watch?v=zOI6W0DiYPc + chat hjelp
router.get('/sok', async (req, res) => {
  //http://localhost:5001/api/baner/sok?q=telemark&sort=naermest&lat=59.45934&lon=8.57208&page=0
  //FOR SORTERING
  const søkeord = req.query.q || ''; // henter det som står i /search?q=*
  const sorterPå = req.query.sort || 'naermest'; //sette ett eller annet default, funka ikke hvis ikke av en eller annen grunn
  const lat = parseFloat(req.query.lat);  // Sørg for at lat og lon er tall
  const lon = parseFloat(req.query.lon);

  //FOR FILTRERING
  const minHull = parseInt(req.query.minHull) || 0;
  const maxHull = parseInt(req.query.maxHull) || 100;
  //const vg = req.query.vg ? (Array.isArray(req.query.vg) ? req.query.vg : [req.query.vg]) : [];
  const vgE = req.query.vgE || '';
  const vgM = req.query.vgM || '';
  const vgU = req.query.vgU || '';

  //FOR PAGIERING
  const side = req.query.page || 0; //side 0 hvis ingenting er spesifisert i url
  const banerPrSide = 3;

  let sortering = {};
  if (sorterPå == 'rating')
    sortering = { rating: -1 }; //synkende på rating
  else if (sorterPå == 'hullSynkende')
    sortering = { antHull : -1 };
  else if (sorterPå == 'hullStigende')
    sortering = { antHull : 1 };
  else if (sorterPå == 'besok')
    sortering = { besøk : -1 };

  //mye knot og god hjelp fra chat på spørringa
  try {
    const baner = await Bane.aggregate([
      // Filtrer med søkeordet
      {
        $match: { //where
          $or: [  //ein av de betingelsene her, altså navn, fylke eller kommune inneholder søkeord
            { navn: { $regex: søkeord, $options: 'i' } }, //ikke case sensitiv
            { fylke: { $regex: søkeord, $options: 'i' } },
            { kommune: { $regex: søkeord, $options: 'i' } }
          ],
          antHull: { $gte: minHull, $lte: maxHull },
          vanskelighetsgrad: { $in: [vgE, vgM, vgU] }
        }
      },
      {
        $addFields: { // Legg til en ekstra field i API for søkingens skyld, trenger avstand til å sortere på.
          distance: { //kaller fielden distance
            $let: {
              vars: { //oppretter variabler, måtte vist ha denne for å kunne bruke lat og lon fra url
                lat1: lat,
                lon1: lon,
                lat2: { $arrayElemAt: ["$hull.startLat", 0] }, //verdi på startLat på første hullobjekt på banen
                lon2: { $arrayElemAt: ["$hull.startLon", 0] }
              },
              in: {
                $sqrt: { //rota av
                  $add: [ //summen av
                    { $pow: [{ $subtract: ["$$lat2", "$$lat1"] }, 2] }, //kvadratet av lat2 og lat1 i variablene over
                    { $pow: [{ $subtract: ["$$lon2", "$$lon1"] }, 2] }
                  ]
                }
              }
            }
          }
        }
      },
      {
        $sort: sorterPå === 'naermest' //hvis sorterPå er 'nærmest
          ? { distance: 1 }  //sorter på distance stigende, korteste avstand først
          : sortering  // eller bruk tidligere angitte sorteringer
      },
      {
        $skip: side * banerPrSide //hopper over angitt antall resultat
      },
      {
        $limit: banerPrSide //hvor mange resultat som skal vises
      }
    ]);

    res.json(baner);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// AM Hent alle baner for en gitt klubbId (OBS! må ligge før /:id!)
router.get('/:klubbId', async (req, res) => {
  const { klubbId } = req.params;

  try {
    const baner = await Bane.find({ klubbid: klubbId });
    res.json(baner);
  } catch (error) {
    console.error('Feil ved henting av baner for klubbId:', error);
    res.status(500).json({ error: 'Kunne ikke hente baner for valgt klubb.' });
  }
});

// SI GET på ID hjelp fra chat. OBS! den her må stå under get på search hvis ikke blir det get på id med søkeord
router.get('/baneid/:id', async (req, res) => {
  const { id } = req.params;

  // Sjekk om ID-en er gyldig
  if (!mongoose.Types.ObjectId.isValid(id)) {
    return res.status(400).json({ error: 'Invalid ObjectId' });
  }

  try {
    const bane = await Bane.findById(id);
    if (!bane) {
      return res.status(404).json({ error: 'Bane not found' });
    }
    res.json(bane);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});


// SI UPDATE
router.put('/:id', async (req, res) => {
  try{
    const bane = await Bane.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json(bane);
  } catch (error) {
    console.error('Feil ved update av bane:', error);
    res.status(500).json({ error: 'Kunne ikke update bane.' });
  }
});

// SI DELETE
router.delete('/:id', async (req, res) => {
  try{
    await Bane.findByIdAndDelete(req.params.id);
    res.json({ message: 'Bane deleted' });
  } catch (error) {
    console.error('Error fetching baner:', error);
    res.status(500).json({ message: 'Kunne ikke slette baner' });
  }
});

// SI Slett alt
router.delete('/', async (req, res) => {
  try{
    const baner = await Bane.deleteMany({});
    res.status(200).json("baner er slettet");
  } catch (error) {
    console.error('Error fetching baner:', error);
    res.status(500).json({ message: 'Kunne ikke slette baner' });
  }
})


module.exports = router;
