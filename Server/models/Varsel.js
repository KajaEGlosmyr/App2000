/**
 * SI
 */

const mongoose = require('mongoose');

const VarselSchema = new mongoose.Schema({
    varsler_id: { type: String },
    overskrift: { type: String },
    route: { type: String },
    tekst: { type: String },
    dato: { type: Date },
  });
  

module.exports = mongoose.model('Varsel', VarselSchema, 'varsel');
