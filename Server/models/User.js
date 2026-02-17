// AM modell for brukerprofilen og KG
const mongoose = require('mongoose');

const UserSchema = new mongoose.Schema({
  username: { type: String, required: true },
  password: { type: String, required: true },
  firstName: { type: String},
  lastName: { type: String},
  valgtKlubb: { type: String},
  brukerType: {type: String},
  forrigeVarselid: {type: String},
  varslinger: [{type: String}]
});

module.exports = mongoose.model('User', UserSchema);

