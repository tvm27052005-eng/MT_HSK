import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createApp } from './app.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const envPath = path.join(rootDir, '.env');

// Nạp biến môi trường từ .env (nếu có) bằng hàm tích hợp sẵn của Node 24
if (fs.existsSync(envPath) && typeof process.loadEnvFile === 'function') {
  try {
    process.loadEnvFile(envPath);
  } catch {
    // Bỏ qua nếu .env trống hoặc chưa hợp lệ; /api/chat sẽ báo trạng thái thân thiện
  }
}

const port = Number(process.env.PORT) || 3001;
const app = createApp();

app.listen(port, () => {
  console.log(`MT HSK API server đang chạy tại http://127.0.0.1:${port}`);
});
