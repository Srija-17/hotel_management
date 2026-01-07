const express = require('express');
const router = express.Router();
const Booking = require('../models/Booking');

// Create a new booking
router.post('/', async (req, res) => {
    try {
        const { guestName, roomType, checkInDate, checkOutDate, totalCost } = req.body;

        // Simple Server-side Validation
        if (!guestName || !roomType || !checkInDate || !checkOutDate || !totalCost) {
            return res.status(400).json({ message: 'All fields are required' });
        }

        const booking = new Booking({
            guestName,
            roomType,
            checkInDate,
            checkOutDate,
            checkInDate,
            checkOutDate,
            totalCost,
            originalCost: req.body.originalCost,
            discountApplied: req.body.discountApplied
        });

        const newBooking = await booking.save();
        res.status(201).json(newBooking);
    } catch (err) {
        res.status(400).json({ message: err.message });
    }
});

// Get all bookings
router.get('/', async (req, res) => {
    try {
        const bookings = await Booking.find();
        res.json(bookings);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// Get a single booking
router.get('/:id', async (req, res) => {
    try {
        const booking = await Booking.findById(req.params.id);
        if (!booking) return res.status(404).json({ message: 'Booking not found' });
        res.json(booking);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// Update a booking
router.put('/:id', async (req, res) => {
    try {
        const booking = await Booking.findById(req.params.id);
        if (!booking) return res.status(404).json({ message: 'Booking not found' });

        if (req.body.guestName) booking.guestName = req.body.guestName;
        if (req.body.roomType) booking.roomType = req.body.roomType;
        if (req.body.checkInDate) booking.checkInDate = req.body.checkInDate;
        if (req.body.checkOutDate) booking.checkOutDate = req.body.checkOutDate;
        if (req.body.totalCost) booking.totalCost = req.body.totalCost;
        if (req.body.originalCost !== undefined) booking.originalCost = req.body.originalCost;
        if (req.body.discountApplied !== undefined) booking.discountApplied = req.body.discountApplied;
        if (req.body.status) booking.status = req.body.status;

        const updatedBooking = await booking.save();
        res.json(updatedBooking);
    } catch (err) {
        res.status(400).json({ message: err.message });
    }
});

// Delete a booking
router.delete('/:id', async (req, res) => {
    try {
        const booking = await Booking.findById(req.params.id);
        if (!booking) return res.status(404).json({ message: 'Booking not found' });

        await booking.deleteOne();
        res.json({ message: 'Booking deleted' });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

module.exports = router;
