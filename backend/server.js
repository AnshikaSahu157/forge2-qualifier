const express = require("express");
const cors = require("cors");
const fs = require("fs");
const path = require("path");

const app = express();
const port = 3001;

// Middleware
app.use(cors());
app.use(express.json());

// Data storage path
const dataPath = path.join(__dirname, "data.json");

// Helper to read data
const readData = () => {
  try {
    const rawData = fs.readFileSync(dataPath);
    return JSON.parse(rawData);
  } catch (error) {
    console.error("Error reading data file:", error);
    return {}; // Return empty object if file is empty or corrupt
  }
};

// Helper to write data
const writeData = (data) => {
  try {
    fs.writeFileSync(dataPath, JSON.stringify(data, null, 2));
  } catch (error) {
    console.error("Error writing data file:", error);
  }
};

// Routes
app.use("/api/boards", require("./routes/boards.js"));
app.use("/api/lists", require("./routes/lists.js"));
app.use("/api/cards", require("./routes/cards.js"));

app.listen(port, () => {
  console.log(`Server running on port ${port}`);
});
