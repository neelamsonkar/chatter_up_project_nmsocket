import express from "express";
import http from "http";
import { Server } from "socket.io";

import dotenv from "dotenv";

import { connectDB } from "./config/db.js";
import Message from "./model/message.js";

dotenv.config();

const app = express();
const server = http.createServer(app);
const io = new Server(server);

connectDB();

app.use(express.static("public"));

let users = [];

io.on("connection", async (socket) => {
  console.log("User connected");

  // Send chat history
  const messages = await Message.find().sort({ time: 1 });
  socket.emit("chatHistory", messages);

  socket.on("join", (username) => {

    const user = {
      id: socket.id,
      username,
      profilePic: `https://i.pravatar.cc/150?u=${username}`
    };

    users.push(user);

    io.emit("usersList", users);

    io.emit("userJoined", username);
  });

  socket.on("typing", (username) => {
    socket.broadcast.emit("typing", username);
  });

  socket.on("stopTyping", () => {
    socket.broadcast.emit("stopTyping");
  });

  socket.on("chatMessage", async (data) => {

    const message = new Message(data);
    await message.save();

    io.emit("message", data);
  });

  socket.on("disconnect", () => {

    const user = users.find(u => u.id === socket.id);

    if (user) {
      users = users.filter(u => u.id !== socket.id);
      io.emit("usersList", users);
      io.emit("userLeft", user.username);
    }

  });

});

server.listen(process.env.PORT, () => {
  console.log(`Server running on port ${process.env.PORT}`);
});