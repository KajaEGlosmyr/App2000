const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
require('dotenv').config();

const app = express();
app.use(express.json());

// KG
app.use(cors({
  origin: '*',
  methods: ['GET', 'POST', 'PUT', 'DELETE'], 
  credentials: true,
  "optionsSuccessStatus": 204
}));

mongoose.connect(process.env.MONGODB_URI).then(() => console.log('MongoDB connected'))
  .catch(err => console.log(err));

// Importer ruter
const userRoutes = require('./routes/userRoutes');
app.use('/api/users', userRoutes);


const baneRoutes = require('./routes/baneRoutes');
app.use('/api/baner', baneRoutes);


const arrangementRoutes = require('./routes/arrangementRoutes');
app.use('/api/arrangements', arrangementRoutes);

const klubbRoutes = require('./routes/klubbRoutes');
app.use('/api/klubb', klubbRoutes);

const path = require('path');
app.use('/uploads', express.static(path.join(__dirname, 'uploads'))); //pdf

const spillRoutes = require('./routes/spillRoutes');
app.use('/api/spill', spillRoutes);

const metRoutes = require('./routes/metRoutes');
app.use('/api/met', metRoutes);

const varselRoutes = require('./routes/varselRoutes');
app.use('/api/varsel', varselRoutes);

const port = process.env.PORT || 5001;

app.listen(port, () => console.log( 'Server running on port 5001' ));
