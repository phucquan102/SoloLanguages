# SoloLanguages

Ứng dụng học ngôn ngữ bằng React + Vite, ưu tiên tiếng Hàn: học theo ngày, luyện bài, Daily Test, từ vựng, ôn tập SRS và sổ lỗi. Module ngôn ngữ tách khỏi engine chung để thêm ngôn ngữ và khóa học mới.

## Chạy ứng dụng

Cần Node theo `.nvmrc` và npm workspaces; không cài CLI toàn cục.

```sh
npm ci --ignore-scripts
npm run dev:web
```

Web mặc định ở `http://127.0.0.1:5173`. Màn đầu cho đăng nhập/tạo tài khoản để lưu tiến độ trên server, hoặc chọn **Học trên thiết bị này** để dùng dữ liệu localStorage cũ. Chế độ tài khoản cần chạy API ở phần dưới; khi API mất kết nối, web không tự chuyển dữ liệu sang chế độ local. Âm thanh bài tiếng Hàn được tạo riêng bằng `npm run audio -w @solo/lang-ko` trên macOS; file tạo ra không nằm trong Git. Lời giảng Việt dùng Hoài My Neural, mẫu Hàn giữ Yuna; [hướng dẫn tạo audio](docs/architecture/speech-generation.md). Chỉ tác vụ giọng macOS chạy tuần tự; có thể chỉnh `SOLO_AUDIO_CONCURRENCY` từ 1 đến 16 nếu cần. Khi chưa có file audio, xem thông báo khả dụng âm thanh trong ứng dụng.

## Backend

API Node + Hono, PostgreSQL và Drizzle có đăng ký/đăng nhập, session cookie, hồ sơ, chấm bài/kiểm tra, XP, tiến độ và ôn từ. Web và API dùng cùng một danh mục module ngôn ngữ. Giao diện đã nối tài khoản, bài học, Daily Test, hồ sơ, từ vựng và lịch ôn gõ từ sang API. Không tự động nhập điểm local vào server. Các chế độ quiz hỗn hợp/nghe/nghĩa trong tài khoản hiện là luyện thêm, không cập nhật SRS.

```sh
cp .env.example .env
# Đổi mật khẩu và DATABASE_URL trong .env cho khớp.
docker compose up -d db
npm run db:migrate
npm run dev:api
```

API local: `http://127.0.0.1:8787`; health: `/health`, readiness: `/health/ready`. Đọc [hướng dẫn backend và triển khai](docs/architecture/backend.md) để xem hợp đồng API, xử lý xung đột hai thiết bị, cấu hình HTTPS/proxy, Docker và các phần còn lại trước phát hành. Chưa deploy lên dịch vụ bên ngoài.

## Kiểm tra

```sh
npm run check          # literal checker, typecheck, toàn bộ unit/contract test
npm run build:web      # build giao diện
# Tùy chọn: PostgreSQL dùng riêng cho kiểm thử
TEST_DATABASE_URL=postgresql://.../solo_test npm test -- --project db
```

Không dùng database thật cho `TEST_DATABASE_URL`. Khi không có biến này, test tích hợp PostgreSQL được skip; GitHub Actions cung cấp database riêng. `npm run db:generate` sinh migration khi thay schema; `npm run db:migrate` áp dụng migration đã có.

Bài học thường tự lưu câu đang làm, đáp án chọn/gõ dở, phản hồi, số lần sai và vị trí đọc trên trình duyệt. Mở lại đúng bài để tiếp tục; bản nháp tách theo tài khoản/khóa/nhiệm vụ/bài, chưa đồng bộ nhiều thiết bị. Xóa dữ liệu trình duyệt có thể mất nháp; nội dung bài thay đổi sẽ bắt đầu bản mới và báo rõ. Nút “Làm lại bài này” cho phép chủ động bắt đầu lại. Việc hoàn thành và cộng XP vẫn theo luồng xác nhận hiện có.

Daily Test thường cũng tự lưu câu hiện tại, đáp án đã nộp/chọn/gõ dở và thứ tự lựa chọn trên trình duyệt, riêng theo tài khoản/khóa/đề. Reload ở câu2 tiếp tục câu2. Khi lần nộp cuối chưa xác nhận, app giữ nháp và không tự gửi lại; kiểm tra kết quả trước khi chủ động bỏ nháp/làm lượt mới. Đề thay đổi thì nháp cũ không áp dụng.

