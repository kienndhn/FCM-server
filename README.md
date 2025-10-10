# FCM Server - Firebase Cloud Messaging Server

Server Node.js để gửi thông báo push thông qua Firebase Cloud Messaging (FCM).

## 🚀 Tính năng

- ✅ Gửi thông báo đến một thiết bị cụ thể
- ✅ Gửi thông báo đến nhiều thiết bị cùng lúc
- ✅ Gửi thông báo đến topic (nhóm thiết bị)
- ✅ Đăng ký/hủy đăng ký thiết bị vào topic
- ✅ Hỗ trợ cả Android và iOS
- ✅ API RESTful đơn giản và dễ sử dụng
- ✅ Logging và error handling

## 📋 Yêu cầu hệ thống

- Node.js >= 16.0.0
- Firebase project với FCM enabled
- Service Account Key từ Firebase Console

## 🛠️ Cài đặt

### 1. Clone repository và cài đặt dependencies

```bash
cd fcm-server
npm install
```

### 2. Cấu hình Firebase

1. Truy cập [Firebase Console](https://console.firebase.google.com/)
2. Chọn project của bạn
3. Vào **Project Settings** > **Service Accounts**
4. Click **Generate new private key**
5. Tải file JSON và lưu vào thư mục project

### 3. Cấu hình Environment Variables

Copy file `env.example` thành `.env` và điền thông tin:

```bash
cp env.example .env
```

Điền thông tin Firebase vào file `.env`:

```env
# Firebase Configuration
FIREBASE_PROJECT_ID=your-project-id
FIREBASE_PRIVATE_KEY_ID=your-private-key-id
FIREBASE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\nyour-private-key\n-----END PRIVATE KEY-----\n"
FIREBASE_CLIENT_EMAIL=firebase-adminsdk-xxxxx@your-project-id.iam.gserviceaccount.com
FIREBASE_CLIENT_ID=your-client-id
FIREBASE_AUTH_URI=https://accounts.google.com/o/oauth2/auth
FIREBASE_TOKEN_URI=https://oauth2.googleapis.com/token
FIREBASE_AUTH_PROVIDER_X509_CERT_URL=https://www.googleapis.com/oauth2/v1/certs
FIREBASE_CLIENT_X509_CERT_URL=https://www.googleapis.com/robot/v1/metadata/x509/firebase-adminsdk-xxxxx%40your-project-id.iam.gserviceaccount.com

# Server Configuration
PORT=3000
NODE_ENV=development
```

### 4. Chạy server

```bash
# Development mode
npm run dev

# Production mode
npm start
```

Server sẽ chạy trên `http://localhost:3000`

## 📚 API Documentation

### Base URL

```
http://localhost:3000/api/notification
```

### 1. Gửi thông báo đến một thiết bị

**POST** `/send`

```json
{
  "token": "FCM_TOKEN_CỦA_THIẾT_BỊ",
  "notification": {
    "title": "Tiêu đề thông báo",
    "body": "Nội dung thông báo",
    "imageUrl": "https://example.com/image.jpg" // Optional
  },
  "data": {
    "customKey": "customValue" // Optional
  }
}
```

**Response:**

```json
{
  "success": true,
  "messageId": "projects/your-project/messages/123456789",
  "message": "Thông báo đã được gửi thành công"
}
```

### 2. Gửi thông báo đến nhiều thiết bị

**POST** `/send-multiple`

```json
{
  "tokens": ["FCM_TOKEN_1", "FCM_TOKEN_2", "FCM_TOKEN_3"],
  "notification": {
    "title": "Tiêu đề thông báo",
    "body": "Nội dung thông báo"
  },
  "data": {
    "customKey": "customValue"
  }
}
```

**Response:**

```json
{
  "success": true,
  "successCount": 2,
  "failureCount": 1,
  "message": "Đã gửi thành công 2/3 thông báo"
}
```

### 3. Gửi thông báo đến topic

**POST** `/send-topic`

```json
{
  "topic": "news",
  "notification": {
    "title": "Tin tức mới",
    "body": "Có tin tức mới cập nhật"
  },
  "data": {
    "newsId": "123"
  }
}
```

### 4. Đăng ký thiết bị vào topic

**POST** `/subscribe`

```json
{
  "token": "FCM_TOKEN_CỦA_THIẾT_BỊ",
  "topic": "news"
}
```

### 5. Hủy đăng ký thiết bị khỏi topic

**POST** `/unsubscribe`

```json
{
  "token": "FCM_TOKEN_CỦA_THIẾT_BỊ",
  "topic": "news"
}
```

### 6. Kiểm tra trạng thái server

**GET** `/health`

**Response:**

```json
{
  "success": true,
  "message": "FCM Server đang hoạt động bình thường",
  "timestamp": "2024-01-01T00:00:00.000Z"
}
```

## 🧪 Testing với cURL

### Gửi thông báo đến một thiết bị

```bash
curl -X POST http://localhost:3000/api/notification/send \
  -H "Content-Type: application/json" \
  -d '{
    "token": "YOUR_FCM_TOKEN",
    "notification": {
      "title": "Test Notification",
      "body": "This is a test message"
    },
    "data": {
      "type": "test"
    }
  }'
```

### Gửi thông báo đến nhiều thiết bị

```bash
curl -X POST http://localhost:3000/api/notification/send-multiple \
  -H "Content-Type: application/json" \
  -d '{
    "tokens": ["TOKEN_1", "TOKEN_2"],
    "notification": {
      "title": "Bulk Notification",
      "body": "Message to multiple devices"
    }
  }'
```

## 📱 Lấy FCM Token từ ứng dụng

### React Native

```javascript
import messaging from "@react-native-firebase/messaging";

// Lấy FCM token
const getFCMToken = async () => {
  try {
    const token = await messaging().getToken();
    console.log("FCM Token:", token);
    return token;
  } catch (error) {
    console.error("Error getting FCM token:", error);
  }
};
```

### Flutter

```dart
import 'package:firebase_messaging/firebase_messaging.dart';

// Lấy FCM token
Future<String?> getFCMToken() async {
  try {
    String? token = await FirebaseMessaging.instance.getToken();
    print('FCM Token: $token');
    return token;
  } catch (e) {
    print('Error getting FCM token: $e');
    return null;
  }
}
```

## 🔧 Cấu trúc project

```
fcm-server/
├── src/
│   ├── config/
│   │   └── firebase.js          # Cấu hình Firebase Admin SDK
│   ├── routes/
│   │   └── notification.js      # API routes
│   ├── services/
│   │   └── fcmService.js       # FCM service logic
│   └── app.js                   # Main server file
├── package.json
├── env.example
└── README.md
```

## 🚨 Lưu ý quan trọng

1. **Bảo mật**: Không commit file `.env` vào git
2. **FCM Token**: Token có thể thay đổi, cần cập nhật thường xuyên
3. **Rate Limiting**: Firebase có giới hạn số lượng thông báo gửi
4. **Testing**: Luôn test trên thiết bị thật, không chỉ simulator

## 🐛 Troubleshooting

### Lỗi "Invalid registration token"

- Kiểm tra FCM token có đúng không
- Token có thể đã hết hạn hoặc không hợp lệ

### Lỗi "Permission denied"

- Kiểm tra Service Account key
- Đảm bảo project ID đúng

### Thông báo không hiển thị

- Kiểm tra cấu hình notification trên client
- Đảm bảo app có quyền hiển thị thông báo

## 📄 License

MIT License

# FMC
