const express = require('express');
const multer = require('multer');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = 3000;

app.use(express.json());
app.use(express.static('public'));
// === TRANG CHỦ GIẢ LẬP (Dành cho Giám khảo xem) ===
app.get('/', (req, res) => {
    res.send(`
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 50px auto; padding: 20px; border: 1px solid #ccc; border-radius: 8px; box-shadow: 2px 2px 10px rgba(0,0,0,0.1);">
            <h2 style="color: #2c3e50;">🛡️ Plat Labs - Web Platform Security Assessment</h2>
            <p><strong>Trạng thái hệ thống:</strong> <span style="color: green; font-weight: bold;">Đang hoạt động (Running)</span></p>
            <hr>
            <h3>Danh sách API Endpoints:</h3>
            <ul>
                <li><a href="/api/v1/health"><b>GET /api/v1/health</b></a> - Kiểm tra trạng thái hệ thống</li>
                <li><b>POST /api/v1/support/upload</b> - API Tải file hỗ trợ (Vulnerable Endpoint - Insecure File Upload)</li>
            </ul>
            <p style="font-size: 13px; color: #555;"><i>* Để chạy kiểm thử bảo mật (PoC), vui lòng mở Terminal và chạy lệnh: <code>node poc/exploit.js</code></i></p>
        </div>
    `);
});

// === 1. MOCK LOGGING SYSTEM (Giả lập hệ thống ghi log của doanh nghiệp) ===
const logDirectory = path.join(__dirname, 'logs');
if (!fs.existsSync(logDirectory)) fs.mkdirSync(logDirectory);

function writeAuditLog(action, status, details, ip) {
    const timestamp = new Date().toISOString();
    const logEntry = `[${timestamp}] [IP: ${ip}] [ACTION: ${action}] [STATUS: ${status}] - ${JSON.stringify(details)}\n`;
    fs.appendFileSync(path.join(logDirectory, 'system_audit.log'), logEntry);
    console.log(logEntry.trim());
}

// === 2. WEB APPLICATION ENDPOINTS ===
app.get('/api/v1/health', (req, res) => {
    writeAuditLog('HEALTH_CHECK', 'SUCCESS', { endpoint: '/api/v1/health' }, req.ip);
    res.status(200).json({ status: 'OK', system: 'Plat Labs Web Platform v1.0' });
});

// === 3. VULNERABLE ENDPOINT (Lỗ hổng: Không kiểm tra định dạng file upload) ===
const uploadDir = path.join(__dirname, 'public/uploads');
if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true });

const storage = multer.diskStorage({
    destination: (req, file, cb) => cb(null, uploadDir),
    filename: (req, file, cb) => {
        // LỖ HỔNG: Giữ nguyên tên file của người dùng mà không đổi tên hoặc lọc đuôi .js, .php, .sh
        cb(null, file.originalname);
    }
});
const upload = multer({ storage: storage });

app.post('/api/v1/support/upload', upload.single('attachment'), (req, res) => {
    const ip = req.ip || req.connection.remoteAddress;
    if (!req.file) {
        writeAuditLog('FILE_UPLOAD', 'FAILED', { reason: 'No file provided' }, ip);
        return res.status(400).json({ error: 'Vui lòng chọn file đính kèm!' });
    }

    // Ghi log hành vi upload file
    writeAuditLog('FILE_UPLOAD', 'SUCCESS', { 
        filename: req.file.originalname, 
        size: req.file.size,
        path: `/uploads/${req.file.originalname}` 
    }, ip);

    res.status(201).json({
        message: 'Tải file hỗ trợ thành công!',
        url: `/uploads/${req.file.originalname}`
    });
});

app.listen(PORT, () => {
    console.log(`[+] Plat Labs Web Server đang chạy tại: http://localhost:${PORT}`);
    console.log(`[+] Hệ thống Mock Logging đã sẵn sàng tại thư mục /logs`);
});