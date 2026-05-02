const express = require("express");
const mongoose = require("mongoose");
const shortid = require("shortid");
const os = require("os");
const Url = require("./models/url");
const app = express();
app.use(express.json());

mongoose.connect("mongodb://127.0.0.1:27017/url-shortener")
.then(() => console.log("MongoDB connected"))
.catch(err => console.log(err));

app.post("/shortUrl", async (req, res) => {
  const { url } = req.body;

  if (!url) {
    return res.status(400).json({ error: "URL is required" });
  }

  const shortId = shortid();

  await Url.create({
    shortId: shortId,
    redirectUrl: url,
    visitHistory: []
  });

  return res.json({
    shortUrl: `http://localhost:8000/${shortId}`
  });
});

app.get("/:shortid", async (req, res) => {
  const shortId = req.params.shortid;

  const entry = await Url.findOneAndUpdate(
    { shortId },
    {
      $push: {
        visitHistory: { timestamp: Date.now() }
      }
    }
  );

  if (!entry) {
    return res.status(404).send("URL not found");
  }

  res.redirect(entry.redirectUrl);
});


app.get("/serverinfo", (req, res) => {
  res.json({
    platform: os.platform(),
    uptime: os.uptime(),
    cpus: os.cpus().length,
    memory: {
      total: os.totalmem(),
      free: os.freemem()
    }
  });
});

app.listen(8000, () => console.log("Server running on port 8000"));