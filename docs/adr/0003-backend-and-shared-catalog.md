# ADR 0003: Backend Hono và danh mục module chung

Ngày: 2026-11-27. Trạng thái: triển khai trong working tree.

## Bối cảnh

Chủ dự án yêu cầu backend có thể chuẩn bị cho production và refactor để thêm ngôn ngữ. Workspace đã có bản nháp API Hono và schema Drizzle; frontend đã dùng React/Vite cùng engine TypeScript dùng chung. Dự kiến NestJS trong ADR 0001 chưa được triển khai.

## Quyết định

Tiếp tục bản nháp Hono trên Node 24, PostgreSQL và Drizzle; không thay framework trong cùng lượt hoàn thiện nghiệp vụ. `createApp` nhận repository, danh mục khóa, đồng hồ và cấu hình từ ngoài để test HTTP không phụ thuộc server socket/DB. Lớp repository được kiểm thử riêng với PostgreSQL thật.

Tách đăng ký first-party module vào `packages/course-catalog`. Web và API cùng đọc manifest, nội dung và grader từ package này. Core/SDK/DB không phụ thuộc trực tiếp module cụ thể. Tiến độ dùng khóa tài khoản/ngôn ngữ/khóa học; JSON payload có version theo engine chung. Không thêm cột hay endpoint riêng theo ngôn ngữ.

Server xác minh điều kiện mở khóa và chấm đáp án bằng grader của module trước khi gọi reducer. Client không được gán XP, ngày học, trạng thái đạt hoặc user ID. Session cookie opaque được lưu dạng hash ở DB; password dùng scrypt. Cookie production Secure/HttpOnly, kiểm Origin cho mọi mutation, không dựa riêng vào CORS.

Ghi progress/streak trong cùng transaction có khóa hàng tài khoản. Revision theo khóa học/hồ sơ ngăn ghi đè từ hai thiết bị. Chưa có merge tự động hoặc hàng đợi offline; stale revision trả 409 và yêu cầu client đọc lại. Migration được chạy riêng trước rollout, không tự chạy khi boot mỗi replica.

## Hệ quả

Hono là thay đổi so với framework dự kiến trong ADR 0001. Bỏ công sức đổi framework hiện tại, giữ boundary có thể thay adapter HTTP khi cần. Có thể thêm ngôn ngữ bằng module + registration chung mà không sửa nghiệp vụ HTTP/DB.

Frontend localStorage chưa chuyển sang server trong lượt nền backend. Cần nối bất đồng bộ với trạng thái lỗi/xung đột và xác nhận điểm từ server trước phát hành. Auth chưa gồm xác minh email, khôi phục mật khẩu hoặc OAuth; cần hoàn thiện vận hành, kiểm tải và frontend trước khi gọi là sản phẩm production hoàn chỉnh.


## Bổ sung cùng ngày: giao diện online và luyện viết

Web đã có lớp state online riêng, dùng cookie session và API v1, song song chế độ local do người học chọn rõ ràng. Không upload snapshot điểm local; nộp đáp án và nhận state server. Kết quả chưa xác nhận được không hiện XP/nút đi tiếp và không tự gửi lại. Profile cập nhật tuần tự theo revision; progress chặn thao tác đồng thời trong một tab, xung đột giữa tab/thiết bị vẫn do DB xử lý.

Lượt luyện viết là hoạt động tự đánh giá, nằm trong trường JSON tùy chọn `Progress.writing` theo vocab ID. Chưa lưu ảnh nét hoặc tự chấm; không ảnh hưởng XP/SRS. API và engine đều nhận vocab ID trung lập ngôn ngữ; giao diện tách ô bằng Unicode grapheme, ưu tiên tiếng Hàn ở cấu hình trình bày.
