const express = require("express");
const router = express.Router();
const Table = require("../models/Table");

// Get all tables
router.get("/", async (req, res) => {
  try {
    const tables = await Table.find();
    res.json(tables);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Create a new table
router.post("/", async (req, res) => {
  const table = new Table({
    tableNumber: req.body.tableNumber,
    capacity: req.body.capacity,
    status: req.body.status,
    guestName: req.body.guestName || "",
    guestPhone: req.body.guestPhone || "",
  });

  try {
    const newTable = await table.save();
    res.status(201).json(newTable);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// Update a table
router.put("/:id", async (req, res) => {
  try {
    const table = await Table.findById(req.params.id);
    if (!table) return res.status(404).json({ message: "Table not found" });

    if (req.body.tableNumber) table.tableNumber = req.body.tableNumber;
    if (req.body.capacity) table.capacity = req.body.capacity;
    if (req.body.status) table.status = req.body.status;
    if (req.body.guestName !== undefined) table.guestName = req.body.guestName;
    if (req.body.guestPhone !== undefined)
      table.guestPhone = req.body.guestPhone;

    const updatedTable = await table.save();
    res.json(updatedTable);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// Delete a table
router.delete("/:id", async (req, res) => {
  try {
    const table = await Table.findById(req.params.id);
    if (!table) return res.status(404).json({ message: "Table not found" });

    await Table.deleteOne({ _id: req.params.id });
    res.json({ message: "Table deleted" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
