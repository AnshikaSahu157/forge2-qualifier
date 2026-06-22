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

// GET all cards for a specific list
router.get("/list/:listId", (req, res) => {
  const data = readData();
  const cards = data.cards.filter(card => card.listId === req.params.listId);
  res.json(cards || []);
});

// POST create a new card
router.post("/", (req, res) => {
  const data = readData();
  const newCard = {
    id: Date.now().toString(),
    title: req.body.title,
    description: req.body.description || "",
    listId: req.body.listId
  };
  if (!data.cards) {
    data.cards = [];
  }
  data.cards.push(newCard);

  // Update the corresponding list to include this card ID
  if (data.lists) {
    const listIndex = data.lists.findIndex(list => list.id === req.body.listId);
    if (listIndex !== -1) {
      if (!data.lists[listIndex].cards) {
        data.lists[listIndex].cards = [];
      }
      data.lists[listIndex].cards.push(newCard.id);
    }
  }

  writeData(data);
  res.status(201).json(newCard);
});

// PUT update a card by ID
router.put("/:cardId", (req, res) => {
  const data = readData();
  const cardIndex = data.cards.findIndex(card => card.id === req.params.cardId);
  if (cardIndex !== -1) {
    data.cards[cardIndex].title = req.body.title || data.cards[cardIndex].title;
    data.cards[cardIndex].description = req.body.description || data.cards[cardIndex].description;
    // If moving to a different list, update both old and new list references
    if (req.body.listId && req.body.listId !== data.cards[cardIndex].listId) {
      const oldListId = data.cards[cardIndex].listId;
      const newListId = req.body.listId;

      // Remove card from old list
      if (data.lists) {
        const oldListIndex = data.lists.findIndex(list => list.id === oldListId);
        if (oldListIndex !== -1 && data.lists[oldListIndex].cards) {
          data.lists[oldListIndex].cards = data.lists[oldListIndex].cards.filter(cardId => cardId !== req.params.cardId);
        }
      }

      // Add card to new list
      data.cards[cardIndex].listId = newListId;
      if (data.lists) {
        const newListIndex = data.lists.findIndex(list => list.id === newListId);
        if (newListIndex !== -1) {
          if (!data.lists[newListIndex].cards) {
            data.lists[newListIndex].cards = [];
          }
          data.lists[newListIndex].cards.push(req.params.cardId);
        }
      }
    }

    writeData(data);
    res.json(data.cards[cardIndex]);
  } else {
    res.status(404).send("Card not found");
  }
});

// DELETE a card by ID
router.delete("/:cardId", (req, res) => {
  let data = readData();
  const initialLength = data.cards.length;
  const cardToDelete = data.cards.find(card => card.id === req.params.cardId);

  if (!cardToDelete) {
    return res.status(404).send("Card not found");
  }

  data.cards = data.cards.filter(card => card.id !== req.params.cardId);

  // Remove card ID from the associated list
  if (data.lists) {
    const listIndex = data.lists.findIndex(list => list.id === cardToDelete.listId);
    if (listIndex !== -1 && data.lists[listIndex].cards) {
      data.lists[listIndex].cards = data.lists[listIndex].cards.filter(cardId => cardId !== req.params.cardId);
    }
  }

  if (data.cards.length < initialLength) {
    writeData(data);
    res.status(204).send();
  } else {
    res.status(404).send("Card not found after filtering"); // Should ideally not happen if cardToDelete was found
  }
});

module.exports = router;
