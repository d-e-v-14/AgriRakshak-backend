import mongoose from "mongoose";

const userSchema = new mongoose.Schema({
  googleId: { type: String, unique: true },
  name: String,
  email: { type: String, unique: true },
  avatar: String,
});

const User = mongoose.model("User", userSchema);
export default User;
