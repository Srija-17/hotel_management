const mongoose = require('mongoose');

const bookingSchema = new mongoose.Schema({
  guestName: {
    type: String,
    required: true
  },
  roomType: {
    type: String,
    enum: ['Standard', 'Deluxe', 'Suite'],
    required: true
  },
  checkInDate: {
    type: Date,
    required: true
  },
  checkOutDate: {
    type: Date,
    required: true
  },
  totalCost: {
    type: Number,
    required: true
  },
  originalCost: {
    type: Number,
    required: false
  },
  discountApplied: {
    type: Boolean,
    default: false
  },
  status: {
    type: String,
    default: 'Confirmed'
  }
});

module.exports = mongoose.model('Booking', bookingSchema);