Ô nhập để bộ gõ hệ điều hành hoàn tất ghép chữ trước khi nhận đáp án, tránh ghi đè ký tự tiếng Việt/Hàn lúc giao diện cập nhật. Bài yêu cầu gợi đọc Việt có thêm nút chèn ă/â/ê/ô/ơ/ư/đ tại con trỏ nếu bộ gõ gặp trục trặc.

Deploy thử miễn phí bằng **Render Free + Neon Free**: xem [hướng dẫn](docs/deploy-render-free.md). `render.yaml` chỉ tạo web service Free; `Dockerfile.web` phục vụ FE và BE cùng origin. Audio dùng GitHub Release có checksum; DB và tài khoản nhà cung cấp cần cấu hình riêng.

## Phạm vi giáo trình tiếng Hàn

Khung Sejong là trục đối chiếu; giáo trình người Việt, SNU và Darakwon bổ trợ đúng phạm vi. [Kết quả rà lộ trình và nguồn theo bậc](docs/curriculum/review-ko-path-20261211.md). Có bài xếp lớp nhanh 4–12 câu và tự chọn điểm xuất phát; chỉ gợi ý vị trí học, không quy đổi chứng chỉ.

Hiện có **303 bài, 151 buổi và 972 mục từ**: Hangul H1–H5 (29 bài) T1–T22 (170 bài/85 buổi/737 mục riêng cấp1), và mười ba chặng cấp2 (104 bài/52 buổi/158 mục mới). T21 củng cố người nhận, ý định, lời rủ và không thể làm; T22 thêm giao tiếp điện thoại/tin nhắn cùng lựa chọn, cam kết và danh từ hóa hoạt động. Các mẫu mở rộng sơ cấp không mặc định là ngữ pháp bắt buộc cấp 1. Mọi từ mới có gợi đọc Việt và hai ngày ôn sau khi giới thiệu. T20 gồm hai bài chuẩn bị và đề tự soạn 30 nghe/40 đọc, có chọn tranh/phản hồi, đồng hồ 40/60 phút và BE chấm trên 200 điểm. Đã có ma trận kỹ năng và kiểm tra độ phủ; độ khó chưa được kiểm định bằng dữ liệu học viên. Trọng số từng câu là rubric riêng; hướng dẫn Việt/nghe lại khác kỳ thi. Đáp án và thời hạn được khôi phục khi tải lại/quay lại trong cùng tab, riêng theo tài khoản/đề; đóng tab/xóa dữ liệu có thể mất nháp. Cấp2 đã có sinh hoạt, trình tự, du lịch, trải nghiệm, lịch hẹn, xin phép/quy tắc, việc cần làm, lời nhắc, mô tả/so sánh người/vật, chọn/mua/đổi hàng, mời/từ chối/tự nhận việc báo sự cố/nhờ sửa đọc biểu mẫu bưu điện/ngân hàng và xử lý lịch đi lại/thời điểm/khoảng chờ; [lộ trình tổng hợp](docs/curriculum/plan-ko-topik2.md) dự kiến16 chặng, mới có13 chặng. Cấp3–6 chưa có bài; chưa đủ toàn TOPIK I. Nội dung vẫn `ai-draft`; AI đối chiếu giáo trình và nguồn chính thống, chưa phê duyệt toàn khóa. Test xanh hoặc điểm đề luyện không chứng minh đạt điểm thi chính thức.

