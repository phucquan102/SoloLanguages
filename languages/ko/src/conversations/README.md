# Bộ câu giao tiếp tiếng Hàn

Bản hiện tại có 3.000 mục thuộc 16 tình huống. 1.000 mục được biên soạn cho tính năng này trong `original.ts`, gồm câu riêng và các mẫu có cụm thay thế đã ghép theo ngữ cảnh. 2.000 mục lấy từ các ví dụ và lượt thoại tiếng Hàn có nghĩa tiếng Việt trong giáo trình SoloLanguages. Trường `source` giữ mã bài gốc. Thứ tự ưu tiên câu ngắn, tình huống quen thuộc và lời thoại. Các mẫu dùng nhiều cách nói lịch sự thường gặp trong giao tiếp.

`sentences.json` là dữ liệu dành cho trang Câu giao tiếp. Chạy `npm run conversation:build -w @solo/lang-ko` để tạo lại sau khi sửa nội dung. Mã câu bám theo chữ Hàn đã chuẩn hóa. Tiến độ và câu đánh dấu được lưu theo tài khoản và khóa trên thiết bị.

Chạy `npm run audio:conversation -w @solo/lang-ko` trên macOS để bổ sung những tệp phát âm còn thiếu bằng giọng Yuna. Các câu đã có audio trong giáo trình dùng lại tệp đó. Dùng `npm run audio:conversation -w @solo/lang-ko -- --check` để kiểm tra độ phủ trước khi đóng gói. Gói âm thanh production dùng cùng manifest với giáo trình.
