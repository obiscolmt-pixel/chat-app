import { generateToken } from "../lib/utils.js";
import User from "../models/user_model.js";
import bcrypt from "bcryptjs";
import cloudinary from "../lib/cloudinary.js";

/* ===================== SIGNUP ===================== */
export const signup = async (req, res) => {
  const { fullName, email, password } = req.body;

  try {
    if (!fullName || !email || !password) {
      return res.status(400).json({ message: "all fields must be filled" });
    }

    if (password.length < 6) {
      return res.status(400).json({ message: "password must be at least 6 characters" });
    }

    const userExists = await User.findOne({ email });

    if (userExists) {
      return res.status(400).json({ message: "Email already exists" });
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const newUser = new User({
      fullName,
      email,
      password: hashedPassword,
    });

    await newUser.save();

    generateToken(newUser._id, res);

    res.status(201).json({
      _id: newUser._id,
      fullName: newUser.fullName,
      email: newUser.email,
      profilePicture: newUser.profilePicture,
    });

  } catch (error) {
    console.log("error in signup controller", error.message);
    res.status(500).json({ message: "server error" });
  }
};

/* ===================== LOGIN ===================== */
export const login = async (req, res) => {
  const { email, password } = req.body;

  try {
    const user = await User.findOne({ email });

    if (!user) {
      return res.status(400).json({ message: "invalid credentials" });
    }

    const isPasswordValid = await bcrypt.compare(password, user.password);

    if (!isPasswordValid) {
      return res.status(400).json({ message: "invalid credentials" });
    }

    generateToken(user._id, res);

    const { password: _, ...userData } = user._doc;

    res.status(200).json(userData);

  } catch (error) {
    console.log("error in login controller", error.message);
    res.status(500).json({ message: "internal server error" });
  }
};

/* ===================== LOGOUT ===================== */
export const logout = async (req, res) => {
  try {
    res.cookie("chatapp", "", {
      maxAge: 0,
    });

    res.status(200).json({ message: "logged out successfully" });

  } catch (error) {
    console.log("error in logout controller", error.message);
    res.status(500).json({ message: "internal server error" });
  }
};

/* ===================== UPDATE PROFILE ===================== */
export const updateProfile = async (req, res) => {
  try {
    const { profilePic } = req.body;
    const userId = req.user._id;

    if (!profilePic) {
      return res.status(400).json({ message: "profilePic is required" });
    }

    // upload image to cloudinary
    const uploadResponse = await cloudinary.uploader.upload(profilePic);

    // update user profile picture
    const updatedUser = await User.findByIdAndUpdate(
      userId,
      { profilePicture: uploadResponse.secure_url },
      { new: true }
    ).select("-password");

    res.status(200).json(updatedUser);

  } catch (error) {
    console.log("error in updateProfile controller", error.message);
    res.status(500).json({ message: "internal server error" });
  }
};

/* ===================== CHECK AUTH ===================== */
export const checkAuth = (req, res) => {
  try {
    res.status(200).json(req.user);
  } catch (error) {
    console.log("error in checkAuth", error.message);
    res.status(500).json({ message: "internal server error" });
  }
};