const { messaging } = require("../config/firebase");

class FCMService {
  /**
   * Gửi thông báo đến một thiết bị cụ thể
   * @param {string} token - FCM token của thiết bị
   * @param {Object} notification - Thông tin thông báo
   * @param {Object} data - Dữ liệu tùy chỉnh (optional)
   * @returns {Promise<Object>} - Kết quả gửi thông báo
   */
  async sendToDevice(token, notification, data = {}) {
    try {
      const message = {
        token: token,
        notification: {
          title: notification.title,
          body: notification.body,
          imageUrl: notification.imageUrl || undefined,
        },
        data: data,
        android: {
          priority: "high",
          notification: {
            sound: "default",
            clickAction: "FLUTTER_NOTIFICATION_CLICK",
          },
        },
        apns: {
          payload: {
            aps: {
              sound: "default",
              badge: notification.badge || 1,
            },
          },
        },
      };

      const response = await messaging.send(message);
      console.log("Successfully sent message:", response);

      return {
        success: true,
        messageId: response,
        message: "Thông báo đã được gửi thành công",
      };
    } catch (error) {
      console.error("Error sending message:", {
        code: error && error.code,
        message: error && error.message,
        info: error && error.errorInfo,
      });
      return {
        success: false,
        error:
          error &&
          (error.errorInfo || { message: error.message, code: error.code }),
        message: "Không thể gửi thông báo",
      };
    }
  }

  /**
   * Gửi thông báo đến nhiều thiết bị
   * @param {Array<string>} tokens - Mảng FCM tokens
   * @param {Object} notification - Thông tin thông báo
   * @param {Object} data - Dữ liệu tùy chỉnh (optional)
   * @returns {Promise<Object>} - Kết quả gửi thông báo
   */
  async sendToMultipleDevices(tokens, notification, data = {}) {
    try {
      const message = {
        tokens: tokens,
        notification: {
          title: notification.title,
          body: notification.body,
          imageUrl: notification.imageUrl || undefined,
        },
        data: data,
        android: {
          priority: "high",
          notification: {
            sound: "default",
            clickAction: "FLUTTER_NOTIFICATION_CLICK",
          },
        },
        apns: {
          payload: {
            aps: {
              sound: "default",
              badge: notification.badge || 1,
            },
          },
        },
      };

      const response = await messaging.sendMulticast(message);
      console.log("Successfully sent messages:", response);

      return {
        success: true,
        successCount: response.successCount,
        failureCount: response.failureCount,
        responses: response.responses,
        message: `Đã gửi thành công ${response.successCount}/${tokens.length} thông báo`,
      };
    } catch (error) {
      console.error("Error sending messages:", {
        code: error && error.code,
        message: error && error.message,
        info: error && error.errorInfo,
      });
      const rawMessageContainsBatch404 =
        (error &&
          typeof error.message === "string" &&
          error.message.includes("/batch") &&
          error.message.includes("404")) ||
        (error &&
          error.info &&
          typeof error.info.message === "string" &&
          error.info.message.includes("/batch") &&
          error.info.message.includes("404"));
      if (!rawMessageContainsBatch404) {
        return {
          success: false,
          error:
            error &&
            (error.errorInfo || { message: error.message, code: error.code }),
          message: "Không thể gửi thông báo",
        };
      }

      console.warn(
        "Batch API failed with 404. Falling back to per-token send()..."
      );
      const perTokenResults = await Promise.allSettled(
        tokens.map((t) => {
          const single = {
            token: t,
            notification: {
              title: notification.title,
              body: notification.body,
              imageUrl: notification.imageUrl || undefined,
            },
            data: data,
            android: {
              priority: "high",
              notification: {
                sound: "default",
                clickAction: "FLUTTER_NOTIFICATION_CLICK",
              },
            },
            apns: {
              payload: {
                aps: {
                  sound: "default",
                  badge: notification.badge || 1,
                },
              },
            },
          };
          return messaging.send(single);
        })
      );

      const responses = perTokenResults.map((r) => {
        if (r.status === "fulfilled") {
          return { success: true, messageId: r.value };
        }
        const err = r.reason;
        return {
          success: false,
          error:
            err && (err.errorInfo || { message: err.message, code: err.code }),
        };
      });

      const successCount = responses.filter((r) => r.success).length;
      const failureCount = responses.length - successCount;

      return {
        success: failureCount === 0,
        successCount,
        failureCount,
        responses,
        message: `Đã gửi thành công ${successCount}/${tokens.length} thông báo (fallback per-token)`,
      };
    }
  }

  /**
   * Gửi thông báo đến tất cả thiết bị đăng ký topic
   * @param {string} topic - Tên topic
   * @param {Object} notification - Thông tin thông báo
   * @param {Object} data - Dữ liệu tùy chỉnh (optional)
   * @returns {Promise<Object>} - Kết quả gửi thông báo
   */
  async sendToTopic(topic, notification, data = {}) {
    try {
      const message = {
        topic: topic,
        notification: {
          title: notification.title,
          body: notification.body,
          imageUrl: notification.imageUrl || undefined,
        },
        data: data,
        android: {
          priority: "high",
          notification: {
            sound: "default",
            clickAction: "FLUTTER_NOTIFICATION_CLICK",
          },
        },
        apns: {
          payload: {
            aps: {
              sound: "default",
              badge: notification.badge || 1,
            },
          },
        },
      };

      const response = await messaging.send(message);
      console.log("Successfully sent message to topic:", response);

      return {
        success: true,
        messageId: response,
        message: `Thông báo đã được gửi đến topic: ${topic}`,
      };
    } catch (error) {
      console.error("Error sending message to topic:", {
        code: error && error.code,
        message: error && error.message,
        info: error && error.errorInfo,
      });
      return {
        success: false,
        error:
          error &&
          (error.errorInfo || { message: error.message, code: error.code }),
        message: "Không thể gửi thông báo đến topic",
      };
    }
  }

  /**
   * Đăng ký thiết bị vào topic
   * @param {string} token - FCM token của thiết bị
   * @param {string} topic - Tên topic
   * @returns {Promise<Object>} - Kết quả đăng ký
   */
  async subscribeToTopic(token, topic) {
    try {
      const response = await messaging.subscribeToTopic(token, topic);
      console.log("Successfully subscribed to topic:", response);

      return {
        success: true,
        message: `Đã đăng ký thành công vào topic: ${topic}`,
      };
    } catch (error) {
      console.error("Error subscribing to topic:", {
        code: error && error.code,
        message: error && error.message,
        info: error && error.errorInfo,
      });
      return {
        success: false,
        error:
          error &&
          (error.errorInfo || { message: error.message, code: error.code }),
        message: "Không thể đăng ký vào topic",
      };
    }
  }

  /**
   * Hủy đăng ký thiết bị khỏi topic
   * @param {string} token - FCM token của thiết bị
   * @param {string} topic - Tên topic
   * @returns {Promise<Object>} - Kết quả hủy đăng ký
   */
  async unsubscribeFromTopic(token, topic) {
    try {
      const response = await messaging.unsubscribeFromTopic(token, topic);
      console.log("Successfully unsubscribed from topic:", response);

      return {
        success: true,
        message: `Đã hủy đăng ký thành công khỏi topic: ${topic}`,
      };
    } catch (error) {
      console.error("Error unsubscribing from topic:", {
        code: error && error.code,
        message: error && error.message,
        info: error && error.errorInfo,
      });
      return {
        success: false,
        error:
          error &&
          (error.errorInfo || { message: error.message, code: error.code }),
        message: "Không thể hủy đăng ký khỏi topic",
      };
    }
  }
}

module.exports = new FCMService();
