const stripe = require("stripe")(process.env.STRIPE_SECRET_KEY);

const bookings = require("../model/bookingModel");

exports.makePaymentController = async (req, res) => {
  const { bookingId } = req.body;

  try {
    const booking = await bookings.findById(bookingId);

    if (!booking) {
      return res.status(404).json("Not found");
    }

    const session = await stripe.checkout.sessions.create({
      payment_method_types: ["card"],
      mode: "payment",
      line_items: [
        {
          price_data: {
            currency: "inr",
            unit_amount: booking.finalAmount * 100,
            product_data: {
              name: `${booking.serviceCategory}Service`,
              description: `Worker: ${booking.workerName}`,
            },
          },
          quantity: 1,
        },
      ],
      // success_url: `http://localhost:5173/paymentsuccess?bookingId=${bookingId}`,
      // cancel_url: `http://localhost:5173/paymenterror`,
      success_url: `https://bookn-fix-frontend.vercel.app/paymentsuccess?bookingId=${bookingId}`,
      cancel_url: `https://bookn-fix-frontend.vercel.app/paymenterror`,
    });
    res.status(200).json({ checkoutSessionUrl: session.url });
  } catch (error) {
    res.status(500).json(error);
  }
};

exports.updatePaymentStatusController = async (req, res) => {
  const { bookingId } = req.body;

  try {
    const updatedBooking = await bookings.findByIdAndUpdate(
      bookingId,
      {
        paymentStatus: "Paid",
      },
      { new: true }
    );

    if (!updatedBooking) {
      return res.status(404).json("Booking not found");
    }

    res.status(200).json(updatedBooking);
  } catch (error) {
    res.status(500).json(error);
  }
};
