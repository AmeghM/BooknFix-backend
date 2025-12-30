const Chat = require("../model/chatModel");
const Booking = require("../model/bookingModel");

exports.getChatMessages = async (req, res) => {
  const { bookingId } = req.params;

  const booking = await Booking.findById(bookingId);
  if (!booking) return res.status(404).json("Booking not found");

  const userEmail = req.user.email;
  if (booking.userEmail !== userEmail && booking.workerEmail !== userEmail) {
    return res.status(403).json("Access denied");
  }

  const messages = await Chat.find({ bookingId }).sort({ createdAt: 1 });
  res.status(200).json(messages);
};

exports.saveMessage = async ({
  bookingId,
  senderRole,
  senderEmail,
  message,
}) => {
  const booking = await Booking.findById(bookingId);
  if (!booking || booking.paymentStatus === "Paid") return null;

  return await Chat.create({
    bookingId,
    senderRole,
    senderEmail,
    message,
  });
};
