const express = require("express");
const { getAllUsers } = require("../controllers/userController");
const router = express.Router();
const multer = require("multer");

const upload = multer({ dest: "uploads/" }); 
router.post("/users", upload.single("profileImage"), getAllUsers);
router.get("/users", getAllUsers);


module.exports = router;
