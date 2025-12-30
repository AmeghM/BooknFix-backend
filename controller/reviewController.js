const reviews = require("../model/reviewModal");
const bookings = require("../model/bookingModel");
const workers = require("../model/workerModel");
const users = require("../model/userModel");

exports.addReviewController = async (req, res) => {
  const userEmail = req.payload;
  const { bookingId, rating, review } = req.body;

  try {
    const booking = await bookings.findById(bookingId);
    if (!booking) return res.status(404).json("Booking not found");

    const user = await users.findOne({ email: userEmail });
    if (
      booking.paymentStatus !== "Paid" ||
      booking.workStatus !== "completed"
    ) {
      return res.status(403).json("Complete job & payment");
    }
    if (booking.isReviewed) {
      return res.status(400).json("Already Reviewed");
    }

    const newReview = new reviews({
      bookingId,
      userEmail,
      userName: user?.username,
      workerEmail: booking.workerEmail,
      rating,
      review,
    });

    await newReview.save();

    booking.isReviewed = true;
    await booking.save();

    const stats = await reviews.aggregate([
      { $match: { workerEmail: booking.workerEmail } },
      {
        $group: {
          _id: "$workerEmail",
          avgRating: { $avg: "$rating" },
          totalReviews: { $sum: 1 },
        },
      },
    ]);

    if (stats.length > 0) {
      await workers.findOneAndUpdate(
        { email: booking.workerEmail },
        {
          avgRating: Number(stats[0].avgRating.toFixed(1)),
          totalReviews: stats[0].totalReviews,
        }
      );
    }

    res.status(200).json("Review submitted");
  } catch (error) {
    res.status(500).json(error);
  }
};

exports.getWorkerReviews = async (req, res) => {
  const { workerEmail } = req.params;
  try {
    const workerReviews = await reviews.find({ workerEmail });
    res.status(200).json(workerReviews);
  } catch (error) {
    res.status(500).json(error);
  }
};
