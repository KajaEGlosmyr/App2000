// AM  modell for arrangement
const mongoose = require('mongoose');

const ArrangementerSchema = new mongoose.Schema({
  bane: { type: String, required: true },
  dato: { type: Date, required: true },
  hovedText: { type: String, required: true },
  subText: { type: String, required: true },
  klubb: { type: String, required: true },
  spillNr: { type: Number, required: true }
});

module.exports = mongoose.model('Arrangement', ArrangementerSchema);