Sơ cấp [TOPIK I gồm cấp 1–2](https://www.niied.go.kr/web/NIIED/contents/niiedEng/eng_topikOverview): hiện cấp1 có T1–T22, cấp2 đã có13/16 chặng theo lộ trình dự kiến. Kiểm kê tách riêng độ phủ, kiểm tra kỹ thuật và duyệt nội dung; kiểm tra thêm việc bài nghe không nhận đáp án đã bỏ từ nghe được.

```sh
npm run curriculum:audit -w @solo/lang-ko
npm run curriculum:audit -w @solo/lang-ko -- --json
npm run curriculum:standards -w @solo/lang-ko
npm run curriculum:release-check -w @solo/lang-ko
```

Lệnh audit báo số bài/độ phủ và lỗi tự động riêng biệt. `release-check` hiện trả exit 1 có chủ đích vì giáo trình thiếu và chưa được duyệt. Chỉ tiêu bài/ngày/unit là kế hoạch biên soạn của dự án, không phải định mức chính thức của TOPIK. `curriculum:standards` kiểm tra tám điểm ngữ pháp/giao tiếp đã đối chiếu nguồn và ma trận đề; có thể phân tích dữ liệu thử nghiệm thật theo hướng dẫn trong [review cấp 1](docs/curriculum/review-ko-level1-20261202.md). Khi chưa có dữ liệu, trạng thái độ khó là `unmeasured`.

## Luyện từ vựng và viết tiếng Hàn

- Mở **Luyện viết** từ một thẻ trong Sổ từ vựng, từ nhóm đang xem hoặc từ Ôn tập thông minh. Có thể luyện từ mới ngay và chọn **Thêm vào ôn** để lưu lượt viết.
- Bảng Hangul chạy mẫu từ đầu đến cuối cụm rồi tự ẩn. Viết bằng chuột, bút hoặc ngón tay. App chấp nhận chênh lệch vừa phải về kích thước và vị trí. Khi cần sửa, app đánh dấu ô và nét, rồi chỉ điểm bắt đầu và chiều viết. Chạm một ô để chọn và có thể xóa riêng ô đó. Dấu tích cho biết bạn đã hoàn thành ô.
- Ba lượt gợi nhớ đầu nhắc nét tiếp theo. Từ lượt thứ tư có thể bật mẫu mờ. Dữ liệu nét từ [Hangul Writer](https://github.com/mirodn/hangul-writer) dùng làm mẫu tập viết, áp dụng cho chữ Hangul hiện đại.
- Lượt luyện được ghi khi hoàn thành, theo từ và khóa học. Với tài khoản, lượt viết lưu trên server. Ở chế độ học trên thiết bị, lượt viết lưu trên trình duyệt. Nét vẽ chỉ giữ trong phiên đang mở và kết quả viết lưu riêng với lịch ôn.

## Cấu trúc

```text
apps/web/                 React + Vite: giao diện học
apps/api/                 Hono: HTTP, auth, dịch vụ học
packages/course-catalog/  Đăng ký module chung cho web/API
packages/api-contract/    Schema request và type response
packages/core/            Engine, XP, SRS, mở bài, thống kê
packages/db/              PostgreSQL, repository, migration
packages/content-schema/  Định dạng và kiểm tra nội dung
packages/language-sdk/    Hợp đồng và registry module
languages/ko/             Hangul và TOPIK; ưu tiên hiện tại
languages/en/             Khóa tiếng Anh; tạm dừng soạn thêm
languages/zh/             Khóa tiếng Trung; tạm dừng soạn thêm
languages/_fixture/       Module chỉ dùng kiểm thử
tools/literal-check/      Giữ engine trung lập về ngôn ngữ
mockup/                   Bản HTML tham khảo; không sửa/import vào ứng dụng
docs/                     Kiến trúc, chương trình và bàn giao
```

Thêm ngôn ngữ bằng package `languages/<code>` theo hợp đồng SDK và đăng ký trong `packages/course-catalog`; không thêm nhánh ngôn ngữ vào route API hoặc engine. Mỗi ngôn ngữ có thể có nhiều khóa học, tiến độ được phân tách theo tài khoản/ngôn ngữ/khóa.

## Tài liệu

- [Bàn giao và trạng thái](docs/HANDOFF.md)
- [Backend, API và triển khai](docs/architecture/backend.md)
- [Hợp đồng module ngôn ngữ](docs/architecture/language-module-contract.md)
- [Quyết định kiến trúc](docs/adr/README.md)
- [Kế hoạch tiếng Hàn](docs/curriculum/plan-ko-hangul-topik1.md)
- [Ghi chú sản phẩm](docs/product-notes.md)

Nội dung AI draft chưa thay thế việc duyệt chuyên môn. Tài khoản Google/OAuth, email verification, quên mật khẩu và trang quản trị thật chưa triển khai. `mockup/` là bản mô phỏng riêng, có thể mở bằng Live Server; đăng nhập và dữ liệu của mockup không dùng chung với app hoặc API.
Backend
cd "/Users/apple/Downloads/SoloLanguages-main/apps/api" && npm run dev
Frontend
cd "/Users/apple/Downloads/SoloLanguages-main/apps/web" && npm run dev