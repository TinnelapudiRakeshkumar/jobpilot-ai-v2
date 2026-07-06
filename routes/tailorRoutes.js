const express = require("express");
const router = express.Router();

const {
  analyzeTailor,
  generateTailoredResume,
} = require("../controllers/tailorController");

const upload = require("../middleware/uploadMiddleware");
const { protect } = require("../middleware/authMiddleware");

router.post(
  "/analyze",
  protect,
  upload.single("resume"),
  analyzeTailor
);

router.post(
  "/generate",
  protect,
  generateTailoredResume
);

module.exports = router;