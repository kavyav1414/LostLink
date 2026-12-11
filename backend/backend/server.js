
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
require("dotenv").config({ path: __dirname + "/.env" });

const Item = require("./models/Item");

const app = express();

app.use(cors());
app.use(express.json());

// Home route
app.get("/", (req, res) => {
  res.send("LostLink Backend is Running!");
});

// Get all lost and found items
app.get("/api/items", async (req, res) => {
  console.log("GET /api/items called");
  console.log("Connection state:", mongoose.connection.readyState);
  console.log("Database:", mongoose.connection.name);

  try {
    const items = await Item.find().sort({ createdAt: -1 });

    console.log("Items fetched:", items.length);
    res.json(items);
  } catch (error) {
    console.log("FETCH ERROR:", error.message);
    res.status(500).json({ message: error.message });
  }
});

// Add a new lost or found item
app.post("/api/items", async (req, res) => {
  console.log("POST /api/items called");

  try {
    const { type, name, description, location } = req.body;

    if (!type || !name || !description || !location) {
      return res.status(400).json({
        message: "Please fill all fields."
      });
    }

    const item = new Item({
      type,
      name,
      description,
      location
    });

    const savedItem = await item.save();

    console.log("Item saved successfully:", savedItem._id);

    res.status(201).json(savedItem);
  } catch (error) {
    console.log("SAVE ERROR:", error.message);
    res.status(500).json({ message: error.message });
  }
});

// Start server after MongoDB connects
async function startServer() {
  try {
    if (!process.env.MONGO_URI) {
      throw new Error("MONGO_URI is missing from .env file");
    }

    await mongoose.connect(process.env.MONGO_URI);

    console.log("MongoDB Connected Successfully!");
    console.log("Database name:", mongoose.connection.name);
    console.log("Database ready:", mongoose.connection.readyState);

    const test = await Item.find().limit(1);
    console.log("Test query successful:", test);

    app.listen(process.env.PORT || 5000, () => {
      console.log("LostLink server running on port 5000");
    });

  } catch (error) {
    console.error("Server startup error:", error.message);
  }
}

// MongoDB connection monitoring
mongoose.connection.on("disconnected", () => {
  console.log("MongoDB disconnected!");
});

mongoose.connection.on("error", (error) => {
  console.log("MongoDB error:", error.message);
});

startServer();
