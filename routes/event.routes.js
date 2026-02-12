const express = require("express");
const router = express.Router();
const Event = require("../models/event");
const sharp = require("sharp");

/* ============== DOMAIN MIDDLEWARE ============== */
const domainMiddleware = (req, res, next) => {
  const domain = req.headers["x-domain"];
  if (!domain) return res.status(400).json({ message: "Domain missing" });
  req.domain = domain;
  next();
};

/* ============== IMAGE RESIZER ============== */
async function resizeBase64(base64String) {
  if (!base64String) return "";

  const buffer = Buffer.from(
    base64String.replace(/^data:image\/\w+;base64,/, ""),
    "base64"
  );

  const resized = await sharp(buffer)
    .resize(400, 300)
    .jpeg({ quality: 70 })
    .toBuffer();

  return `data:image/jpeg;base64,${resized.toString("base64")}`;
}

/* ============== GET ALL ============== */
router.get("/", domainMiddleware, async (req, res) => {
  try {
    const events = await Event.find({ instituteDomain: req.domain });
    res.json(events);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

/* ============== GET BY ID ============== */
router.get("/:id", domainMiddleware, async (req, res) => {
  try {
    const event = await Event.findOne({
      _id: req.params.id,
      instituteDomain: req.domain,
    });

    if (!event) return res.status(404).json({ message: "Event not found" });

    res.json(event);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

/* ============== POST ============== */
router.post("/", domainMiddleware, async (req, res) => {
  try {
    const { title, eventDate, location, imageBase64 } = req.body;

    const image = imageBase64 ? await resizeBase64(imageBase64) : "";

    const event = new Event({
      title,
    //   description,
      eventDate,
      location,
      image,
      instituteDomain: req.domain,
    });

    const saved = await event.save();
    res.status(201).json(saved);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

/* ============== PUT ============== */
router.put("/:id", domainMiddleware, async (req, res) => {
  try {
    const event = await Event.findOne({
      _id: req.params.id,
      instituteDomain: req.domain,
    });

    if (!event) return res.status(404).json({ message: "Event not found" });

    const { title, eventDate, location, imageBase64 } = req.body;

    event.title = title || event.title;
    // event.description = description || event.description;
    event.eventDate = eventDate || event.eventDate;
    event.location = location || event.location;

    if (imageBase64) {
      event.image = await resizeBase64(imageBase64);
    }

    const updated = await event.save();
    res.json(updated);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

/* ============== DELETE ============== */
router.delete("/:id", domainMiddleware, async (req, res) => {
  try {
    const event = await Event.findOne({
      _id: req.params.id,
      instituteDomain: req.domain,
    });

    if (!event) return res.status(404).json({ message: "Event not found" });

    await event.deleteOne();
    res.json({ message: "Event deleted successfully" });
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
});

module.exports = router;
