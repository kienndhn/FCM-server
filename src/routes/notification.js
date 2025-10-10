const express = require("express");
const router = express.Router();
const fcmService = require("../services/fcmService");

/**
 * @route POST /api/notification/send
 * @desc Gửi thông báo đến một thiết bị
 * @access Public
 */
router.post("/send", async (req, res) => {
  try {
    const { token, notification, data } = req.body;
    console.log("[POST /send] Incoming:", {
      hasToken: Boolean(token),
      notification,
      hasData: data && Object.keys(data || {}).length > 0,
    });
    // Validation
    if (!token) {
      return res.status(400).json({
        success: false,
        message: "FCM token là bắt buộc",
      });
    }

    if (!notification || !notification.title || !notification.body) {
      return res.status(400).json({
        success: false,
        message: "Title và body của thông báo là bắt buộc",
      });
    }

    const result = await fcmService.sendToDevice(token, notification, data);
    console.log("[POST /send] Result:", result);

    if (result.success) {
      res.status(200).json(result);
    } else {
      res.status(500).json(result);
    }
  } catch (error) {
    console.error("Error in /send endpoint:", error);
    res.status(500).json({
      success: false,
      message: "Lỗi server",
      error:
        error &&
        (error.errorInfo || { message: error.message, code: error.code }),
    });
  }
});

/**
 * @route POST /api/notification/send-multiple
 * @desc Gửi thông báo đến nhiều thiết bị
 * @access Public
 */
router.post("/send-multiple", async (req, res) => {
  try {
    const { tokens, notification, data } = req.body;

    // Validation
    if (!tokens || !Array.isArray(tokens) || tokens.length === 0) {
      return res.status(400).json({
        success: false,
        message: "Mảng FCM tokens là bắt buộc và không được rỗng",
      });
    }

    if (!notification || !notification.title || !notification.body) {
      return res.status(400).json({
        success: false,
        message: "Title và body của thông báo là bắt buộc",
      });
    }

    const result = await fcmService.sendToMultipleDevices(
      tokens,
      notification,
      data
    );

    if (result.success) {
      res.status(200).json(result);
    } else {
      res.status(500).json(result);
    }
  } catch (error) {
    console.error("Error in /send-multiple endpoint:", error);
    res.status(500).json({
      success: false,
      message: "Lỗi server",
      error: error.message,
    });
  }
});

/**
 * @route POST /api/notification/send-topic
 * @desc Gửi thông báo đến topic
 * @access Public
 */
router.post("/send-topic", async (req, res) => {
  try {
    const { topic, notification, data } = req.body;

    // Validation
    if (!topic) {
      return res.status(400).json({
        success: false,
        message: "Topic là bắt buộc",
      });
    }

    if (!notification || !notification.title || !notification.body) {
      return res.status(400).json({
        success: false,
        message: "Title và body của thông báo là bắt buộc",
      });
    }

    const result = await fcmService.sendToTopic(topic, notification, data);

    if (result.success) {
      res.status(200).json(result);
    } else {
      res.status(500).json(result);
    }
  } catch (error) {
    console.error("Error in /send-topic endpoint:", error);
    res.status(500).json({
      success: false,
      message: "Lỗi server",
      error: error.message,
    });
  }
});

/**
 * @route POST /api/notification/subscribe
 * @desc Đăng ký thiết bị vào topic
 * @access Public
 */
router.post("/subscribe", async (req, res) => {
  try {
    const { token, topic } = req.body;

    // Validation
    if (!token || !topic) {
      return res.status(400).json({
        success: false,
        message: "FCM token và topic là bắt buộc",
      });
    }

    const result = await fcmService.subscribeToTopic(token, topic);

    if (result.success) {
      res.status(200).json(result);
    } else {
      res.status(500).json(result);
    }
  } catch (error) {
    console.error("Error in /subscribe endpoint:", error);
    res.status(500).json({
      success: false,
      message: "Lỗi server",
      error: error.message,
    });
  }
});

/**
 * @route POST /api/notification/unsubscribe
 * @desc Hủy đăng ký thiết bị khỏi topic
 * @access Public
 */
router.post("/unsubscribe", async (req, res) => {
  try {
    const { token, topic } = req.body;

    // Validation
    if (!token || !topic) {
      return res.status(400).json({
        success: false,
        message: "FCM token và topic là bắt buộc",
      });
    }

    const result = await fcmService.unsubscribeFromTopic(token, topic);

    if (result.success) {
      res.status(200).json(result);
    } else {
      res.status(500).json(result);
    }
  } catch (error) {
    console.error("Error in /unsubscribe endpoint:", error);
    res.status(500).json({
      success: false,
      message: "Lỗi server",
      error: error.message,
    });
  }
});

/**
 * @route GET /api/notification/health
 * @desc Kiểm tra trạng thái server
 * @access Public
 */
router.get("/health", (req, res) => {
  res.status(200).json({
    success: true,
    message: "FCM Server đang hoạt động bình thường",
    timestamp: new Date().toISOString(),
  });
});

module.exports = router;
