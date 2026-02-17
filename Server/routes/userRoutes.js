
const express = require('express');
const User = require('../models/User');
const router = express.Router();
const bcrypt = require('bcryptjs');
const mongoose = require('mongoose');


// Bruker registrering KG med bcrypt
router.post('/registrer', async (req, res) => {
  try {
    const { username, password, firstName, lastName, valgtKlubb, brukerType} = req.body;

    const existingUser = await User.findOne({ username });
    if (existingUser) {
      return res.status(400).json({ message: 'Brukernavn er allerede i bruk' });
    }
    const hashedPassword = await bcrypt.hash(password, 10);

    const newUser = new User({
      username,
      password: hashedPassword,
      firstName,
      lastName,
      valgtKlubb: valgtKlubb,
      brukerType, 
    });

    await newUser.save();
    
    const userData = {
      _id: newUser._id,
      username: newUser.username,
      firstName: newUser.firstName,
      lastName: newUser.lastName,
      valgtKlubb: newUser.valgtKlubb,
      varslinger: newUser.varslinger || [],
      forrigeVarselid: newUser.forrigeVarselid || null
    };

    res.status(201).json(userData);
  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({ message: 'Serverfeil under registrering' });
  }
});


// Bruker login KG med bcrypt
router.post('/login', async (req, res) => {
  try {
    const { username, password } = req.body;
    
    const user = await User.findOne({ username });
    if (!user) {
      return res.status(401).json({ message: 'Ugyldig brukernavn eller passord' });
    }
    
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ message: 'Ugyldig brukernavn eller passord' });
    }

    const userData = {
      _id: user._id,
      username: user.username,
      firstName: user.firstName,
      lastName: user.lastName,
      valgtKlubb: user.valgtKlubb,
      brukerType: user.brukerType,
      varslinger: user.varslinger || [],
      forrigeVarselid: user.forrigeVarselid || null
    };

    res.status(200).json(userData);
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ message: 'Serverfeil under innlogging' });
  }
});

//SI hent flere brukere på brukernavnsøk
router.get('/hentFlere', async (req, res) => {
  const brukernavn = req.query.brukernavn;

  try {
      const user = await User.find({
        username: { $regex: new RegExp(brukernavn, 'i') } //viser resultat som inneholder søkeord, ikke case-sensitiv
      }).select('-password');;
      res.json(user);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
});

// Get all users (for admin purposes)  
router.get('/', async (req, res) => {
  try {
    const users = await User.find({}, '-password'); 
    res.status(200).json(users);
  } catch (error) {
    console.error('Error fetching users:', error);
    res.status(500).json({ message: 'Kunne ikke hente brukere' });
  }
});

router.get('/:id', async (req, res) => {
  const { id } = req.params;

  if (!mongoose.Types.ObjectId.isValid(id)) {
    return res.status(400).json({ error: 'Invalid ObjectId' });
  }

  try {
    const user = await User.findById(id, '-password'); // Exclude passwords
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }
    res.status(200).json(user);
  } catch (error) {
    console.error('Error fetching user:', error);
    res.status(500).json({ message: 'Kunne ikke hente brukere' });
  }
});

// oppdater bruker KG
router.put('/putUser/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const updatedData = {
      username: req.body.username,
      firstName: req.body.firstName,
      lastName: req.body.lastName
    };
    
    const user = await User.findByIdAndUpdate(id, updatedData, { new: true });
    
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    
    // Ikke vise passord i responsen
    const userWithoutPassword = user.toObject();
    delete userWithoutPassword.password;
    
    res.status(200).json(userWithoutPassword);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Updater passord KG
router.put('/putPassord/:id', async (req, res) => {
  try {
    const {id} = req.params;
    const { password } = req.body;
    const hashedPassword = await bcrypt.hash(password, 10);
    
    const user = await User.findByIdAndUpdate(
      id, 
      { password: hashedPassword }, 
      { new: true });
    
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
  
    const userWithoutPassword = user.toObject();
    delete userWithoutPassword.password;
    
    res.status(200).json(userWithoutPassword);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// slett bruker KG
router.delete('/delete/:id', async (req, res) => {
  try {
    const deletedUser = await User.findByIdAndDelete(req.params.id);
    if (!deletedUser) {
      return res.status(404).json({ message: "User not found" });
    }
    res.status(200).json({ message: "User deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// PUT /users/:id
router.put('/users/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { brukerType } = req.body;

    
    const oppdatertBruker = await Bruker.findByIdAndUpdate(
      id,
      { brukerType },
      { new: true }
    );

    if (!oppdatertBruker) {
      return res.status(404).json({ message: 'Bruker ikke funnet' });
    }

    res.status(200).json(oppdatertBruker);
  } catch (error) {
    console.error('Feil ved oppdatering av bruker:', error);
    res.status(500).json({ message: 'Kunne ikke oppdatere bruker' });
  }
});




// SI UPDATE varslinginfo
router.put('/varsel/:id', async (req, res) => {
  const { id } = req.params;
  const { forrigeVarselid, varslinger } = req.body;

  // Sjekk om ID-en er gyldig
  if (!mongoose.Types.ObjectId.isValid(id)) {
    return res.status(400).json({ error: 'Invalid ObjectId' });
  }

  let data = {};
  if(forrigeVarselid && !varslinger){
    data = {forrigeVarselid: forrigeVarselid}
  }
  if(!forrigeVarselid && varslinger){
    data = {varslinger: varslinger}
  }
  if(forrigeVarselid && varslinger){
    data = {forrigeVarselid: forrigeVarselid, varslinger: varslinger}
  }

  try {
    const user = await User.findByIdAndUpdate(
      id,
      data,
      { new: true }
    );
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }
    res.json(user);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});


router.put('/putBrukertype/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const updatedData = {
      brukerType: req.body.brukertype,
    };
    
    const user = await User.findByIdAndUpdate(id, updatedData, { new: true });
    
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    
    res.status(200).json(user);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
})

router.put('/putValgtKlubb/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const updatedData = {
      valgtKlubb: req.body.valgtKlubb,
    };
     
    const user = await User.findByIdAndUpdate(id, updatedData, { new: true });
    
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    
    res.status(200).json(user);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
})

//SI slett alt
router.delete('/', async(req, res) => {
  try{
      const users = await User.deleteMany({});
      res.status(200).json("brukere er slettet");
    } catch (error) {
      console.error('Error fetching bruker:', error);
      res.status(500).json({ message: 'Kunne ikke slette Brukere' });
    }
})


module.exports = router;