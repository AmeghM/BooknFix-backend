const express = require("express");
const {
  registerController,
  loginController,
  getAllWorkers,
  getAWorker,
  createBookingController,
  getUserBookingsController,
  getAllUsersController,
  getAllWorkersAdminController,
  deleteUserController,
  getPendingWorkersController,
  approveWorkerStatusController,
  rejectWorkerController,
  getAllWorkersController,
  deleteWorkerController,
  updateUserProfileController,
  cancelBookingsController,
  getAllPaymentsController,
} = require("./controller/userController");

const {
  workerRegisterController,
  workerLoginController,
  getWorkerBookingsController,
  approveBookingsController,
  declineBookingsController,
  getAcceptedBookingsController,
  updateWorkerJobController,
  workerDashboardController,
  updateWorkerProfileController,
  getWorkerProfileController,
} = require("./controller/workerController");

const jwtMiddleware = require("./middlewares/jwtMiddleware");
const multerConfig = require("./middlewares/imgMulterMiddleware");
const adminMiddleware = require("./middlewares/adminMiddleware");
const workerMiddleware = require("./middlewares/workerMiddleware");
const {
  makePaymentController,
  updatePaymentStatusController,
} = require("./controller/paymentController");
const {
  getWorkerReviews,
  addReviewController,
} = require("./controller/reviewController");
const { getChatMessages } = require("./controller/chatController");

const ChatModal = require("./model/chatModel");
const router = express.Router();

// user register
router.post("/register", registerController);

// user login
router.post("/login", loginController);

// get all services
router.get("/all-services", jwtMiddleware, getAllWorkersController);

// get a worker
router.get("/worker/:id", jwtMiddleware, getAWorker);

// create booking
router.post(
  "/create-booking",
  jwtMiddleware,
  multerConfig.single("issueImage"),
  createBookingController
);

// get all bookings
router.get("/user-bookings", jwtMiddleware, getUserBookingsController);

// cancel bookings
router.put("/user-cancel-booking/:id", jwtMiddleware, cancelBookingsController);

//payment
router.post("/booking/make-payment", jwtMiddleware, makePaymentController);

// payment success update
router.put(
  "/booking/payment-success",
  jwtMiddleware,
  updatePaymentStatusController
);

// update profile user
router.put(
  "/user-profile-update",
  jwtMiddleware,
  multerConfig.single("profile"),
  updateUserProfileController
);

// reviews
router.post("/add-review", jwtMiddleware, addReviewController);
router.get("/worker-reviews/:workerEmail", getWorkerReviews);

// get messages by bookingId
router.get("/api/chat/:bookingId", async (req, res) => {
  try {
    const chats = await ChatModal.find({
      bookingId: req.params.bookingId,
    }).sort({ createdAt: 1 });
    res.json(chats);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ------worker--------------

//register
router.post(
  "/worker-reg",
  multerConfig.fields([
    { name: "govId", maxCount: 1 },
    { name: "certificates", maxCount: 1 },
    { name: "profile", maxCount: 1 },
  ]),
  workerRegisterController
);

//login
router.post("/worker-login", workerLoginController);

// get bookings
router.get("/worker-bookings", workerMiddleware, getWorkerBookingsController);

// accept bookings
router.put(
  "/worker-booking-accept/:id",
  workerMiddleware,
  approveBookingsController
);

// decline bookings
router.put(
  "/worker-booking-decline/:id",
  workerMiddleware,
  declineBookingsController
);

// get accepted bookings
router.get("/worker-jobs", workerMiddleware, getAcceptedBookingsController);

// update jobs
router.put(
  "/worker-job-update/:id",
  workerMiddleware,
  multerConfig.fields([
    { name: "before", maxCount: 1 },
    { name: "after", maxCount: 1 },
  ]),
  updateWorkerJobController
);

// get worker profile
router.get("/worker-profile", workerMiddleware, getWorkerProfileController);

// update worker profile
router.put(
  "/worker-profile-update",
  workerMiddleware,
  updateWorkerProfileController
);

// worker dash
router.get("/worker-dash", workerMiddleware, workerDashboardController);

// ----------admin------------

// get all users
router.get("/admin-users", adminMiddleware, getAllUsersController);

// delete user
router.delete("/admin-users/:id", adminMiddleware, deleteUserController);

// get all workers
router.get("/admin-workers", adminMiddleware, getAllWorkersAdminController);

// delete a worker
router.get("/admin-workers/:id", adminMiddleware, deleteWorkerController);

// get all pending workers
router.get(
  "/admin-pending-workers",
  adminMiddleware,
  getPendingWorkersController
);

// worker approve
router.put(
  "/admin-worker-approve/:id",
  adminMiddleware,
  approveWorkerStatusController
);

// worker reject
router.put("/admin-worker-reject/:id", adminMiddleware, rejectWorkerController);

// get payments

router.get("/admin-payments", adminMiddleware, getAllPaymentsController);

module.exports = router;
