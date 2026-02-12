const mongoose = require("mongoose");

const eventSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    image: { type: String }, // base64 image
    // description: { type: String, required: true },
    eventDate: { type: String, required: true },
    location: { type: String, required: true },

    instituteDomain: {
      type: String,
      required: true,
      index: true,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Event", eventSchema);
