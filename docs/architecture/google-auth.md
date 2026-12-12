# Đăng nhập bằng Google

App dùng Google OpenID Connect với mã ủy quyền, PKCE và kiểm tra chữ ký ID token ở backend. Mỗi lần đăng nhập kiểm tra hạn, nhà phát hành, ứng dụng nhận, nonce và email đã xác minh. SoloLanguages chỉ tạo cookie phiên của mình. Access token và refresh token của Google không được lưu.

## Bật trên Render

1. Trong [Google Auth Platform](https://console.cloud.google.com/auth/clients), tạo OAuth client loại **Web application**. Điền màn hình đồng ý. Nếu ứng dụng Google vẫn ở chế độ thử nghiệm, thêm email được phép thử trong mục Audience.
2. Thêm URI chuyển hướng được phép cho production:

   ```text
   https://solo-languages-onpk.onrender.com/api/v1/auth/google/callback
   ```
3. Trong Environment của dịch vụ Render, lưu `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` và `GOOGLE_REDIRECT_URI`. Giá trị thứ ba chính là URI ở trên. Môi trường đọc cả ba giá trị cùng lúc. Client secret chỉ nằm trong cấu hình backend.
4. Sau khi Render khởi động, kiểm tra `GET /api/v1/auth/providers` trả về `{"google":true}`. Thử đăng nhập bằng tài khoản Google đã được cấp quyền thử.

Môi trường phát triển FE và API chạy riêng dùng URI `http://127.0.0.1:8787/v1/auth/google/callback`. Mở frontend bằng cùng hostname `127.0.0.1` trên cổng 5173. Thêm URI local vào OAuth client riêng cho môi trường thử.

## Tài khoản và tiến độ

- Email mới tạo một tài khoản Google. Các lần đăng nhập sau dùng mã định danh Google ổn định.
- Với tài khoản SoloLanguages đã có, đăng nhập bằng mật khẩu trước và vào **Cài đặt → Tài khoản Google → Kết nối Google**. Hệ thống yêu cầu cùng phiên SoloLanguages và cùng email đã xác minh. Tài khoản, tiến độ và mật khẩu hiện có được giữ.
- Khi chưa bật Google, nút Google ẩn và luồng mật khẩu vẫn hoạt động.
- Màn hình quản trị dùng danh sách UUID cấp quyền riêng. Đăng nhập bằng Google vẫn sử dụng UUID của tài khoản SoloLanguages đã liên kết.

[Tham chiếu Google OpenID Connect](https://developers.google.com/identity/openid-connect/openid-connect)
