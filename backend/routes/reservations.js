const express = require("express");
const router = express.Router();
const Reservation = require("../models/Reservation");
const Table = require("../models/Table");

// @desc    Create a new reservation (Public)
router.post("/", async (req, res) => {
  const { tableId, guestName, guestPhone, reservationDate } = req.body;

  try {
    const table = await Table.findById(tableId);
    if (!table) {
      return res.status(404).json({ message: "Table not found" });
    }

    if (table.status !== "Available") {
      return res
        .status(400)
        .json({ message: "Table is not available for reservation" });
    }

    const reservation = new Reservation({
      table: tableId,
      guestName,
      guestPhone,
      reservationDate,
    });

    const newReservation = await reservation.save();
    res.status(201).json(newReservation);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// @desc    Get all reservations (Staff/Admin)
router.get("/", async (req, res) => {
  try {
    const reservations = await Reservation.find()
      .populate("table")
      .populate("approvedBy", "name")
      .sort({ createdAt: -1 });
    res.json(reservations);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @desc    Approve a reservation
router.put("/approve/:id", async (req, res) => {
  const { staffId } = req.body;
  try {
    const reservation = await Reservation.findById(req.params.id);
    if (!reservation) {
      return res.status(404).json({ message: "Reservation not found" });
    }

    reservation.status = "Approved";
    reservation.approvedBy = staffId;
    await reservation.save();

    // Update table status to Reserved and set guest info
    await Table.findByIdAndUpdate(reservation.table, {
      status: "Reserved",
      guestName: reservation.guestName,
      guestPhone: reservation.guestPhone,
    });

    res.json(reservation);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// @desc    Reject/Cancel a reservation
router.put("/reject/:id", async (req, res) => {
  try {
    const reservation = await Reservation.findById(req.params.id);
    if (!reservation) {
      return res.status(404).json({ message: "Reservation not found" });
    }

    reservation.status = "Rejected";
    await reservation.save();

    res.json(reservation);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

module.exports = router;
