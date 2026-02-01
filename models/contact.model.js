const mongoose = require("mongoose");

const contactSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    unique: true
  },
  description: {
    type: String,
    required: true,
  },
  button: {
    type: String,
    required: true,
  },
});

module.exports = mongoose.model("Contact", contactSchema);
