const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const dotenv = require("dotenv");
const path = require("path");

dotenv.config();
const app = express();

// ✅ Middleware
app.use(express.json({ limit: "10mb" })); // allow base64 images up to ~10MB
app.use(
  cors({
    origin: "http://localhost:3000", // frontend
    methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    credentials: true,
  })
);
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

// ✅ Routes
const authRoutes = require("./routes/auth");
const financeRoutes = require("./routes/finance");
const attachmentRoutes = require("./routes/expenseAttachment"); // ✅ new

app.use("/api", authRoutes);
app.use("/api/finance", financeRoutes);
app.use("/api/attachments", attachmentRoutes); // ✅ added

// ✅ MongoDB connection
mongoose
  .connect(process.env.MONGO_URI, {})
  .then(() => console.log("✅ MongoDB connected"))
  .catch((err) => console.error("❌ MongoDB connection error:", err));

// Test route
app.get("/api/test", (req, res) => {
  res.json({ message: "Backend server is running!" });
});

// Default route
app.get("/", (req, res) => {
  res.json({ message: "Smart AI Finance Management Backend API" });
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ message: "Something went wrong!" });
});

// ✅ Start server
const PORT = process.env.PORT || 8080;
app.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));
