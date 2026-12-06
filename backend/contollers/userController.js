import User from "../models/userModal.js";
import validator from "validator";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken"; //Imports jsonwebtoken to create JWT tokens — these are used to authenticate the user after registration.

const JWT_SECRET = process.env.JWT_SECRET || "your_jwt_secret_here"; //Pulls the secret key from .env
const TOKEN_EXPIRES = "24h"; //Sets token expiration time — here it’s 24 hours.

const createToken = (userId) =>
  jwt.sign({ id: userId }, JWT_SECRET, { expiresIn: TOKEN_EXPIRES });

//Purpose: Generate a JWT token.
//Takes a userId, puts it into the token payload ({ id: userId }), and signs it with JWT_SECRET.
//The token will expire in TOKEN_EXPIRES (1 day).

//REGISTER Function

export async function registerUser(req, res) {
  const { name, email, password } = req.body;

  if (!name || !email || !password) {
    return res
      .status(400)
      .json({ success: false, message: "All feilds are mandatory" });
  }
  if (!validator.isEmail(email)) {
    return res.status(400).json({ success: false, message: "Invalid Email" });
  }
  if (password.length < 8) {
    return res.status(400).json({
      success: false,
      message: "Password must be atleast 8 characters",
    });
  }

  try {
    if (await User.findOne({ email })) {
      return res
        .status(409)
        .json({ success: false, message: "User already exist" });
    }
    const hashed = await bcrypt.hash(password, 10); //Hashes the password with a salt round of 10 /  bcrypt automatically adds a salt, so even if two users have the same password, the hashes will be different.
    const user = await User.create({ name, email, password: hashed }); //Saves the new user into the DB with the hashed password instead of plain text.
    const token = createToken(user._id); //Calls our helper function to create a token containing the user’s Mongo _id.

    res.status(201).json({
      success: true,
      token,
      user: { id: user._id, name: user.name, email: user.email },
    });
  } catch (error) {
    console.log(error, "error");
    res.status(500).json({ success: false, message: "Server Error" });
  }
}

//LOGIN FUNCTION

export async function loginUser(req, res) {
  const { email, password } = req.body;

  if (!email || !password) {
    return res
      .status(400)
      .json({ success: false, message: "Email and password required" });
  }

  try {
    const user = await User.findOne({ email });
    if (!user) {
      return res
        .status(401)
        .json({ success: false, message: "Invalid credentails." });
    }
    const match = await bcrypt.compare(password, user.password);

    if (!match) {
      return res
        .status(401)
        .json({ success: false, message: "Invalid credentails" });
    }
    const token = createToken(user._id);
    res.json({
      success: true,
      token,
      user: { id: user._id, name: user.name, email: user.email },
    });
  } catch (error) {
    console.log(error, "error");
    res.status(500).json({ success: false, message: "Server Error" });
  }
}

//GET CURRENT USER

export async function getCurrentUser(req,res) {
  try {
    const user = await User.findById(req.user.id).select("name email");
    if (!user) {
      return res
        .status(400)
        .json({ success: false, message: "User not found" });
    }
    res.json({ success: true, user });
  } catch (error) {
    console.log(error, "error");
    res.status(500).json({ success: false, message: "Server Error" });
  }
}

//UPDATE USER PROFILE

export async function updateProfile(req, res) {
  const { name, email } = req.body;
  if (!name || !email || !validator.isEmail(email)) {
    return res
      .status(400)
      .json({ success: false, message: "Valid name and email is required" });
  }
  try {
    const exists = await User.findOne({ email, _id: { $ne: req.user.id } });

    if (exists) {
      return res.status(409).json({
        success: false,
        message: "Email is already used by another account",
      });
    }

    const user = await User.findByIdAndUpdate(
      req.user.id,
      { name, email },
      { new: true, runValidators: true, select: "name email" }
    );
    res.json({ success: true, user });
  } catch (error) {
    console.log(error, "error");
    res.status(500).json({ success: false, message: "Server Error" });
  }
}

//CHANGE PASSWORD FUNCTION

export async function updatePassword(req, res) {
  const { currentPassword, newPassword } = req.body;
  if (!currentPassword || !newPassword || newPassword.length < 8) {
    return res
      .status(400)
      .json({ success: false, message: "Password Invalid or too short" });
  }

  try {
    const user = await User.findById(req.user.id).select("password");
    if (!user) {
      return res
        .status(404)
        .json({ success: false, message: "User not found" });
    }

    const match = await bcrypt.compare(currentPassword, user.password);
    if (!match) {
      return res
        .status(401)
        .json({ success: false, message: "Current Password Incorrect" });
    }
    user.password = await bcrypt.hash(newPassword, 10);
    await user.save();
    res.json({ success: true, message: "Password Changed" });
  } catch (error) {
    console.log(error, "error");
    res.status(500).json({ success: false, message: "Server Error" });
  }
}
