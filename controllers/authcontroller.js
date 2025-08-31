
// const bcrypt = require("bcryptjs"); 
// const jwt = require("jsonwebtoken");
// const crypto = require("crypto");
//  const User = require('../models/user')
//  const sendEmail = require("../utils/email");

// const generateTokens = (user) => {
//   const accessToken = jwt.sign(
//     { id: user.id, role: user.role },
//     process.env.JWT_SECRET,
//     { expiresIn: "15m" }
//   );

//   const refreshToken = jwt.sign(
//     { id: user.id, role: user.role },
//     process.env.JWT_REFRESH_SECRET,
//     { expiresIn: "7d" }
//   );

//   return { accessToken, refreshToken };
// };



// exports.register = async (req, res) => {
//   try {
//     console.log("Body:", req.body);
//     console.log(" File:", req.file);

//     const { name, email, password } = req.body;
//     const profileImage = req.file?.filename || null; 

//     if (!name || !email || !password) {
//       return res.status(400).json({ msg: "Name, email and password required" });
//     }

//     // check if email already exists
//     // const existingUser = await User.findOne({ email });
//     const existingUser = await User.findOne({ where: { email } }); 

//     if (existingUser) {
//       console.log("User already exists with email:", email);
//       return res.status(400).json({ msg: "User already exists" });
//     }



//     // hash password
//     const hashedPassword = await bcrypt.hash(password, 10);

//     // create new user
//     const newUser = new User({
//       name,
//       email,
//       password: hashedPassword,
//       profileImage, // will be null if no file uploaded
//     });

//     await newUser.save();
//     console.log(" User saved:", newUser);

//     // 🔹 Generate email verification token
//     const verificationToken = jwt.sign(
//       { id: newUser.id },
//       process.env.JWT_SECRET,
//       { expiresIn: "1h" }
//     );

//     const verifyUrl = `${process.env.FRONTEND_URL}/verify-email/${verificationToken}`;

//     //  Send verification email
//     await sendEmail(
//       newUser.email,
//       "Verify Your Email",
//       `Click here to verify your email: <a href="${verifyUrl}">Verify Email</a>`
//     );
//     console.log(" Verification email sent to", newUser.email);

//     // send response
//     res.status(201).json({ 
//       msg: "User registered successfully. Verification email sent!", 
//       user: newUser 
//     });

//   } catch (err) {
//     console.error(" Register error:", err.message);
//     res.status(500).json({ msg: "Signup failed", error: err.message });
//   }
// };


// //  Verify email
// exports.verifyEmail = async (req, res) => {
//   try {
//     const { token } = req.params;
//     const decoded = jwt.verify(token, process.env.JWT_SECRET);
//     const user = await User.findByPk(decoded.id);
//     if (!user) return res.status(404).json({ msg: "User not found" });

//     user.isVerified = true;
//     await user.save();

//     res.json({ msg: "Email verified successfully" });
//   } catch (err) {
//     console.error(err);
//     res.status(400).json({ msg: "Invalid token" });
//   }
// };

// //  Login
// exports.login = async (req, res) => {
//   try {
//     const { email, password } = req.body;
//     const user = await User.findOne({ where: { email } });
//     if (!user) return res.status(400).json({ msg: "Invalid credentials" });
//     if (!user.isVerified) return res.status(400).json({ msg: "Email not verified" });

//     const isMatch = await bcrypt.compare(password, user.password);
//     if (!isMatch) return res.status(400).json({ msg: "Invalid credentials" });

//     const tokens = generateTokens(user);
//     res.json({ user, ...tokens });
//   } catch (err) {
//     console.error(err);
//     res.status(500).json({ msg: "Server error" });
//   }
// };

// // Request password reset
// // requestPasswordReset
// exports.requestPasswordReset = async (req, res) => {
//   const { email } = req.body;
//   const user = await User.findOne({ email });
//   if (!user) return res.status(404).json({ msg: "User not found" });

//   const resetTokenJWT = jwt.sign(
//     { id: user.id },
//     process.env.JWT_SECRET,
//     { expiresIn: "1h" }
//   );

//   const url = `${process.env.FRONTEND_URL}/reset-password/${resetTokenJWT}`;

//   await sendEmail(
//     user.email,
//     "Reset Password",
//     `Click here to reset password: <a href="${url}">Reset</a>`
//   );

//   res.json({ msg: "Password reset link sent to email" });
// };


// //  Reset password
// exports.resetPassword = async (req, res) => {
//   try {
//     const { token } = req.params;
//     const { password } = req.body;

//     const decoded = jwt.verify(token, process.env.JWT_SECRET);
//     const user = await User.findByPk(decoded.id);
//     if (!user) return res.status(404).json({ msg: "User not found" });

