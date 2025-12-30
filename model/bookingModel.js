const mongoose = require("mongoose");

const bookingSchema = new mongoose.Schema({
  userEmail: { type: String, required: true },
  workerEmail: { type: String, required: true },
  workerName: { type: String },
  serviceCategory: { type: String },
  serviceDate: { type: Date, required: true },
  timeSlot: { type: String, required: true },
  serviceAddress: { type: String, required: true },
  customerName: { type: String, required: true },
  customerPhone: { type: String, required: true },
  paymentMethod: { type: String, default: "Online", required: true },
  description: { type: String, required: true },
  issueImage: {
    type: String,
    default: "",
  },
  price: {
    type: Number,
    default: 0,
  },
  extraCharges: {
    amount: { type: Number, default: 0 },
    reason: { type: String, default: "" },
  },
  finalAmount: {
    type: Number,
    default: 0,
  },

  bookingStatus: {
    type: String,
    default: "pending",
  },
  declineReason: {
    type: String,
    default: "",
  },
  workStatus: {
    type: String,
    default: "not started",
  },
  paymentStatus: {
    type: String,
    default: "Unpaid",
  },
  workProofImages: {
    before: { type: String, default: "" },
    after: { type: String, default: "" },
  },

  isReviewed: {
    type: Boolean,
    default: false,
  },
});

const bookings = mongoose.model("bookings", bookingSchema);
module.exports = bookings;
