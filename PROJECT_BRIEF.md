# Project Brief: Website học tiếng Trung theo HSK

**1. Một câu**
Website giúp học sinh/sinh viên Việt Nam ôn thi HSK 1–3 (chuẩn 3.0) qua từ vựng chia theo bài nhỏ, luyện tô chữ Hán và hỏi đáp/đóng vai với chatbot AI.

**2. Người dùng (1 kiểu chính)**
Học sinh/sinh viên Việt Nam ôn thi chứng chỉ HSK, học chủ yếu trên **máy tính**. Website chỉ dùng nội bộ cho một nhóm nhỏ hoặc một lớp. Số người dùng: [CHƯA RÕ].

**3. Việc chính (3)**
1. **Học từ vựng HSK 1–3 (chuẩn HSK 3.0 – 1.000 từ):** trích xuất từ bộ thẻ `HSK_1-9_30_for_Vietnamsese.apkg`, chia thành các bài 20 từ gồm chữ Hán, pinyin, âm Hán Việt, nghĩa tiếng Việt, câu ví dụ và **âm thanh phát âm MP3** (từ vựng + câu ví dụ chính, dự phòng Web Speech API). Xem được 2 kiểu: **bảng từ** và **flashcard** (lật thẻ).
2. **Luyện viết:** tô theo chữ mờ bằng chuột.
3. **Chatbot AI (Gemini):** giải thích từ/ngữ pháp bằng tiếng Việt và đóng vai hội thoại bằng chữ.

**4. KHÔNG làm trong bản đầu**
- Đăng nhập, đồng bộ nhiều thiết bị, thanh toán, thu thập dữ liệu cá nhân
- Cấp HSK 4–9 (trong `.apkg` đã có sẵn nhưng để dành sau khi bản đầu chạy ổn)
- Giải nén ~12.967 file âm thanh MP3 của HSK 4–9 (~142 MB), thu âm micro / chấm luyện nói, thi thử
- Chấm đúng/sai từng nét khi viết tự do
- Flashcard lặp lại ngắt quãng (SRS), thống kê số từ đã nhớ
- Chatbot sửa câu, gợi ý bài học, yếu tố game · Tối ưu riêng cho điện thoại

**5. Trang/màn hình**
1. **Trang chủ:** chọn HSK 1 (15 bài) / HSK 2 (10 bài) / HSK 3 (25 bài)
2. **Danh sách bài** của từng cấp (20 từ/bài), có dấu "Đã học"
3. **Trang bài học:** bảng từ vựng của bài, có nút chuyển sang **flashcard** (mặt trước là chữ Hán; mặt sau là pinyin, Hán Việt, nghĩa và ví dụ; có nút Trước/Sau)
4. **Luyện viết:** chữ mờ, vùng vẽ, nút Viết lại
5. **Chatbot:** khung chat với 2 chế độ "Hỏi đáp" và "Đóng vai"

**6. Phong cách**
Mang nét văn hóa Trung Hoa: tông đỏ và vàng, có họa tiết truyền thống, chữ dễ đọc khi học lâu, ưu tiên màn hình máy tính. **Học theo `repo_design/` (Impeccable):** viết `PRODUCT.md` và `DESIGN.md`, áp dụng "craft floor" (tương phản chữ thường ≥ 4.5:1; đủ trạng thái hover, loading, lỗi, rỗng; không dùng emoji thay icon, không chữ gradient, không thẻ lồng trong thẻ; tô màu thanh cuộn và viền focus theo bảng màu). Chạy `critique` và `audit` trước khi bàn giao.

**7. Ràng buộc kỹ thuật**
- **Frontend:** JavaScript thuần với **Vite**. Luyện viết dùng thư viện Hanzi Writer.
- **Backend:** **Express (Node.js)** cung cấp API `/api/chat` gọi Gemini qua SDK `@google/genai`. Không cần database.
- **Chạy và deploy:** trên máy, Vite proxy `/api` sang Express. Khi deploy lên **Render (Free Web Service)**, Vite build ra `dist/`, một tiến trình Express duy nhất vừa phục vụ `dist/` vừa chạy `/api/chat`.
- **Gemini API gói miễn phí:** có giới hạn lượt gọi; API key chỉ đặt trong biến môi trường của Render, không lộ ra trình duyệt.
- **Nội dung:** viết script đọc SQLite (`collection.anki21`) trong `hsk_source/HSK_1-9_30_for_Vietnamsese.apkg` để xuất JSON tĩnh và trích riêng ~1.994 file MP3 phát âm (từ vựng + câu ví dụ chính, ~22 MB) cho HSK 1 (300 từ), HSK 2 (200 từ), HSK 3 (500 từ); giải mã ký tự HTML (`&#x27;`). Bỏ qua thư mục PDF `hsk_source/HSK3/` còn sót.
- **Giấy phép dữ liệu:** trường nguồn trong `.apkg` ghi nhận CC-CEDICT & CVDICT (CC BY-SA 4.0) nên chân trang cần ghi nguồn kèm link giấy phép. Quyền phân phối bộ thẻ gốc: [CHƯA RÕ — chỉ dùng nội bộ].
- **Tham khảo `hsk_flashcard/` (MIT):** học cách trình bày thẻ chữ và chia JSON theo bài.
- Tiến độ lưu bằng `localStorage` · Hạn hoàn thành: không đặt

**8. Tiêu chí nghiệm thu (bấm/nhìn)**
- [ ] Trang chủ hiện 3 thẻ HSK 1, 2, 3. Bấm vào một thẻ thì ra đúng danh sách bài (15 / 10 / 25 bài) của cấp đó.
- [ ] Bấm một bài thì thấy bảng 20 từ, đủ chữ Hán, pinyin có dấu, Hán Việt, nghĩa tiếng Việt và ví dụ; không có ô trống hay ký tự lỗi (`&#x27;`).
- [ ] Bấm "Flashcard" thì thấy thẻ chữ Hán; bấm thẻ lật ra mặt sau; bấm "Sau" sang từ kế tiếp và hiện số thứ tự (`3/20`).
- [ ] Bấm "Luyện viết" ở một từ thì thấy chữ mờ, dùng chuột tô được, bấm "Viết lại" thì nét vẽ bị xóa.
- [ ] Ở chế độ Hỏi đáp, gõ `"了 dùng thế nào?"` thì nhận được giải thích tiếng Việt kèm câu ví dụ tiếng Trung.
- [ ] Ở chế độ Đóng vai, chọn tình huống thì bot trả lời tiếng Trung kèm pinyin và hội thoại tiếp tục được.
- [ ] Chân trang có dòng ghi nguồn CC-CEDICT / CVDICT kèm link giấy phép CC BY-SA 4.0.
- [ ] Bấm "Đã học" ở một bài, nhấn F5 tải lại trang thì dấu tích vẫn còn.
- [ ] Khi Gemini lỗi hoặc hết lượt miễn phí, chatbot hiện thông báo thân thiện, trang không bị trắng.
- [ ] Mở View Source và tab Network trong DevTools không thấy API key.
- [ ] Ở màn hình 1366×768 không vỡ bố cục; lệnh `audit` của Impeccable còn 0 lỗi mức P0.
