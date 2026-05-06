# TikTok Shop Creator Auto Add Extension (Manifest V3)

Chrome Extension này tự động thêm creator trên TikTok Shop Partner bằng cách đọc dữ liệu từ file CSV và thao tác trực tiếp trên DOM.

## 1) Cách load extension vào Chrome

1. Mở `chrome://extensions/`
2. Bật **Developer mode**
3. Chọn **Load unpacked**
4. Chọn thư mục project (thư mục chứa `manifest.json`)

## 2) Cách sử dụng

1. Mở tab TikTok Shop Partner: `https://partner.tiktokshop.com/...`
2. Click icon extension để mở popup
3. Chọn **Chọn file CSV**
4. Sau khi load thành công, bấm **Bắt đầu tự động hoá**
5. Theo dõi tiến độ theo từng dòng và tổng kết cuối cùng trong popup

## 3) Định dạng CSV bắt buộc

Header phải có đúng các cột:

- `username`
- `expiry_date`

Ví dụ:

```csv
username,expiry_date
creator_abc,2025-12-31
creator_xyz,30/06/2026
```

Hỗ trợ date format:

- `YYYY-MM-DD`
- `DD/MM/YYYY` (sẽ được chuẩn hoá về `YYYY-MM-DD` trước khi gửi vào form)

## 4) Cơ chế automation

- Popup parse CSV bằng JavaScript thuần
- Popup gửi từng dòng sang content script theo protocol:
  - `popup -> content`: `{ action: "ADD_CREATOR", payload: { username, expiry_date } }`
  - `content -> popup`: `{ success, username, message }`
- Nếu một dòng lỗi, extension log lỗi, đóng form hiện tại và tiếp tục dòng tiếp theo
- Delay ngẫu nhiên 1-2 giây sau mỗi dòng thành công

## 5) Cập nhật selector khi TikTok đổi UI

Nếu TikTok Shop thay đổi giao diện, bạn cần update selector trong `content/content.js`:

- Nút mở form Add Creator: trong `runSingleAttempt()`, biến `addCreatorBtn`
- Input username: biến `usernameInput`
- Input expiry date: biến `expiryInput`
- Nút submit/confirm: biến `submitBtn`
- Toast/thông báo kết quả: hàm `waitForSuccessIndicator()`

Khuyến nghị tìm selector theo thứ tự ưu tiên:

1. `data-testid`
2. `aria-label`
3. `placeholder`
4. text nội dung nút (fallback)

## 6) Cấu trúc project

```text
project/
├── manifest.json
├── popup/
│   ├── popup.html
│   ├── popup.js
│   └── popup.css
├── content/
│   └── content.js
└── icons/
    └── icon.png
```

## 7) Lưu ý

- Extension chỉ hoạt động trên domain `partner.tiktokshop.com`
- Cần đảm bảo tab hiện tại đang ở TikTok Shop Partner trước khi bấm Start
- Nếu popup bị đóng, tiến trình message trực tiếp về popup có thể không hiển thị realtime, nhưng xử lý từng dòng qua `sendMessage` vẫn tiếp tục khi popup mở
