---
name: MT HSK
description: Không gian ôn thi HSK 1–3 mang thẩm mỹ thư phòng Trung Hoa đương đại — giấy Tuyên ấm, mực đậm và điểm nhấn đỏ chu sa, vàng đồng.
colors:
  paper: "#faf6ee"
  paper-subtle: "#f2ead9"
  surface: "#fffdf8"
  ink: "#1e1714"
  ink-muted: "#5b4b43"
  cinnabar: "#a8241c"
  cinnabar-deep: "#841913"
  cinnabar-tint: "#f6e6e2"
  gold: "#c7932e"
  gold-text: "#78510b"
  gold-tint: "#f7efe0"
  border: "#decdb2"
  border-strong: "#c7ad85"
typography:
  display:
    fontFamily: "'Noto Serif', 'Noto Serif SC', Georgia, serif"
    fontSize: "2.375rem"
    fontWeight: 700
    lineHeight: 1.18
    letterSpacing: "-0.02em"
  headline:
    fontFamily: "'Noto Serif', 'Noto Serif SC', Georgia, serif"
    fontSize: "1.625rem"
    fontWeight: 700
    lineHeight: 1.25
    letterSpacing: "-0.015em"
  title:
    fontFamily: "'Be Vietnam Pro', 'Noto Sans SC', system-ui, sans-serif"
    fontSize: "1.125rem"
    fontWeight: 600
    lineHeight: 1.35
    letterSpacing: "-0.01em"
  body:
    fontFamily: "'Be Vietnam Pro', 'Noto Sans SC', system-ui, sans-serif"
    fontSize: "0.96875rem"
    fontWeight: 400
    lineHeight: 1.6
    letterSpacing: "0em"
  label:
    fontFamily: "'Be Vietnam Pro', 'Noto Sans SC', system-ui, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 600
    lineHeight: 1.3
    letterSpacing: "0.01em"
rounded:
  sm: "4px"
  md: "8px"
  lg: "12px"
spacing:
  xs: "4px"
  sm: "8px"
  md: "16px"
  lg: "24px"
  xl: "32px"
  2xl: "48px"
components:
  button-primary:
    backgroundColor: "{colors.cinnabar}"
    textColor: "{colors.surface}"
    rounded: "{rounded.sm}"
    padding: "10px 20px"
  button-primary-hover:
    backgroundColor: "{colors.cinnabar-deep}"
    textColor: "{colors.surface}"
  button-secondary:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.sm}"
    padding: "10px 18px"
  button-secondary-hover:
    backgroundColor: "{colors.gold-tint}"
    textColor: "{colors.ink}"
  nav-link-active:
    backgroundColor: "{colors.cinnabar-tint}"
    textColor: "{colors.cinnabar-deep}"
    rounded: "{rounded.sm}"
    padding: "8px 14px"
  level-panel:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.md}"
    padding: "24px"
---

## Overview

**MT HSK** là công cụ học tập (chế độ *Operate* & *Read* theo Impeccable), lấy cảm hứng từ **thư phòng Hán học**: nền giấy Tuyên sáng ấm giúp học sinh/sinh viên nhìn lâu không chói mắt, kết hợp dấu ấn văn hóa Trung Hoa qua sắc đỏ chu sa của ấn triện và đường nét vàng đồng tiết chế. Giao diện ưu tiên độ rõ ràng của chữ Hán, sự mạch lạc khi chuyển qua 5 màn hình, và cảm giác tin cậy, tĩnh tại thay vì hào nhoáng.

## Colors

- **Nền giấy (Neutral):** `paper` (`#faf6ee`) làm nền trang chính; `paper-subtle` (`#f2ead9`) cho thanh công cụ và vùng đệm; `surface` (`#fffdf8`) cho các khung làm việc chính.
- **Mực chữ (Ink):** `ink` (`#1e1714`, tương phản ~15.8:1 trên `paper`) cho tiêu đề và chữ chính; `ink-muted` (`#5b4b43`, tương phản ~7.9:1 trên `paper`) cho mô tả phụ và siêu dữ liệu. Tuyệt đối không dùng xám lạnh trên nền giấy ấm.
- **Đỏ chu sa (Primary):** `cinnabar` (`#a8241c`, tương phản ~6.5:1 với chữ trắng ấm) cho nút hành động chính, ấn triện thương hiệu và chỉ báo trang đang mở; `cinnabar-deep` (`#841913`) cho trạng thái hover/active; `cinnabar-tint` (`#f6e6e2`) làm nền nhẹ cho mục điều hướng đang chọn.
- **Vàng đồng (Accent):** `gold` (`#c7932e`) chỉ dùng cho viền khung trang trí, họa tiết góc hồi văn và biểu tượng; mọi chữ mang sắc vàng trên nền sáng bắt buộc dùng `gold-text` (`#78510b`, tương phản ~6.8:1) để đạt chuẩn WCAG AA.
- **Viền (Borders):** `border` (`#decdb2`) cho đường chia mảnh; `border-strong` (`#c7ad85`) cho viền nút và trạng thái tương tác.

## Typography

