require("dotenv").config();

const express = require("express");
const connectDB = require("./public/config/db");
const authRoutes = require("./routes/auth");
const { chatWithAI } = require("./services/openaiService");
const { analyzeResume } = require("./controllers/resumeController");
const upload = require("./middleware/uploadMiddleware");
const { protect } = require("./middleware/authMiddleware");
const app = express();
connectDB();

app.use(express.json());
app.use(express.static("public"));
app.use("/api/auth", authRoutes);


// AI Chat Route
app.post("/chat", async (req, res) => {
  try {
    const { message } = req.body;

    if (!message) {
      return res.status(400).json({
        error: "Message is required",
      });
    }

    const reply = await chatWithAI(message);

    res.json({
      success: true,
      reply,
    });

  } catch (error) {
    console.error(error);

    res.status(500).json({
      success: false,
      error: "Something went wrong",
    });
  }
});

app.post(
  "/resume/analyze",
  protect,
  upload.single("resume"),
  analyzeResume
);
module.exports = app;