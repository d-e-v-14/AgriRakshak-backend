import express from "express";
import multer from "multer";
import axios from "axios";
import FormData from "form-data";
import fs from "fs";

const router = express.Router();
const upload = multer({ dest: "uploads/" });

// ML prediction route
router.post("/predict", upload.single("file"), async (req, res) => {
  try {
    const formData = new FormData();
    formData.append("file", fs.createReadStream(req.file.path));

    const response = await axios.post("http://localhost:8000/predict", formData, {
      headers: formData.getHeaders(),
    });

    res.json(response.data);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Error communicating with ML model" });
  }
});
router.get("/commodities", async (req, res) => {
  try {
    const response = await axios.get("http://localhost:8001/commodities", { timeout: 10000 });
    res.json(response.data);
  } catch (err) {
    console.error("Error fetching commodities:", err.message);
    res.status(500).json({ error: "Error communicating with Market Price API" });
  }
});

router.get("/forecast", async (req, res) => {
  const { commodity, market, days } = req.query;

  if (!commodity || !market) {
    return res.status(400).json({ error: "Commodity and market are required" });
  }

  const forecastDays = days ? parseInt(days, 10) : 30;
  if (isNaN(forecastDays) || forecastDays < 7 || forecastDays > 90) {
    return res.status(400).json({ error: "Days must be a number between 7 and 90" });
  }

  try {
    const response = await axios.get("http://localhost:8001/forecast", {
      params: {
        commodity: commodity.trim(),
        market: market.trim(),
        days: forecastDays
      },
      paramsSerializer: params =>
        Object.entries(params)
              .map(([key, val]) => `${encodeURIComponent(key)}=${encodeURIComponent(val)}`)
              .join("&"),
      timeout: 15000,
    });

    res.send(response.data); 
  } catch (err) {
    console.error("Error fetching forecast:", err.message);
    res.status(500).json({ error: "Error communicating with Market Price API" });
  }
});

// Silo route
router.get("/silos", async (req, res) => {
  const { address, quantity } = req.query;
  const qty = parseFloat(quantity);

  if (!address || isNaN(qty)) {
    return res.status(400).json({ error: "Address and valid quantity are required" });
  }

  try {
    const response = await axios.get("http://localhost:4000/find_storages", {
      params: { address, quantity: qty },
      timeout: 10000,
    });

    res.status(response.status).json(response.data);
  } catch (err) {
    console.error("Error fetching silo data:", err.message);
    res.status(500).json({ error: "Error communicating with Cold Storage API" });
  }
});

export default router;
