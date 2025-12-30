const jwt = require("jsonwebtoken");
const users = require("../model/userModel");
const workers = require("../model/workerModel");
const bookings = require("../model/bookingModel");

// register
exports.registerController = async (req, res) => {
  console.log("Inside Register Controller");

  const { username, email, phone, password } = req.body;

  try {
    const existingUser = await users.findOne({ email });
    if (existingUser) {
      res.status(404).json("User Already Exists..");
    } else {
      const newUser = new users({
        username,
        email,
        phone,
        password,
      });
      await newUser.save();
      res.status(200).json(newUser);
    }
  } catch (error) {
    res.status(500).json(error);
  }
};

// login
exports.loginController = async (req, res) => {
  console.log("inside login controller");

  const { email, password } = req.body;

  try {
    const existingUser = await users.findOne({ email });
    if (existingUser) {
      if (existingUser.password == password) {
        const token = jwt.sign(
          { userMail: existingUser.email, role: existingUser.role },
          process.env.JWTSecretKey
        );
        res.status(200).json({ existingUser, token });
      } else {
        res.status(401).json("Invalid Credentials!!");
      }
    } else {
      res.status(404).json("User not found. Please Register!!");
    }
  } catch (error) {
    res.status(500).json(error);
  }
};

// get all workers
exports.getAllWorkersController = async (req, res) => {
  const searchKey = req.query.search || "";

  const query = {
    status: "approved",
    $or: [
      { serviceCategory: { $regex: searchKey, $options: "i" } },
      { serviceArea: { $regex: searchKey, $options: "i" } },
    ],
  };

  try {
    const allWorkers = await workers.find(query);
    res.status(200).json(allWorkers);
  } catch (error) {
    res.status(500).json(error);
  }
};

// get a worker
exports.getAWorker = async (req, res) => {
  console.log("Inside getaworker controller");

  const { id } = req.params;

  try {
    const worker = await workers.findById({ _id: id });
    res.status(200).json(worker);
  } catch (error) {
    res.status(500).json(error);
  }
};

// create booking
exports.createBookingController = async (req, res) => {
  const {
    workerEmail,
    serviceDate,
    timeSlot,
    serviceAddress,
    description,
    customerName,
    customerPhone,
    paymentMethod,
  } = req.body;
  const issueImage = req.file ? req.file.filename : "";

  const worker = await workers.findOne({ email: workerEmail });
  try {
    const booking = new bookings({
      userEmail: req.payload,
      workerEmail,
      workerName: worker.fullName,
      serviceCategory: worker.serviceCategory,
      serviceDate,
      timeSlot,
      serviceAddress,
      description,
      customerName,
      customerPhone,
      price: worker.minPrice,
      finalAmount: worker.minPrice,
      paymentMethod: paymentMethod || "Online",
      issueImage,
    });
    await booking.save();
    res.status(200).json(booking);
  } catch (error) {
    res.status(500).json(error);
  }
};

// get all bookings
exports.getUserBookingsController = async (req, res) => {
  const userEmail = req.payload;

  try {
    const userBookings = await bookings.find({ userEmail });
    res.status(200).json(userBookings);
  } catch (error) {
    res.status(500).json(error);
  }
};

// update user profile
exports.updateUserProfileController = async (req, res) => {
  const email = req.payload;
  const { username, phone, password, profile } = req.body;

  const uploadProfile = req.file ? req.file.filename : profile;
  try {
    const updateUser = await users.findOneAndUpdate(
      {
        email,
      },
      { username, phone, password, profile: uploadProfile },
      { new: true }
    );
    res.status(200).json(updateUser);
  } catch (error) {
    res.status(500).json(error);
  }
};

// cancel booking
exports.cancelBookingsController = async (req, res) => {
  const { id } = req.params;
  const userEmail = req.payload;
  console.log("Booking ID:", id);

  try {
    const booking = await bookings.findOneAndUpdate(
      { _id: id, userEmail, bookingStatus: "pending" },
      {
        bookingStatus: "cancelled",
      },
      { new: true }
    );
    res.status(200).json(booking);
  } catch (error) {
    res.status(500).json(error);
  }
};

// --------------   Admin   -----------------

// get all users
exports.getAllUsersController = async (req, res) => {
  try {
    const allUsers = await users.find({ role: "user" });

    res.status(200).json(allUsers);
  } catch (error) {
    res.status(500).json(error);
  }
};

// delete a user
exports.deleteUserController = async (req, res) => {
  const { id } = req.params;
  try {
    const deleteUser = await users.findByIdAndDelete(id);
    res.status(200).json(deleteUser);
  } catch (error) {
    res.status(500).json(error);
  }
};

//get all workers
exports.getAllWorkersAdminController = async (req, res) => {
  const query = {
    status: "approved",
  };

  try {
    const allWorkers = await workers.find(query);
    res.status(200).json(allWorkers);
  } catch (error) {
    res.status(500).json(error);
  }
};

// delete a worker
exports.deleteWorkerController = async (req, res) => {
  const { id } = req.params;

  try {
    const deleteWorker = await workers.findByIdAndDelete(id);
    res.status(200).json(deleteWorker);
  } catch (error) {
    res.status(500).json(error);
  }
};

// get all pending workers
exports.getPendingWorkersController = async (req, res) => {
  try {
    const pendingWorkers = await workers.find({ status: "pending" });
    res.status(200).json(pendingWorkers);
  } catch (error) {
    res.status(500).json(error);
  }
};

// approve worker
exports.approveWorkerStatusController = async (req, res) => {
  console.log("Inside update worker status");

  const { id } = req.params;

  const updateWorkerData = { ...req.body, status: "approved" };
  try {
    const updateWorker = await workers.findByIdAndUpdate(
      { _id: id },
      updateWorkerData,
      { new: true }
    );
    res.status(200).json(updateWorker);
  } catch (error) {
    res.status(500).json(error);
  }
};

// reject worker
exports.rejectWorkerController = async (req, res) => {
  const { id } = req.params;

  const updateWorkerData = { ...req.body, status: "rejected" };
  try {
    const updateWorker = await workers.findByIdAndUpdate(
      { _id: id },
      updateWorkerData,
      { new: true }
    );
    res.status(200).json(updateWorker);
  } catch (error) {
    res.status(500).json(error);
  }
};

// get all payments
exports.getAllPaymentsController = async (req, res) => {
  try {
    const payments = await bookings.find().sort({ createdAt: -1 });
    res.status(200).json(payments);
  } catch (error) {
    res.status(500).json(error);
  }
};
