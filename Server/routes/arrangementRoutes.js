const express = require('express');
const Arrangementer = require('../models/Arrangementer');
const router = express.Router();

// POST route to create a new arrangement
router.post('/', async (req, res) => {
  try {
    const { bane, dato, hovedText, subText, klubb, spillNr } = req.body;

    const newArrangement = new Arrangementer({
      bane,
      dato: new Date(dato),
      hovedText,
      subText,
      klubb,
      spillNr
    });

    // Save to MongoDB
    await newArrangement.save();
    res.status(201).json(newArrangement);
  } catch (error) {
    console.error('Error creating Arrangementer:', error);
    res.status(500).json({ message: error.message });
  }
});

// GET route to fetch all arrangements
router.get('/', async (req, res) => {
  try {
    const arrangements = await Arrangementer.find(); // Fetch all arrangements from MongoDB
    res.status(200).json(arrangements); // Return the arrangements as JSON
  } catch (error) {
    console.error('Error fetching Arrangementer:', error);
    res.status(500).json({ message: 'Failed to fetch Arrangementer' });
  }
});

// Get en arrangement by id
router.get('/:id', async (req, res) => {
  const { id } = req.params;

  try {
    const arrangements = await Arrangementer.findById(id); // Exclude passwords
    if (!arrangements) {
      return res.status(404).json({ error: 'Arrangementer not found' });
    }
    res.status(200).json(arrangements);
  } catch (error) {
    console.error('Error fetching arrangements:', error);
    res.status(500).json({ message: 'Kunne ikke hente Arrangementer' });
  }
});

// Slett arransement KG
router.delete('/delete/:id', async (req, res) => {
  try {
    const deletedArrangement = await Arrangementer.findByIdAndDelete(req.params.id);
    if (!deletedArrangement) {
      return res.status(404).json({ message: "User not found" });
    }
    res.status(200).json({ message: "User deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});


module.exports = router;