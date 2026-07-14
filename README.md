# Plat Labs - Web Platform Security & Incident Investigation (Assessment 04)

**Ứng viên:** Đoàn Thị Trâm  
**Vị trí ứng tuyển:** QA Pentester, Developer Intern  
**Mục tiêu:** Xây dựng môi trường giả lập (Mock Web Platform & Logging System), tái hiện kỹ thuật kiểm thử bảo mật lỗ hổng Insecure File Upload dẫn đến RCE, và thực hiện điều tra sự cố (DFIR).

## 1. Kiến trúc hệ thống giả lập
- **Web Application / Server:** Node.js, Express.js (Port 3000).
- **Mock Logging System:** Tự động ghi nhận mọi sự kiện hệ thống (Audit Trail) vào `logs/system_audit.log`.
- **Vulnerability:** Unauthenticated Insecure File Upload tại endpoint `/api/v1/support/upload`.

## 2. Hướng dẫn cài đặt & Khởi chạy
```bash
# Cài đặt thư viện
npm install

# Khởi chạy máy chủ Web Platform & Logging Server
node server.js