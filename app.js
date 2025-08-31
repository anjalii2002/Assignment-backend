// const express = require("express");
// const cors = require("cors");
// const cookieParser = require("cookie-parser");
// require("dotenv").config();
// const authRoutes = require('./routes/auth.route')
// const userRoutes = require("./routes/user.route");
// const multer = require("multer");
// const upload = multer({ dest: "uploads/" });


// const app = express();

// app.use(cors());
// app.use(express.json());
// app.use(cookieParser());
// app.use(express.urlencoded({ extended: true }));

// app.use('/api',authRoutes)
// app.use("/api", userRoutes);
// app.use("/uploads", express.static("uploads"));


// app.get("/", (req, res) => res.send("API is running"));

// module.exports = app;


const express = require("express");
const cors = require("cors");
const cookieParser = require("cookie-parser");
require("dotenv").config();

// routes
const authRoutes = require("./routes/auth.route");
const userRoutes = require("./routes/user.route");

const app = express();

// middlewares
app.use(cors());
app.use(express.json());
app.use(cookieParser());
app.use(express.urlencoded({ extended: true }));

// static folder for uploads (images will be accessible via /uploads/<filename>)
app.use('/uploads', express.static('uploads'));


// routes
app.use("/api", authRoutes);
app.use("/api", userRoutes);

app.get("/", (req, res) => res.send("API is running"));

module.exports = app;
