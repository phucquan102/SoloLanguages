# Trang quản trị SoloLanguages

Trang `/admin` hiển thị số tài khoản, số tài khoản có dữ liệu tiến độ, số người học ít nhất một lần trong bảy ngày lịch gần nhất và danh sách tài khoản phân trang. Số liệu lấy từ dữ liệu đã lưu trên máy chủ. Mốc bảy ngày dùng múi giờ `STUDY_TIME_ZONE` và tính cả hôm nay.

## Luồng dữ liệu

Trang `/admin` dùng phiên tài khoản hiện tại và tải riêng phần quản trị. API kiểm tra phiên và quyền trước khi truy vấn PostgreSQL. Tầng truy vấn đọc số liệu tổng hợp và trang tài khoản trong cùng một ảnh chụp nhất quán. Phần quản trị dùng các bảng tài khoản và tiến độ sẵn có.

## Cấp và thu hồi quyền

1. Đăng nhập bằng tài khoản sẽ dùng để quản trị và mở `/admin`. Trang báo thiếu quyền hiển thị mã của chính tài khoản đang đăng nhập. API cũng cung cấp giá trị này ở trường `user.id` của `GET /api/v1/me` hoặc `GET /v1/me` khi chạy API trực tiếp.
2. Đặt biến môi trường máy chủ `ADMIN_ACCOUNT_IDS` thành UUID tài khoản đã kiểm tra. Nếu có nhiều quản trị viên, ngăn cách các UUID bằng dấu phẩy.
3. Khởi động lại dịch vụ để áp dụng. Tới `/admin` bằng tài khoản đã được cấp quyền.
4. Để thu hồi, bỏ UUID khỏi cấu hình và khởi động lại dịch vụ. Cấu hình trống khóa dữ liệu quản trị cho mọi tài khoản.

Máy chủ kiểm tra UUID từ phiên đăng nhập khi xử lý `GET /api/v1/admin/overview`. Email, thông tin hồ sơ đã nhập và dữ liệu trên trình duyệt không xác định quyền. Phản hồi chỉ gồm số liệu tổng hợp và các trường hiển thị trong danh sách. Đường dẫn quản trị hiện dùng để tra cứu, phân trang và tải lại dữ liệu.
