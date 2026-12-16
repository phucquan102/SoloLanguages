# Hạng mục 01 · Giao diện chung

## Hiện trạng và thay đổi

| Quan sát trước khi sửa | Thay đổi |
| --- | --- |
| Landing và khu học khai báo màu tím, viền focus và nền riêng. | Dùng chung màu thương hiệu, màu khi rê chuột, viền focus và thông số nền. Giữ nguyên nội dung landing. |
| Thanh dưới đủ năm mục. Đường vào Luyện nghe và Sổ lỗi riêng khó tìm từ nhóm tương ứng. | Đặt liên kết nhóm ngay trên trang. Dùng lại cơ chế báo mục đang mở và giữ đường dẫn cũ. |
| Một số nút ở thanh trên nhỏ hơn vùng chạm 44 px. Viền focus nhạt và thiếu kiểu riêng cho ô nhập nhiều dòng. | Tăng vùng chạm cho thương hiệu mobile, đổi khóa, thông báo và các lựa chọn. Cải thiện focus, thêm lối bỏ qua menu bằng Tab. |
| Danh sách từ vựng có ô tìm chiều rộng cố định trên màn hình hẹp. | Cho ô tìm chiếm hết hàng. Các tiêu đề và nhóm hành động xuống dòng theo nội dung. |
| Dropdown đã có nền trắng nhưng kích thước vùng chọn và kiểu focus khác các nút ngoài. | Đồng bộ nền, viền, bóng và vùng chạm. Giữ chọn bằng phím và lọc trong dropdown. |
| Admin hiển thị dòng tải. Giao tiếp dùng khung tải dạng bài học và thông báo trống dạng văn bản riêng. | Dùng khung tải và Notice chung phù hợp với từng trạng thái. |

Các màn hình dùng lại nội dung, cách cho nghe, chữ Hàn, gợi đọc và tiến độ hiện có. Với bài học và kết quả, thay đổi tập trung vào bố cục, độ dễ đọc, nút và thông báo. Rà giáo trình thuộc hạng mục 04.

## Tự xem

Chạy frontend local và mở trang chủ khóa học. Dùng thanh dưới để kiểm tra Lộ trình, Ôn tập, Luyện tập và Cá nhân. Với bàn phím, bấm Tab từ đầu trang và Enter ở “Đến nội dung chính”. Mở bộ lọc bằng mũi tên xuống, bấm Escape để quay về nút lọc. Trên desktop, thu gọn sidebar rồi tải lại.

## Phạm vi kiểm chứng và hoàn tác

Dùng Chromium local. Các ảnh đối chiếu ở 360 và 1440 px nằm trong thư mục ảnh của phiên rà soát. Ảnh admin có đăng nhập dùng phản hồi API mô phỏng. Tài liệu này ghi nhận giao diện và tương tác đã thử, còn Safari iOS, bàn phím ảo thật và admin với tài khoản thật cần kiểm tra trực tiếp.

Nếu cần hoàn tác, đảo riêng phần thay đổi của hạng mục 01 trong stylesheet thương hiệu và giao diện, AppShell, AppNavigation, trang Luyện tập, Giao tiếp, Admin và test shell. Kiểm tra hunk trước khi đảo vì repo có các sửa đổi đang làm từ trước.

- Chromium kiểm tra bố cục ở 320, 360, 390, 768 và 1440 px. Các trang đã chụp không cuộn ngang toàn trang.
- Kiểm tra toàn bộ trước khi bổ sung ca hồi quy mới đạt 4.843 ca. Bộ kiểm thử tập trung sau khi bổ sung đạt 59 ca. Có 13 ca DB được bỏ qua do không cấu hình DB tích hợp. Bản build web hoàn tất.
- Luồng có trạng thái trên Chromium kiểm tra phím Tab, Escape, trả focus sau đóng, thu gọn sidebar và lưu lựa chọn, đi từ Luyện tập vào Luyện nghe rồi Câu giao tiếp. Daily Test được làm đến màn kết quả trong hai hồ sơ trình duyệt độc lập để chụp ở 360 và 1440 px. Kiểm tra không cuộn ngang màn kết quả khi tăng tỷ lệ hiển thị nội dung lên 200%.
