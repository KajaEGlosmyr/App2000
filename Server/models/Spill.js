/**
 * SI
 */

const mongoose = require('mongoose');

const HullSchema = new mongoose.Schema({
    hullNr: { type: Number },
    par: { type: Number }
  });

const SpillSchema = new mongoose.Schema({
    baneid: { type: String },
    banenavn: {type: String },
    brukerid: { type: String },
    brukernavn: {type: String},
    spillNr: {type: Number},
    dato: { type: Date },
    spillPågår: {type: Boolean},
    hull: [HullSchema]
  });
  

module.exports = mongoose.model('Spill', SpillSchema, 'spill');
