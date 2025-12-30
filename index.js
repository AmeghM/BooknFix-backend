require("dotenv").config();
const express = require("express");
const http = require("http");
const cors = require("cors");
const { Server } = require("socket.io");

const router = require("./router");
require("./db/connection");

const BooknFixServer = express();

BooknFixServer.use(cors());
BooknFixServer.use(express.json());
BooknFixServer.use(router);
BooknFixServer.use("/imguploads", express.static("./imguploads"));

const PORT = process.env.PORT || 3000;

// attach Socket.IO
const server = http.createServer(BooknFixServer);
const io = new Server(server, {
  cors: {
    origin: "http://localhost:5173",
    methods: ["GET", "POST"],
  },
});

const ChatModal = require("./model/chatModel");

io.on("connection", (socket) => {
  console.log("New client connected:", socket.id);

  // join room for a specific booking
  socket.on("joinRoom", (bookingId) => {
    socket.join(bookingId);
    console.log(`Socket ${socket.id} joined room ${bookingId}`);
  });

  // receive and broadcast message
  socket.on(
    "sendMessage",
    async ({ bookingId, senderRole, senderEmail, message }) => {
      try {
        const chat = await ChatModal.create({
          bookingId,
          senderRole,
          senderEmail,
          message,
        });
        io.to(bookingId).emit("receiveMessage", chat);
      } catch (err) {
        console.error("Error saving chat:", err);
      }
    }
  );

  socket.on("disconnect", () => {
    console.log("Client disconnected:", socket.id);
  });
});

// Start server
server.listen(PORT, () => {
  console.log(`Server running on PORT ${PORT}`);
});

BooknFixServer.get("/", (req, res) => {
  res.send("BooknFix server running successfully.");
});
