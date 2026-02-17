/**
 * SI
 */

const mongoose = require('mongoose');
const Schema = mongoose.Schema;

const hullSchema = new Schema({
  hullNr: { type: Number },
  startLon: { type: Number },
  startLat: { type: Number },
  hullLon: { type: Number },
  hullLat: { type: Number },
  par: { type: Number }
});

const ratingSchema = new Schema({
  rating: { type: Number },
  brukerid: { type: String },
  kommentar: { type: String },
  brukernavn: { type: String },
  dato: { type: Date, required: true }
});


const BaneSchema = new Schema({
  navn: { type: String, required: true },
  status: { type: String, required: true },
  baneAnnonsering: { type: String, required: true },
  besøk: { type: Number },
  fylke: { type: String, required: true },
  kommune: { type: String, required: true },
  vanskelighetsgrad: { type: String, required: true },
  hull: [hullSchema],
  antHull: { type: Number },
  klubbid: { type: String, required: true },
  ratings: [ratingSchema],
  rating: { type: Number },
  ob: []
});

module.exports = mongoose.model('Bane', BaneSchema, 'bane');
