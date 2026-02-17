// AM modell for klubb 
// AI hjelp med å dele ikke medelm nyheter og medlem nyheter ihver sin array
const mongoose = require('mongoose');

const KlubbSchema = new mongoose.Schema({
  klubbNavn: { type: String, required: true, unique: true }, // unik klubbnavn
  kommune: { type: String, required: true }, // klubbens lokasjon
  fylke: { type: String, required: true }, // klubbens fylke
  ikkeMedlemNyheter: [
    {
      id: { type: mongoose.Schema.Types.ObjectId, default: () => new mongoose.Types.ObjectId() }, // Unique ID for each entry
      mainText: { type: String, required: true }, // Main text for non-members
      subText: { type: String, required: false }, // Subtext for non-members
      dato: { type: Date, default: Date.now }, // Date of the news entry
    },
  ],
  medlemNyheter: [
    {
      id: { type: mongoose.Schema.Types.ObjectId, default: () => new mongoose.Types.ObjectId() }, // Unique ID for each entry
      mainText: { type: String, required: true }, // Main text for members
      subText: { type: String, required: false }, // Subtext for members
      dato: { type: Date, default: Date.now }, // Date of the news entry
    },
  ],
  // AM forlagring av PDF må vi lagre i 'binary data', dette er mulig
  //    ved å bruke Buffer i mongoose. Vi ønsker å lagre pdf i databasen.
  medlemInfoPDF: { type: Buffer, required: false }, // er ikke nødvendig

  pdfDocuments: [
    {
      filename: { type: String, required: true },
      data: { type: Buffer, required: true },
      uploadedAt: { type: Date, default: Date.now }
    }
  ],
  


});

module.exports = mongoose.model('Klubb', KlubbSchema, 'klubb');