- **Display & Headline:** `Noto Serif` kết hợp `Noto Serif SC` tạo chất thư tịch, sắc nét cho cả dấu tiếng Việt lẫn chữ Hán lớn.
- **Body & UI:** `Be Vietnam Pro` kết hợp `Noto Sans SC` tối ưu riêng cho dấu thanh tiếng Việt và khả năng đọc nhanh ở kích thước 14–16px.
- **Bề rộng dòng:** văn bản giải thích giới hạn `max-width: 68ch` (nằm trong khoảng 65–75ch). Số liệu bài học và bộ đếm luôn bật `font-variant-numeric: tabular-nums`.
- **Thang chữ rõ rệt:** Display `2.375rem` → Headline `1.625rem` → Title `1.125rem` → Body `0.96875rem` → Label `0.875rem`.

## Layout

- **Mục tiêu màn hình:** tối ưu cho máy tính `1366×768` với khung chứa trung tâm tối đa `1180px` (`padding-inline: 32px`), không bao giờ sinh thanh cuộn ngang.
- **Nhịp khoảng cách:** tách bạch nhóm nội dung bằng các bội số 8px (`8 / 16 / 24 / 32 / 48px`); khoảng cách phía trên tiêu đề luôn lớn hơn phía dưới tiêu đề.
- **Cấu trúc cố định 3 phần:** thanh đầu trang (header dính nhẹ có thương hiệu MT HSK và 5 mục điều hướng), vùng nội dung chính (`min-height` vừa đủ để chân trang luôn neo gọn đáy màn hình), và chân trang ghi nguồn CC-CEDICT / CVDICT.
- **Trang chủ:** trình bày 3 cấp HSK 1–3 dạng 3 cột ngang cân đối ngay trong tầm mắt ở `1366×768`, kèm phần tóm lược ngắn về 3 việc học chính của sản phẩm mà không lặp lại dạng thẻ lồng thẻ.

## Elevation & Depth

- Giao diện ưu tiên **phân lớp bằng sắc độ và đường viền giấy** thay vì bóng đổ nặng.
- Bóng đổ khi có (ví dụ lúc hover khung chọn cấp HSK) luôn mang độ lệch mềm ấm (`0 10px 24px -10px rgba(48, 28, 18, 0.14)`), tuyệt đối không dùng bóng cứng kiểu neobrutalist hay vầng sáng không độ lệch.

## Shapes

- Góc bo tiết chế gợi cảm giác trang sách và khung gỗ: `4px` (`sm`) cho nút bấm, thẻ nhãn và ô điều khiển; `8px` (`md`) cho khung nội dung chính; `12px` (`lg`) cho khung nổi bật lớn.
- Họa tiết truyền thống chỉ xuất hiện ở mức tinh tế: đường viền hồi văn mảnh dạng SVG ở dải trang trí đầu trang và dấu ấn vuông (triện đỏ `MT`) cạnh tên thương hiệu.

## Components

- **Thanh điều hướng:** 5 liên kết phẳng (Trang chủ, Danh sách bài, Bài học, Luyện viết, Chatbot) kèm icon SVG nét `1.75px` đồng nhất; mục đang chọn nổi bằng nền `cinnabar-tint`, chữ `cinnabar-deep` và gạch chân đỏ chu sa.
- **Nút bấm:** có đủ trạng thái mặc định, `:hover`, `:active`, `:focus-visible` (viền vòng 2px màu `cinnabar` cách 2px) và `:disabled` rõ ràng.
- **Công tắc chuyển chế độ (Segmented Control):** dùng cho Bảng từ / Flashcard ở màn Bài học và Hỏi đáp / Đóng vai ở màn Chatbot; đặt trên nền `paper-subtle`, mục chọn nổi bằng nền `surface` và viền `border-strong`.
- **Trạng thái rỗng (Empty State):** đặt trên một bề mặt giấy thống nhất (không lồng thẻ vào thẻ), có biểu tượng SVG mảnh, tiêu đề rõ việc màn hình này sẽ làm, giải thích ngắn đang ở Lát 1 và nút điều hướng bước kế tiếp hợp lý.
- **Bề mặt trình duyệt:** tô đồng bộ `::selection` (nền `cinnabar-tint`, chữ `cinnabar-deep`), `caret-color` (`cinnabar`), thanh cuộn tùy biến (`paper-subtle` / `border-strong`), và `text-underline-offset: 0.22em`.

## Do's and Don'ts

- **Nên làm:** dùng khoảng thở rộng trên nền giấy Tuyên; giữ sắc đỏ chu sa làm điểm neo thị giác có chủ đích; dùng chữ Hán cỡ lớn có chủ ý như yếu tố đồ họa tự nhiên (ví dụ con số HSK kèm chữ 级 hoặc ấn triện).
- **Không làm (Craft Floor):**
  - Không đặt kicker/eyebrow chữ in hoa nhỏ phía trên tiêu đề chính.
  - Không lồng thẻ vào trong thẻ (nested cards).
  - Không vẽ thanh màu dọc một bên hộp bo góc.
  - Không dùng chữ gradient, kính mờ (glassmorphism) trang trí, hay bóng đổ cứng `4px 4px 0`.
  - Không dùng emoji thay cho hệ icon SVG.
