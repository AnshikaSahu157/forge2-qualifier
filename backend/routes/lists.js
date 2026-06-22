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

// GET all lists for a specific board
router.get("/board/:boardId", (req, res) => {
  const data = readData();
  const lists = data.lists.filter(list => list.boardId === req.params.boardId);
  res.json(lists || []);
});

// POST create a new list
router.post("/", (req, res) => {
  const data = readData();
  const newList = {
    id: Date.now().toString(),
    name: req.body.name,
    boardId: req.body.boardId
  };
  if (!data.lists) {
    data.lists = [];
  }
  data.lists.push(newList);

  // Update the corresponding board to include this list ID
  if (data.boards) {
    const boardIndex = data.boards.findIndex(b => b.id === req.body.boardId);
    if (boardIndex !== -1) {
      if (!data.boards[boardIndex].lists) {
        data.boards[boardIndex].lists = [];
      }
      data.boards[boardIndex].lists.push(newList.id);
    }
  }

  writeData(data);
  res.status(201).json(newList);
});

// PUT update a list by ID
router.put("/:listId", (req, res) => {
  const data = readData();
  const listIndex = data.lists.findIndex(list => list.id === req.params.listId);
  if (listIndex !== -1) {
    data.lists[listIndex].name = req.body.name || data.lists[listIndex].name;
    // Board ID should not be changed via this endpoint
    writeData(data);
    res.json(data.lists[listIndex]);
  } else {
    res.status(404).send("List not found");
  }
});

// DELETE a list by ID
router.delete("/:listId", (req, res) => {
  let data = readData();
  const initialLength = data.lists.length;
  const listToDelete = data.lists.find(list => list.id === req.params.listId);

  if (!listToDelete) {
    return res.status(404).send("List not found");
  }

  data.lists = data.lists.filter(list => list.id !== req.params.listId);

  // Remove list ID from the associated board
  if (data.boards) {
    const boardIndex = data.boards.findIndex(b => b.id === listToDelete.boardId);
    if (boardIndex !== -1 && data.boards[boardIndex].lists) {
      data.boards[boardIndex].lists = data.boards[boardIndex].lists.filter(listId => listId !== req.params.listId);
    }
  }

  // Also delete all cards associated with this list
  if (data.cards) {
    data.cards = data.cards.filter(card => card.listId !== req.params.listId);
  }

  if (data.lists.length < initialLength) {
    writeData(data);
    res.status(204).send();
  } else {
    res.status(404).send("List not found after filtering"); // Should ideally not happen if listToDelete was found
  }
});

module.exports = router;
