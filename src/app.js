const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const morgan = require("morgan");
require("dotenv").config();

// Import routes
const notificationRoutes = require("./routes/notification");
const webRoutes = require("./routes/web");

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(
  helmet({
    // Allow our demo page at /web to run inline scripts/styles
    contentSecurityPolicy: false,
  })
); // Security headers
app.use(cors()); // Enable CORS
app.use(morgan("combined")); // Logging
app.use(express.json({ limit: "10mb" })); // Parse JSON bodies
app.use(express.urlencoded({ extended: true })); // Parse URL-encoded bodies

// Routes
app.use("/api/notification", notificationRoutes);
app.use("/web", webRoutes);

// Root endpoint
app.get("/", (req, res) => {
  res.json({
    success: true,
    message: "FCM Server API",
    version: "1.0.0",
    endpoints: {
      "POST /api/notification/send": "Gửi thông báo đến một thiết bị",
      "POST /api/notification/send-multiple":
        "Gửi thông báo đến nhiều thiết bị",
      "POST /api/notification/send-topic": "Gửi thông báo đến topic",
      "POST /api/notification/subscribe": "Đăng ký thiết bị vào topic",
      "POST /api/notification/unsubscribe": "Hủy đăng ký thiết bị khỏi topic",
      "GET /api/notification/health": "Kiểm tra trạng thái server",
    },
    web: "GET /web",
  });
});

// 404 handler
app.use("*", (req, res) => {
  res.status(404).json({
    success: false,
    message: "Endpoint không tồn tại",
  });
});

// Error handler
app.use((error, req, res, next) => {
  console.error("Global error handler:", error);
  res.status(500).json({
    success: false,
    message: "Lỗi server nội bộ",
    error:
      process.env.NODE_ENV === "development"
        ? error.message
        : "Something went wrong",
  });
});

// Start server
app.listen(PORT, () => {
  console.log(`🚀 FCM Server đang chạy trên port ${PORT}`);
  console.log(`📱 API Documentation: http://localhost:${PORT}`);
  console.log(
    `🔔 Health Check: http://localhost:${PORT}/api/notification/health`
  );
});

module.exports = app;
