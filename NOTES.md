# NOTES — Quy tắc dự án MT HSK

## Công nghệ
- Frontend: Vite + HTML/CSS/JS thuần (ES modules), không React/Vue/Tailwind.
- Luyện viết: thư viện Hanzi Writer.
- Backend: Express (Node.js) với API `/api/chat` gọi Gemini qua `@google/genai`, không database.
- Lưu tiến độ: `localStorage` trên trình duyệt.
- Deploy: Render gói miễn phí, Express phục vụ cả `dist/` và `/api/chat`.

## Quy ước nội dung
- Giao diện tiếng Việt, ưu tiên máy tính `1366×768`, chữ tương phản ≥ 4.5:1.
- Dữ liệu HSK 1–3 chuẩn 3.0 (1.000 từ, 20 từ/bài) trích xuất từ `hsk_source/HSK_1-9_30_for_Vietnamsese.apkg`.
- Mỗi từ gồm: chữ Hán, pinyin có dấu, Hán Việt, nghĩa tiếng Việt, ví dụ và âm thanh MP3 (từ vựng + câu ví dụ chính trích từ `.apkg` cho HSK 1–3, dự phòng Web Speech API); giải mã sạch ký tự HTML (`&#x27;`).
- Chân trang ghi nguồn CC-CEDICT & CVDICT kèm link giấy phép CC BY-SA 4.0.
- Thông tin chưa cung cấp (tên lớp/nhóm, số người dùng) ghi `[CẦN ĐIỀN]`, không tự bịa.

## Điều cấm
- Không tự thêm thư viện ngoài kế hoạch.
- Không để lộ `GEMINI_API_KEY` ra trình duyệt, mã nguồn hoặc git.
- Không làm tính năng ngoài bản đầu: đăng nhập, thanh toán, dữ liệu cá nhân, HSK 4–9 (và MP3 của HSK 4–9), luyện nói/thu âm micro, thi thử.
- Không làm: chấm nét tự do, SRS, yếu tố game, tối ưu riêng cho điện thoại.
- Không vi phạm craft floor (`DESIGN.md`): không emoji thay icon, không chữ gradient, không thẻ lồng thẻ, không kicker trên tiêu đề.
- Không sửa `hsk_source/`, `hsk_flashcard/`, `repo_design/` và không tự ý sửa file đã chốt.

## Cách làm việc
- Làm lần lượt từng lát cắt, không đụng phần đã chạy đúng.
- Trước khi sửa: nêu kế hoạch, giả định, danh sách file sẽ sửa và chờ đồng ý.
- Thiếu thông tin thì hỏi, không tự đoán.
- Sau khi làm: liệt kê file đã sửa, đã chạy thử gì và chưa chạy thử gì.
