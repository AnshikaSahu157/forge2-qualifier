const express = require("express");
const router = express.Router();
const fs = require("fs");
const path = require("path");

const dataPath = path.join(__dirname, "..", "data.json");

// Helper to read data
const readData = () => {
  try {
    const rawData = fs.readFileSync(dataPath);
    return JSON.parse(rawData);
  } catch (error) {
    console.error("Error reading data file:", error);
    return { boards: [], lists: [], cards: [] }; // Ensure structure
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

// GET all boards
router.get("/", (req, res) => {
  const data = readData();
  res.json(data.boards || []);
});

// POST create a new board
router.post("/", (req, res) => {
  const data = readData();
  const newBoard = {
    id: Date.now().toString(),
    name: req.body.name,
    lists: []
  };
  if (!data.boards) {
    data.boards = [];
  }
  data.boards.push(newBoard);
  writeData(data);
  res.status(201).json(newBoard);
});

// GET a single board by ID
router.get("/:boardId", (req, res) => {
  const data = readData();
  const board = data.boards.find(b => b.id === req.params.boardId);
  if (board) {
    res.json(board);
  } else {
    res.status(404).send("Board not found");
  }
});

// PUT update a board by ID
router.put("/:boardId", (req, res) => {
  const data = readData();
  const boardIndex = data.boards.findIndex(b => b.id === req.params.boardId);
  if (boardIndex !== -1) {
    data.boards[boardIndex].name = req.body.name || data.boards[boardIndex].name;
    writeData(data);
    res.json(data.boards[boardIndex]);
  } else {
    res.status(404).send("Board not found");
  }
});

// DELETE a board by ID
router.delete("/:boardId", (req, res) => {
  let data = readData();
  const initialLength = data.boards.length;
  data.boards = data.boards.filter(b => b.id !== req.params.boardId);
  
  if (data.boards.length < initialLength) {
    // Also delete associated lists and cards
    data.lists = data.lists.filter(list => list.boardId !== req.params.boardId);
    data.cards = data.cards.filter(card => {
      const list = data.lists.find(l => l.id === card.listId);
      return list !== undefined;
    });
    writeData(data);
    res.status(204).send();
  } else {
    res.status(404).send("Board not found");
  }
});

module.exports = router;
