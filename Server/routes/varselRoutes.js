/**
 * SI OBS HUSK TRY CATCH
 */

const express = require('express');
const Varsel = require('../models/Varsel');
const mongoose = require('mongoose');
const router = express.Router();

// SI CREATE
router.post('/', async (req, res) => {
  try{
    const varsel = new Varsel(req.body);
    await varsel.save();
    res.json(varsel);
  } catch (error) {
    console.error('Feil under post av varsler:', error);
    res.status(500).json({ message: 'Feil i server under post av varsel' });
  }
});

// SI READ (Hent alle varsler)
router.get('/', async (req, res) => {
  try{
    const varsel = await Varsel.find();
    res.json(varsel);
  } catch (error) {
    console.error('Feil under henting av varsler:', error);
    res.status(500).json({ message: 'Feil i server under henting av varsel' });
  }
});

// SI READ baner med varsler_id som er i brukerens varslinger array
router.get('/sok', async (req, res) => {
  try {
    const idString = req.query._id;

    if (!idString) {
      return res.status(400).json({ message: 'Ingen ID-er ble gitt' });
    }

    const liste = idString.split(',').filter(id => id); // Fjerner evt. tomme strenger

    if (liste.length === 0) {
      return res.status(400).json({ message: 'Listen med ID-er er tom' });
    }

    const varsler = await Varsel.find({ varsler_id: { $in: liste } })
                                .sort({ dato: -1 })
                                .limit(3);
    res.json(varsler);
  } catch (error) {
    console.error('Feil under henting av varsellist:', error);
    res.status(500).json({ message: 'Feil i server under henting av varsel' });
  }
});
 
// SI UPDATE
router.put('/:id', async (req, res) => {
  try{
    const varsel = await Varsel.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json(varsel);
  } catch (error) {
    console.error('Feil under update av varler:', error);
    res.status(500).json({ message: 'Feil i server under update av varsel' });
  }
});

// SI DELETE
router.delete('/:id', async (req, res) => {
  try{
    await Varsel.findByIdAndDelete(req.params.id);
    res.json({ message: 'Bane deleted' });
  } catch (error) {
    console.error('Feil under sletting av varsler:', error);
    res.status(500).json({ message: 'Feil i server under sletting av varsel' });
  }
});

// SI slett alle varsler
router.delete('/', async (req, res) => {
  try{
      const varsler = await Varsel.deleteMany({});
      res.status(200).json("varsler er slettet");
    } catch (error) {
      console.error('Error fetching varsler:', error);
      res.status(500).json({ message: 'Kunne ikke slette varsler' });
    }
})

module.exports = router;
