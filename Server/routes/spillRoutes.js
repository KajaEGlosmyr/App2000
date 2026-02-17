const express = require('express');
const Spill = require('../models/Spill');
const mongoose = require('mongoose');
const router = express.Router();

//SI post
router.post('/', async (req, res) => {
  try{
      const spill = new Spill(req.body);
      await spill.save();
      res.status(201).json(spill);    
    } catch (error) {
        console.error(error);
        res.status(400).json({error: 'feil under lagring av spill'});
    }
  });
  
//SI GET
router.get('/', async (req, res) => {
    try {
        const spill = await Spill.find();
        res.json(spill);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Feil under henting av spill' });
    }
});

//SI GET OBJEKTET MED HØYEST SPILLNUMMER
router.get('/siste', async (req, res) => {
    try {
        const spill = await Spill.find().sort({spillNr: -1}).limit(1);
        res.json(spill);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Feil under henting av siste spill' });
    }
});

//KK - GET alle spill for en spesifikk bruker
router.get('/bruker/:id', async (req, res) => {
  const { id } = req.params;
  
  if (!mongoose.Types.ObjectId.isValid(id)) {
    return res.status(400).json({ error: 'Ugyldig bruker-ID' });
  }
  else {
    try {
        const spill = await Spill.find({ brukerid: id });
        if (!spill || spill.length === 0) {
          return res.status(200).json([]);
        }
        res.json(spill);           
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Feil under henting av spill' });
    }  
  }  
});

//SI UPDATE
router.put('/:id', async (req, res) => {
  try{
    const spill = await Spill.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json(spill);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Feil under update av spill' });
}  
});


router.get('/search', async (req, res) => {
  const søkeord = req.query.query; // henter det som står i /search?query=*

  const søkeNr = Number(søkeord);

  try {
    const spill = await Spill.find({
      spillNr: søkeNr
    });
    res.json(spill);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// SI slett alt
router.delete('/', async (req, res) => {
  try{
    const spill = await Spill.deleteMany({});
    res.status(200).json("spill er slettet");
  } catch (error) {
    console.error('Error fetching spill:', error);
    res.status(500).json({ message: 'Kunne ikke slette spill' });
  }
})


module.exports = router;