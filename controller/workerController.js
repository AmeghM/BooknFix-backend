const workers = require("../model/workerModel");
const jwt = require("jsonwebtoken");
const bookings = require("../model/bookingModel");
const reviews = require("../model/reviewModal");

// register
exports.workerRegisterController = async (req, res) => {
  console.log("Inside worker Register controller");
  const {
    fullName,
    email,
    mobile,
    password,
    serviceCategory,
    experienceYears,
    serviceArea,
    minPrice,
  } = req.body;
  console.log(req.body);

  const govIdFile = req.files?.govId?.[0]?.filename;
  const certificateFile = req.files?.certificates?.[0]?.filename;
  const profile = req.files?.profile?.[0].filename;

  try {
    const existingWorker = await workers.findOne({ email });
    if (existingWorker) {
      res.status(400).json("Worker Already Exists");
    } else {
      const newWorker = new workers({
        fullName,
        email,
        mobile,
        password,
        profile,
        serviceCategory,
        experienceYears,
        serviceArea,
        minPrice,
        govId: govIdFile,
        certificates: certificateFile,
      });
      await newWorker.save();
      res.status(200).json(newWorker);
    }
  } catch (error) {
    res.status(500).json(error);
  }
  console.log(req.files);
};

// login
exports.workerLoginController = async (req, res) => {
  console.log("Inside Worker login controller");

  const { email, password } = req.body;

  try {
    const existingWorker = await workers.findOne({ email });
    if (existingWorker) {
      if (existingWorker.status == "pending") {
        return res.status(403).json("Account not approved yet");
      }
      if (existingWorker.password == password) {
        const token = jwt.sign(
          {
            workerEmail: existingWorker.email,
            role: "worker",
          },
          process.env.JWTSecretKey
        );
        res.status(200).json({ existingWorker, token });
      } else {
        res.status(401).json("Invalid Credentials!!");
      }
    } else {
      res.status(404).json("Worker not found.Please register!!");
    }
  } catch (error) {
    res.status(500).json(error);
  }
};

// get worker profile
exports.getWorkerProfileController = async (req, res) => {
  const workerEmail = req.payload;
  try {
    const worker = await workers.findOne({ email: workerEmail });

    if (!worker) {
      return res.status(404).json("Worker not found");
    }
    res.status(200).json(worker);
  } catch (error) {
    res.status(500).json(error);
  }
};

// update profile
exports.updateWorkerProfileController = async (req, res) => {
  const workerEmail = req.payload;
  const {
    fullName,
    mobile,
    serviceArea,
    experienceYears,
    minPrice,
    bio,
    bankName,
    accountNumber,
    ifsc,
  } = req.body;
  const existingWorker = await workers.findOne({ email: workerEmail });
  if (!existingWorker) {
    return res.status(404).json({ message: "Worker not found" });
  }

  try {
    const updatedWorker = await workers.findOneAndUpdate(
      {
        email: workerEmail,
      },
      {
        fullName,
        mobile,
        serviceArea,
        experienceYears,
        minPrice,
        bio,
        bankDetails: {
          bankName: bankName || existingWorker.bankDetails?.bankName,
          accountNumber:
            accountNumber || existingWorker.bankDetails?.accountNumber,
          ifsc: ifsc || existingWorker.bankDetails?.ifsc,
        },
      },
      { new: true }
    );
    res.status(200).json(updatedWorker);
  } catch (error) {
    res.status(500).json(error);
  }
};

// get bookings
exports.getWorkerBookingsController = async (req, res) => {
  console.log("JWT payload:", req.payload);
  console.log("Full user:", req.user);

  const workerEmail = req.payload;

  try {
    const workerBookings = await bookings.find({
      workerEmail,
      bookingStatus: "pending",
    });
    res.status(200).json(workerBookings);
  } catch (error) {
    res.status(500).json(error);
  }
};

// accept jobs
exports.approveBookingsController = async (req, res) => {
  const { id } = req.params;
  const workerEmail = req.payload;

  try {
    const booking = await bookings.findOne({
      _id: id,
      workerEmail,
      bookingStatus: "pending",
    });

    booking.bookingStatus = "accepted";
    booking.workStatus = "scheduled";
    await booking.save();
    res.status(200).json(booking);
  } catch (error) {
    res.status(500).json(error);
  }
};

// decline job
exports.declineBookingsController = async (req, res) => {
  const { id } = req.params;
  const { reason } = req.body;
  const workerEmail = req.payload;
  console.log("Booking ID:", id);
  console.log("Decline reason:", reason);

  try {
    const booking = await bookings.findOneAndUpdate(
      { _id: id, workerEmail, bookingStatus: "pending" },
      {
        bookingStatus: "declined",
        declineReason: reason,
      },
      { new: true }
    );
    res.status(200).json(booking);
  } catch (error) {
    res.status(500).json(error);
  }
};

// get accepted jobs
exports.getAcceptedBookingsController = async (req, res) => {
  const workerEmail = req.payload;

  try {
    const jobs = await bookings.find({
      workerEmail,
      bookingStatus: "accepted",
    });
    res.status(200).json(jobs);
  } catch (error) {
    res.status(500).json(error);
  }
};

// update job
exports.updateWorkerJobController = async (req, res) => {
  const { id } = req.params;
  const { workStatus, extraCharges, extraReason, finalAmount } = req.body;

  const updateData = {
    workStatus,
    "extraCharges.amount": extraCharges || 0,
    "extraCharges.reason": extraReason || "",
    finalAmount,
  };
  if (req.files) {
    if (req.files.before && req.files.before[0]) {
      updateData["workProofImages.before"] = req.files.before[0].filename;
    }
    if (req.files.after && req.files.after[0]) {
      updateData["workProofImages.after"] = req.files.after[0].filename;
    }
  }

  try {
    const updateJob = await bookings.findByIdAndUpdate(id, updateData, {
      new: true,
    });
    res.status(200).json(updateJob);
  } catch (error) {
    res.status(500).json(error);
  }
};

// dashboard
exports.workerDashboardController = async (req, res) => {
  const workerEmail = req.payload;

  try {
    const allBookings = await bookings.find({ workerEmail });

    let completedJobs = 0;
    let ongoingJobs = 0;

    allBookings.forEach((job) => {
      if (job.workStatus == "completed") {
        completedJobs++;
      }
      if (job.workStatus == "scheduled") {
        ongoingJobs++;
      }
    });
    const earnings = await bookings.aggregate([
      {
        $match: {
          workerEmail,
          paymentStatus: "Paid",
        },
      },
      {
        $group: {
          _id: null,
          totalEarnings: { $sum: "$finalAmount" },
        },
      },
    ]);
    res
      .status(200)
      .json({ completedJobs, totalEarnings: earnings[0]?.totalEarnings || 0 });
  } catch (error) {
    res.status(500).json(error);
  }
};
