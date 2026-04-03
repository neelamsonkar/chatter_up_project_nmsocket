import mongoose from "mongoose";

const messageSchema = new mongoose.Schema({
  username: String,
  profilePic: String,
  message: String,
  time: {
    type: Date,
    default: Date.now
  }
});

export default mongoose.model("Message", messageSchema);