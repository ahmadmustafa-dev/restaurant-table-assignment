const mongoose = require("mongoose");

const tableSchema = new mongoose.Schema({
  tableNumber: {
    type: String,
    required: true,
    unique: true,
  },
  capacity: {
    type: Number,
    required: true,
  },
  status: {
    type: String,
    enum: ["Available", "Occupied", "Reserved", "Needs Cleaning"],
    default: "Available",
  },
  guestName: {
    type: String,
    default: "",
  },
  guestPhone: {
    type: String,
    default: "",
  },
});

module.exports = mongoose.model("Table", tableSchema);
