# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack

- **Frontend:** HTML, CSS, JavaScript thuần (ES modules), đóng gói bằng Vite. Không dùng framework giao diện (React/Vue/Tailwind).
- **Luyện viết (từ Lát 3):** thư viện Hanzi Writer.
- **Backend (từ Lát 5):** Express (Node.js) cung cấp `/api/chat` gọi Gemini API qua SDK `@google/genai`, không dùng database.
- **Lưu tiến độ (từ Lát 2):** `localStorage` trên trình duyệt.
- **Triển khai (từ Lát 6):** Render gói miễn phí (Free Web Service), một tiến trình Express duy nhất phục vụ cả giao diện tĩnh `dist/` lẫn `/api/chat`.

## Users

- **Người dùng chính (1 kiểu):** Học sinh và sinh viên Việt Nam đang ôn thi chứng chỉ HSK 1–3 (chuẩn 3.0), học chủ yếu trên **máy tính** (khung chuẩn `1366×768`).
- **Phạm vi sử dụng:** Dùng nội bộ cho một nhóm nhỏ hoặc một lớp học. Tên lớp/nhóm và số người dùng cụ thể: `[CẦN ĐIỀN]`.

## Product Purpose

**MT HSK** giúp người học Việt Nam ôn từ vựng HSK 1–3 (chuẩn 3.0, tổng 1.000 từ) theo từng bài nhỏ 20 từ, kết hợp xem bảng từ & lật flashcard, luyện tô chữ Hán theo nét mờ bằng chuột, và hỏi đáp ngữ pháp / đóng vai hội thoại tiếng Trung bằng chữ với chatbot AI (Gemini).

Thành công của bản đầu được đo bằng khả năng hoàn thành trơn tru 3 việc chính (học từ vựng, tô chữ, hỏi đáp/đóng vai AI) không cần đăng nhập, không bị lộ API key, và đọc dễ chịu khi học lâu trên màn hình máy tính.

## Operating Context

- Người học mở trang trên trình duyệt máy tính để ôn từng bài 20 từ (HSK 1: 15 bài, HSK 2: 10 bài, HSK 3: 25 bài), tự đánh dấu "Đã học" trên máy cá nhân.
- Không có tài khoản đăng nhập, thanh toán hay đồng bộ đa thiết bị; mọi trải nghiệm phải mở ra dùng ngay.
- Khi dùng Chatbot ở bản đầy đủ, người học phụ thuộc vào hạn mức gọi miễn phí của Gemini API nên cần thông báo trạng thái rõ ràng khi tải hoặc gặp giới hạn lượt gọi.

## Capabilities and Constraints

- **3 việc chính trong bản đầu:**
  1. Học từ vựng HSK 1–3 chuẩn 3.0 theo 2 chế độ: Bảng từ và Flashcard (lật thẻ, Trước/Sau) kèm nút nghe phát âm MP3 cho từ vựng và câu ví dụ (dự phòng Web Speech API).
  2. Luyện viết chữ Hán dạng tô theo chữ mờ bằng chuột, có nút "Viết lại".
  3. Chatbot AI (Gemini) với 2 chế độ: Hỏi đáp tiếng Việt (kèm ví dụ tiếng Trung) và Đóng vai hội thoại (tiếng Trung kèm pinyin).
- **Ngoài phạm vi bản đầu (KHÔNG làm):** đăng nhập, thanh toán, thu thập dữ liệu cá nhân, HSK 4–9 (gồm cả MP3 HSK 4–9), luyện nói/thu âm micro, thi thử, chấm đúng/sai từng nét viết tự do, SRS (lặp lại ngắt quãng), thống kê số từ đã nhớ, sửa câu/gợi ý bài học, yếu tố game, tối ưu riêng cho điện thoại.
- **Giấy phép dữ liệu:** chân trang phải giữ dòng ghi nguồn từ điển CC-CEDICT / CVDICT kèm đường dẫn giấy phép CC BY-SA 4.0 (`https://creativecommons.org/licenses/by-sa/4.0/`).
- **Quyền phân phối bộ thẻ gốc `.apkg`:** `[CẦN ĐIỀN — chỉ dùng nội bộ]`.

## Brand Commitments

- **Tên sản phẩm:** MT HSK.
- **Phong cách bắt buộc:** Mang nét văn hóa Trung Hoa (tông đỏ và vàng, họa tiết truyền thống tiết chế), nhưng phải sạch, sáng, chữ dễ đọc khi học lâu trên màn hình máy tính.
- **Ngôn ngữ giao diện:** Tiếng Việt tự nhiên, súc tích cho toàn bộ điều khiển và hướng dẫn; tiếng Trung (giản thể) và pinyin cho nội dung học.

## Evidence on Hand

- `PROJECT_BRIEF.md`: bản đặc tả chốt phạm vi 8 mục và tiêu chí nghiệm thu.
- `NOTES.md`: kế hoạch triển khai theo 6 lát cắt độc lập.
- `hsk_source/HSK_1-9_30_for_Vietnamsese.apkg`: nguồn dữ liệu chuẩn HSK 3.0 (chưa giải nén ở Lát 1; trích xuất JSON ở Lát 4).
- `hsk_flashcard/`: repo tham khảo cách trình bày thẻ từ và cấu trúc JSON (MIT; không dùng dữ liệu tiếng Anh).
- `repo_design/impeccable/`: bộ hướng dẫn và kiểm chuẩn thiết kế Impeccable.
- Chưa có số liệu người dùng thực tế, đánh giá học viên, hay logo đồ họa riêng (`[CẦN ĐIỀN]`).

## Product Principles

1. **Mở ra là học ngay:** Không rào cản đăng nhập, điều hướng phẳng tối đa 2 lần bấm là vào đúng bài hoặc công cụ.
2. **Đọc lâu không mỏi:** Văn hóa Trung Hoa thể hiện qua chất liệu giấy Tuyên, sắc đỏ chu sa và đường nét vàng đồng tiết chế — không để màu nóng lấn át chữ Hán và nghĩa tiếng Việt.
3. **Mọi màn hình đều có lời giải thích rõ:** Kể cả khi chưa có dữ liệu hoặc gặp lỗi, người học luôn biết chuyện gì đang diễn ra và bước tiếp theo là gì.

## Accessibility & Inclusion

- Tương phản chữ thường và chữ giữ chỗ (placeholder) ≥ 4.5:1; chữ lớn ≥ 3:1.
- Hỗ trợ đầy đủ điều hướng bàn phím (`Tab`, `:focus-visible` rõ nét theo bảng màu) và tôn trọng cài đặt `prefers-reduced-motion`.
- Toàn bộ giao diện hoạt động chuẩn ở độ phân giải máy tính `1366×768` không tràn ngang.
