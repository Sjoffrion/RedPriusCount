const mongoose = require("mongoose");

const priusSchema = new mongoose.Schema({
   title: {
      type: String,
      required: true,
   },
   description: {
      type: String,
      required: false,
   },
   released: {
      type: Date,
      default: () => Date.now(),
      immutable: true,
   },
      file: {
      type: Buffer,
      immutable: true,
      required: true
   }
});

const Sighting = mongoose.model("Sighting", priusSchema, "redPrii");
module.exports = Sighting;
