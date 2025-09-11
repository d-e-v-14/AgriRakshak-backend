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
