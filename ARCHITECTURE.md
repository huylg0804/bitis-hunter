# Kiến trúc backend Bitis Hunter

Dự án hiện được tổ chức theo 4 lớp chính, phù hợp với yêu cầu của bạn:

1. Gateway / Listener
   - Module: `src/mqttGateway.js`
   - Vai trò: Kết nối tới MQTT Broker và subscribe topic nhận dữ liệu từ ESP32.
   - Thực tế: Đây là "đôi tai" của hệ thống, lắng nghe luồng dữ liệu sinh tồn liên tục.

2. Business Logic / Controller
   - Modules: `src/parser.js`, `src/pipeline.js`, `src/alerts.js`
   - Vai trò: Parse JSON, validate dữ liệu, chạy pipeline xử lý, và gọi cơ chế cảnh báo.
   - Thực tế: Khi MQTT message đến, pipeline xử lý qua các bước: parse → validate → save → check danger → alert.

3. Database / Storage Layer
   - Module: `src/firebase.js`
   - Vai trò: Khởi tạo Firebase Admin, lưu log vào Firestore và cập nhật document `patient_status/latest`.
   - Thực tế: Frontend có thể sử dụng `onSnapshot` trên `patient_status/latest` để nhận cập nhật real-time.

4. Third-party Integration
   - Module: `src/alerts.js`
   - Vai trò: Gọi Telegram Bot API và Twilio SMS API khi cần báo động.
   - Thực tế: Backend đóng vai trò "cổng ra" để phát thông báo khẩn cấp ra thế giới bên ngoài.

## Pipeline Flow

```
MQTT Message → Parser → Validator → Database → Danger Check → Alerts
     ↓           ↓         ↓         ↓           ↓           ↓
   Raw JSON   Sensor    Valid?    Save       Danger?   Telegram/
   String     Data                Packet     Status    Twilio
```

## Launcher

- `backend.js`
  - **Glue Code Only**: Chỉ import và khởi tạo services
  - Không chứa business logic
  - Thêm graceful shutdown handlers

## HTTP Gateway

- Module: `src/httpServer.js`
- Endpoint hiện có:
  - `GET /` - Trang chủ với thông báo backend đang chạy
  - `GET /health` - Kiểm tra trạng thái server
  - `GET /latest` - Lấy dữ liệu sensor mới nhất (có thể cần auth)