//     user.password = await bcrypt.hash(password, 10);
//     await user.save();

//     res.json({ msg: "Password updated successfully" });
//   } catch (err) {
//     console.error(err);
//     res.status(400).json({ msg: "Invalid or expired token" });
//   }
// };




const bcrypt = require("bcryptjs"); 
const jwt = require("jsonwebtoken");
const crypto = require("crypto");
 const User = require('../models/user')
 const sendEmail = require("../utils/email");
const { check, validationResult } = require("express-validator"); 

const generateTokens = (user) => {
  const accessToken = jwt.sign(
    { id: user.id, role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: "15m" }
  );

  const refreshToken = jwt.sign(
    { id: user.id, role: user.role },
    process.env.JWT_REFRESH_SECRET,
    { expiresIn: "7d" }
  );

  return { accessToken, refreshToken };
};

// ✅ Register validations (array of checks)
exports.registerValidation = [
  check("name")
    .notEmpty().withMessage("Name is required")
    .isLength({ min: 3 }).withMessage("Name must be at least 3 characters"),
  
  check("email")
    .notEmpty().withMessage("Email is required")
    .isEmail().withMessage("Invalid email"),

  check("password")
    .notEmpty().withMessage("Password is required")
    .isLength({ min: 6 }).withMessage("Password must be at least 6 characters"),
];

// REGISTER
exports.register = async (req, res) => {
  try {
    // ✅ validate request
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    console.log("Body:", req.body);
    console.log(" File:", req.file);

    const { name, email, password } = req.body;
    const profileImage = req.file?.filename || null; 

    // check if email already exists
    const existingUser = await User.findOne({ where: { email } }); 
    if (existingUser) {
      console.log("User already exists with email:", email);
      return res.status(400).json({ msg: "User already exists" });
    }

    // hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // create new user
    const newUser = new User({
      name,
      email,
      password: hashedPassword,
      profileImage,
    });

    await newUser.save();
    console.log(" User saved:", newUser);

    // 🔹 Generate email verification token
    const verificationToken = jwt.sign(
      { id: newUser.id },
      process.env.JWT_SECRET,
      { expiresIn: "1h" }
    );

   const verifyUrl = `${process.env.FRONTEND_URL}/verify-email/${verificationToken}`;

    //  Send verification email
    await sendEmail(
      newUser.email,
      "Verify Your Email",
      `Click here to verify your email: <a href="${verifyUrl}">Verify Email</a>`
    );
    console.log(" Verification email sent to", newUser.email);

    // send response
    res.status(201).json({ 
      msg: "User registered successfully. Verification email sent!", 
      user: newUser 
    });
  } catch (err) {
    console.error(" Register error:", err.message);
    res.status(500).json({ msg: "Signup failed", error: err.message });
  }
};


//  Verify email
exports.verifyEmail = async (req, res) => {
  try {
    const { token } = req.params;
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findByPk(decoded.id);
    if (!user) return res.status(404).json({ msg: "User not found" });

    user.isVerified = true;
    await user.save();

    res.json({ msg: "Email verified successfully" });
  } catch (err) {
    console.error(err);
    res.status(400).json({ msg: "Invalid token" });
  }
};

//  Login
exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ where: { email } });
    if (!user) return res.status(400).json({ msg: "Invalid credentials" });
    if (!user.isVerified) return res.status(400).json({ msg: "Email not verified" });

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) return res.status(400).json({ msg: "Invalid credentials" });

    const tokens = generateTokens(user);
    res.json({ user, ...tokens });
  } catch (err) {
    console.error(err);
    res.status(500).json({ msg: "Server error" });
  }
};

// Request password reset
// requestPasswordReset
exports.requestPasswordReset = async (req, res) => {
  const { email } = req.body;
  const user = await User.findOne({ email });
  if (!user) return res.status(404).json({ msg: "User not found" });

  const resetTokenJWT = jwt.sign(
    { id: user.id },
    process.env.JWT_SECRET,
    { expiresIn: "1h" }
  );

  const url = `${process.env.FRONTEND_URL}/reset-password/${resetTokenJWT}`;

  await sendEmail(
    user.email,
    "Reset Password",
    `Click here to reset password: <a href="${url}">Reset</a>`
  );

  res.json({ msg: "Password reset link sent to email" });
};


//  Reset password
exports.resetPassword = async (req, res) => {
  try {
    const { token } = req.params;
    const { password } = req.body;

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findByPk(decoded.id);
    if (!user) return res.status(404).json({ msg: "User not found" });

    user.password = await bcrypt.hash(password, 10);
    await user.save();

    res.json({ msg: "Password updated successfully" });
  } catch (err) {
    console.error(err);
    res.status(400).json({ msg: "Invalid or expired token" });
  }
};




// //////////////////////////////////////////////////////////////////////////
