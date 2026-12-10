import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import { getTrafficIncidents } from "./services/ltaService";
import { getTrafficCameras } from "./services/cameraService";
import { getTrafficSpeedBands } from "./services/trafficSpeedService";
import { searchLocation } from "./services/onemapService";

dotenv.config();

console.log("LTA KEY FOUND:", !!process.env.LTA_ACCOUNT_KEY);
console.log("LTA KEY LENGTH:", process.env.LTA_ACCOUNT_KEY?.length);

const app = express();

app.use(cors());

app.get("/", (_, res) => {
  res.send("SG RoadWatch API Running");
});

app.get("/api/incidents", async (_, res) => {
  try {
    const incidents = await getTrafficIncidents();

    res.json(incidents);
  } catch (error) {
    console.error(error);

    res.status(500).json({
      error: "Unable to load incidents",
    });
  }
});

app.get("/api/search", async (req, res) => {
  try {
    const q = req.query.q as string;

    const results = await searchLocation(q);

    res.json(results);
  } catch (error) {
    console.error(error);

    res.status(500).json({
      error: "Search failed",
    });
  }
});

app.get("/api/cameras", async (_, res) => {
  try {
    const cameras = await getTrafficCameras();

    console.log("CAMERA COUNT:", cameras.length);

    res.json(cameras);
  } catch (error) {
    console.error(error);

    res.status(500).json({
      error: "Unable to load cameras",
    });
  }
});



app.get("/api/traffic-speed", async (_, res) => {
  try {
    const speedBands = await getTrafficSpeedBands();

    res.json(speedBands);
  } catch (error) {
    console.error(error);

    res.status(500).json({
      error: "Unable to load traffic speeds",
    });
  }
});
const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});