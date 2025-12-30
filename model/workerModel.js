const mongoose = require("mongoose");

const workerSchema = new mongoose.Schema(
  {
    fullName: {
      type: String,
      required: true,
    },
    email: {
      type: String,
      required: true,
    },
    mobile: {
      type: String,
      required: true,
    },
    password: {
      type: String,
      required: true,
    },
    serviceCategory: {
      type: String,
      required: true,
    },
    experienceYears: {
      type: Number,
      required: true,
    },
    serviceArea: {
      type: String,
      required: true,
    },
    minPrice: {
      type: Number,
      required: true,
    },
    status: {
      type: String,
      default: "pending",
    },
    govId: {
      type: String,
      required: true,
    },
    certificates: {
      type: String,
      required: true,
    },
    profile: {
      type: String,
      default: "",
    },
    role: {
      type: String,
      default: "worker",
    },
    bio: {
      type: String,
      default: "BooknFix Worker",
    },
    avgRating: {
      type: Number,
      default: 0,
    },
    totalReviews: {
      type: Number,
      default: 0,
    },
    bankDetails: {
      bankName: { type: String, default: "" },
      accountNumber: { type: String, default: "" },
      ifsc: { type: String, default: "" },
    },
  },
  { timestamps: true }
);

const workers = mongoose.model("workers", workerSchema);

module.exports = workers;
