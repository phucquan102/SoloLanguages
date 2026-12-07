# Backend và triển khai

Backend chạy Node 24 + TypeScript trực tiếp, Hono, PostgreSQL 17 và Drizzle. Web có màn đăng nhập/đăng ký và adapter bất đồng bộ để lưu hồ sơ, bài học, Daily Test, ôn gõ từ và lượt luyện viết qua API. Chế độ **Học trên thiết bị này** giữ dữ liệu localStorage riêng. Không tự nhập dữ liệu local vào tài khoản server vì điểm đó chưa được server xác minh.

## Ranh giới mã nguồn

- `packages/course-catalog`: nơi duy nhất đăng ký module ngôn ngữ cho cả web và API. Module cung cấp nội dung, khóa học và bộ chấm; API không rẽ nhánh theo ngôn ngữ.
- `packages/core`: quy tắc mở bài, XP, bài kiểm tra, SRS và chuỗi ngày học dùng chung.
- `packages/api-contract`: schema Zod cho request và type response; từ chối trường ngoài hợp đồng, kể cả `userId`, `xp`, `correct` và ngày do client tự gửi.
- `packages/db`: schema, migration và repository PostgreSQL. `Repository` là ranh giới để kiểm thử mà không cần database.
- `apps/api`: HTTP, auth, bảo vệ request và điều phối nghiệp vụ. Nội dung/bộ chấm ở server dùng cùng module với web.

Thêm một ngôn ngữ: tạo `languages/<code>` theo hợp đồng SDK, chạy contract test, khai báo dependency và namespace trong `packages/course-catalog`. Không sửa route API, schema bảng tiến độ hoặc engine chung. Một ngôn ngữ có nhiều khóa; tiến độ dùng khóa `(user_id, language, course)`. Chuỗi ngày học dùng chung theo tài khoản.

## Chạy local

Dùng Node theo `.nvmrc`; không cần cài CLI toàn cục.

```sh
npm ci --ignore-scripts
cp .env.example .env
# Thay mật khẩu trong .env và DATABASE_URL cho khớp.
docker compose up -d db
npm run db:migrate
npm run dev:api
# Terminal khác:
npm run dev:web
```

Web chuyển tiếp `/api/*` về API qua Vite proxy, giữ nguyên Origin. `VITE_API_URL` mặc định `/api`; file môi trường đọc từ gốc monorepo và chỉ biến có tiền tố `VITE_` mới được đưa vào bundle web. API mặc định `http://127.0.0.1:8787`; origin web `http://127.0.0.1:5173`. Phải dùng đúng host này vì cookie và Origin phân biệt `localhost` với `127.0.0.1`. PostgreSQL local của compose chỉ mở trên `127.0.0.1:5433`, có volume bền vững. Migration đã được commit trong mã nguồn; `db:generate` chỉ dùng khi thay schema, `db:migrate` dùng khi triển khai. Script migration chạy được cả trong image chỉ có dependency production.

### Kiểm tra DB khi API trả 503

`/health` chỉ xác nhận tiến trình API còn chạy. `/health/ready` còn kiểm tra kết nối PostgreSQL và các bảng bắt buộc; cần kiểm tra endpoint này trước khi coi lưu tiến độ online đã hoạt động.

Không đặt dữ liệu PostgreSQL dùng để học thật trong `/tmp` hoặc `/private/tmp`. Dùng volume Docker đã khai báo trong compose hoặc thư mục bền vững ngoài repo, ví dụ `~/Library/Application Support/SoloLanguages/postgres-17` trên macOS. Tiến trình PostgreSQL vẫn có thể đang chạy dù file trong thư mục dữ liệu đã mất.

Nếu PostgreSQL báo thiếu `global/pg_filenode.map` hoặc file hệ thống khác, giữ nguyên phần dữ liệu còn lại và bản cấu hình để kiểm tra khôi phục. Không chạy `initdb` đè lên cluster đó, không chép file hệ thống từ cluster khác vào. Một bản sao của thư mục đã thiếu file chỉ là tư liệu khôi phục, không phải bản backup có thể phục hồi được. Chỉ chuyển ứng dụng sang DB mới sau khi xác nhận cách xử lý tài khoản và tiến độ cũ.

Lưu backup ngoài thư mục tạm, kiểm tra khôi phục trên database riêng. Chạy test tích hợp bằng `TEST_DATABASE_URL` riêng; không dùng database chứa tiến độ học thật.

Instance macOS đã chuẩn bị ở thư mục bền vững trên có thể bật lại sau khi khởi động máy bằng lệnh dưới đây (PostgreSQL 17 cài qua Homebrew). Chỉ dùng lệnh này nếu instance đã được khởi tạo; không tự tạo cluster mới thay dữ liệu cũ.

```sh
/opt/homebrew/opt/postgresql@17/bin/pg_ctl -D "$HOME/Library/Application Support/SoloLanguages/postgres-17" -l "$HOME/Library/Application Support/SoloLanguages/postgres.log" -w start
```

Thư mục bền vững giữ dữ liệu qua lần khởi động máy; lệnh này không đăng ký dịch vụ tự chạy. Sau khi DB chạy, khởi động API và kiểm tra `/api/health/ready` qua FE.

## API v1

Mọi request thay đổi dữ liệu phải có `Origin` đúng bằng `CORS_ORIGIN`; request có body phải dùng `Content-Type: application/json`. Browser dùng `credentials: 'include'`. Cookie session là HttpOnly; không lưu token trong localStorage. Không hỗ trợ nhận `userId` từ client. API lỗi trả `{error:{code,message,requestId}}`; response dữ liệu cá nhân có `Cache-Control: no-store`.

| Method | Đường dẫn | Nội dung |
| --- | --- | --- |
| GET | `/health` | Liveness không truy cập DB |
| GET | `/health/ready` | DB/schema đã sẵn sàng, timeout hữu hạn |
| GET | `/v1/courses` | Danh mục khóa đã có bài, không cần đăng nhập |
| POST | `/v1/auth/register` | `{email,password,displayName}`; mật khẩu 12–128 ký tự |
| POST | `/v1/auth/login` | `{email,password}` |
| POST | `/v1/auth/logout` | Thu hồi phiên hiện tại |
| GET | `/v1/me` | Tài khoản và hồ sơ kèm revision |
| PATCH | `/v1/me/profile` | `{revision,displayName?,course?,goal?,onboarded?}` |
| GET | `/v1/courses/:language/:course/progress` | Tiến độ, revision, chuỗi ngày học, lịch mở khóa và thống kê |
| GET | `/v1/courses/:language/:course/quests/:questId` | Bài đã mở; câu hỏi không có đáp án/bộ chấm |
| POST | `/v1/courses/:language/:course/quests/:questId/lessons/:lessonId/submit` | `{revision,answers:[{questionId,input}]}` |
| GET | `/v1/courses/:language/:course/tests/:testId` | Bài kiểm tra đã mở, không có đáp án |
| POST | `/v1/courses/:language/:course/tests/:testId/submit` | Cùng dạng submission; server tính điểm/đạt/XP |
| PATCH | `/v1/courses/:language/:course/vocabulary` | `{revision,vocabId,state:'reviewing'\|'paused'}` |
| POST | `/v1/courses/:language/:course/reviews` | `{revision,vocabId,input}`; ôn bằng gõ từ, server cập nhật SRS |
| POST | `/v1/courses/:language/:course/writing` | `{revision,vocabId}`; tự ghi nhận lượt viết của từ đã học, không chấm nét/XP/SRS |
| PATCH | `/v1/courses/:language/:course/errors` | `{revision,key}`; bỏ một mục trong sổ lỗi |
| POST | `/v1/courses/:language/:course/reset` | `{revision}`; xóa tiến độ khóa này, giữ revision tăng dần và streak toàn tài khoản |

`input` là chỉ số phương án gốc (không phải vị trí sau khi xáo trộn trên màn hình) hoặc chuỗi đã gõ. Gửi chính xác một đáp án cho mỗi câu, không thêm/bớt/trùng câu. Bài học hoàn thành khi mọi câu đúng; trả lời sai không mở bài tiếp. Daily Test dùng ngưỡng của nội dung, không nhận điểm hay trạng thái đạt từ client. Gọi URL trực tiếp cũng phải thỏa điều kiện mở khóa.

Đề đọc trong response bài học/kiểm tra giữ trường `passage` cho cả câu chọn và câu tự gõ. Serializer không trả key đáp án, lời giải hoặc extension chấm bài.

Response tiến độ có `today` theo múi giờ học của server để giao diện tính từ đến hạn thống nhất giữa thiết bị.

`course` trong hồ sơ là `{language,course}`; `goal` là `{language,course,targetStageId,minutesPerDay}`. Mục tiêu phải thuộc khóa có thật; số phút thuộc danh sách hỗ trợ của core. Hồ sơ mới có revision 1; khóa chưa học có revision 0.

## Giao dịch và đồng bộ

Mỗi lần thay tiến độ gửi revision vừa đọc. Database khóa hàng tài khoản trong transaction để progress và streak được cập nhật cùng nhau, kể cả khi hai thiết bị học hai ngôn ngữ khác nhau. Nếu hai request cùng revision, chỉ một request được ghi; request còn lại nhận `409 revision_conflict`. Client tải lại và cho người học quyết định tiếp; không tự gửi lại kết quả test sau 409 vì có thể đếm thêm lượt làm. Nếu response bị mất, tải tiến độ để đối chiếu trước khi gửi tiếp.

XP chỉ cộng lần đầu hoàn thành quest hoặc đạt test. Gửi lại bài đã hoàn thành với revision mới không nhận thêm XP. `updated_at`, ngày học và điểm đều do server xác định. Múi giờ ngày học cố định bằng `STUDY_TIME_ZONE` (mặc định Việt Nam), không phụ thuộc múi giờ máy deploy.

## Kiểm thử

```sh
npm run check
npm run build:web
# Database kiểm thử tách riêng, không dùng DATABASE_URL của app:
TEST_DATABASE_URL=postgresql://.../solo_test npm test -- --project db
```

Integration test chạy migration và tạo tài khoản UUID trong database kiểm thử, kiểm tra ghi đồng thời, rollback, session và FK cascade; chỉ xóa hàng test do nó tạo. Khi không có `TEST_DATABASE_URL`, nhóm này được skip rõ ràng. GitHub Actions khởi tạo PostgreSQL riêng và chạy cả nhóm này. Không đặt `TEST_DATABASE_URL` trỏ vào dữ liệu thật.

## Triển khai API production

```sh
docker build -t solo-api .
# Chạy một lần cho mỗi bản phát hành, trước khi đổi traffic:
docker run --rm --env-file /secure/solo-api.env solo-api node packages/db/scripts/migrate.mjs
# Database/secret được cấp ở host hoặc secret manager:
docker run -d --name solo-api --env-file /secure/solo-api.env -p 127.0.0.1:8787:8787 solo-api
```

Image chạy user `node`, không chứa `.env`, khóa, `.git` hoặc dữ liệu âm thanh local. `HOST=0.0.0.0` bên trong container. Dùng PostgreSQL có TLS/backup của môi trường triển khai; không dùng mật khẩu mẫu. Với PgBouncer ở transaction mode cần cấu hình driver phù hợp trước khi dùng; kết nối hiện tại dành cho PostgreSQL trực tiếp. Migration là bước phát hành riêng, không chạy đồng thời ở mỗi replica.

Đặt HTTPS reverse proxy trước API; đặt `NODE_ENV=production`, `CORS_ORIGIN=https://<web-domain>` và `DATABASE_URL` thật. Cookie production là `__Host-solo-session; Secure; HttpOnly; SameSite=Lax; Path=/` và không có Domain. Web và API cần cùng site để cookie Lax hoạt động; khuyến nghị proxy API dưới `/api/` trên domain web, bỏ tiền tố `/api` trước khi chuyển tiếp. `CORS_ORIGIN` phải là origin chính xác, không có dấu `/` cuối. Dùng health/ready khi chuyển traffic. Shutdown chờ request đang xử lý rồi đóng DB pool, có giới hạn 10 giây.

Giới hạn đăng nhập dùng bảng PostgreSQL, chia sẻ giữa các replica: tối đa 10 lần trong 15 phút theo email và peer IP. Mặc định bỏ qua mọi header IP do client gửi. Nếu dùng reverse proxy, đặt `TRUSTED_PROXY_IPS` thành danh sách IP peer chính xác và cấu hình proxy **ghi đè** `X-Real-IP`; chỉ header từ các peer đó mới được dùng. Nếu không cấu hình, người dùng qua cùng proxy sẽ chia sẻ giới hạn IP. Cần thêm rate limit tổng ở ingress và chỉnh ngưỡng theo tải thật.

## Phần còn lại trước phát hành cho người dùng

Giao diện đã có `AccountGate`, `ApiClient` và provider state online riêng. Sau đăng nhập, profile/progress đọc từ server; chế độ online không gọi hàm lưu tiến độ local. Bài học và Daily Test thu đáp án gốc trước khi xáo trộn, gửi khi hoàn thành; chỉ hiện XP và nút đi tiếp sau response xác nhận. Hồ sơ/mục tiêu cũng chỉ báo thành công sau khi lưu xong.

Mất phản hồi hoặc 409: giữ trạng thái chưa xác nhận, khóa ghi tiếp và cung cấp nút tải lại. Không tự replay mutation, kể cả khi server có thể đã commit. Hết phiên: quay về đăng nhập, không tự rơi về tài khoản local. Dữ liệu local cũ giữ riêng; đăng xuất không xóa nó.

Ôn tài khoản mặc định **Gõ từ**, dùng grader server và cập nhật SRS. Các quiz hỗn hợp/nghe/nghĩa là luyện thêm có ghi rõ không cập nhật lịch ôn server. Luyện viết dùng canvas theo grapheme (ô âm tiết), chuột/bút/cảm ứng, mẫu bật/tắt và undo/clear. `Progress.writing` là trường tùy chọn, tương thích dữ liệu v1 cũ; server lưu số lượt/ngày tự ghi nhận cho từ đã học, không lưu hình nét, không xác nhận mastery. Không cần migration SQL vì payload JSON đã có version.

Chưa có email verification, quên/đổi mật khẩu, OAuth, quản trị nội dung, đồng bộ hàng đợi offline hoặc nhập tiến độ cũ. Ôn API hiện hỗ trợ gõ từ, chưa triển khai session server cho mọi dạng quiz hỗn hợp. Nội dung vẫn có trạng thái AI draft; hệ thống này chưa phải cơ chế chống gian lận cho thi chứng chỉ hay bảng xếp hạng có thưởng. Cần kiểm thử tải, backup/restore, giám sát và domain/TLS thực tế trước phát hành. Đề luyện T20 đã được kiểm tra trực quan trên trình duyệt ở desktop và viewport390px; chưa kiểm tra toàn bộ canvas trên điện thoại thật. Kiểm tra canvas hiện gồm component test pointer/undo/clear và luồng lưu qua API. Dockerfile/CI là cấu hình đã chuẩn bị; chỉ coi image/CI đã chạy sau khi có kết quả của Docker/GitHub.


## Đề luyện tự học có thời gian

`Test.exam` chứa các phần/thời gian, trọng số và mốc điểm; schema bắt buộc các phần chia đúng toàn bộ câu hỏi theo thứ tự và mỗi câu có đúng một trọng số. API trả metadata và câu hỏi công khai, không trả khóa đáp án trong GET. Khi nộp, BE chấm bằng nội dung đã nạp, bỏ qua mọi đánh giá của client; payload thêm điểm/trọng số bị từ chối. Câu bỏ trống gửi input chuỗi rỗng, vẫn cần đúng một mục cho mỗi câu. Kết quả online chỉ hiện sau response xác nhận. Không tự replay khi lỗi mạng/409 vì response có thể mất sau commit; dùng luồng tải lại tiến độ hiện có.

Progress lưu điểm có trọng số gần nhất/tốt nhất qua `lastExamScore`/`bestExamScore`, bên cạnh số câu đúng và trạng thái đạt. Chọn thành tích tốt nhất bằng tỷ lệ điểm, không bằng số câu đúng. Các trường tùy chọn được sanitize và tương thích JSON version1, không cần migration SQL; đã có test round-trip PostgreSQL. Lịch sử chưa lưu chi tiết mọi lượt và từng đáp án.

Đồng hồ và khóa phần chạy ở trình duyệt bằng thời điểm tuyệt đối; thức lại từ tab nền không cấp thêm thời gian. Chuyển phần sớm cần xác nhận, không quay lại phần trước. Nháp gồm đáp án, câu/phần hiện tại, seed xáo trộn và thời hạn gốc được lưu đồng bộ trong sessionStorage, riêng theo tài khoản/ngôn ngữ/khóa/đề. Tải lại hoặc quay lại trong cùng tab sẽ khôi phục, tính tiếp thời gian đã rời trang. Nội dung đề thay đổi hoặc nháp lỗi thì bắt đầu mới sau thao tác người học; đóng tab/xóa dữ liệu có thể mất nháp. BE chưa có phiên đề/timer được giám sát, nên đây là tự luyện, không phải hệ thống thi chống gian lận. T20 là đề tự soạn theo số câu/thời gian PBT, trọng số riêng; có chọn tranh và ma trận kỹ năng, chưa kiểm định độ khó bằng dữ liệu học viên hoặc có IBT.


Khôi phục đề không tự gửi lại lượt đã mang trạng thái `pending`: marker được lưu trước lời gọi API để reload khi mất response không đếm thêm lần làm. Người học xem lại đáp án và đối chiếu lịch sử/tiến độ từ BE, có thể xác nhận bỏ nháp để làm lượt mới. Xác nhận thành công xóa nháp; response cũ chỉ xóa nháp cùng seed, không xóa nháp lượt mới. Nếu không lưu được marker thì không gửi bài và báo rõ chưa nộp. Đây là recovery theo tab, chưa đồng bộ nháp nhiều thiết bị hoặc có receipt/idempotency phía BE; tiến độ/điểm đã xác nhận vẫn lưu PostgreSQL như trước.


Câu choice hỗ trợ `optionImages` theo thứ tự `options` gốc. API công khai trả ảnh/alt cùng phương án nhưng loại khóa đáp án và extension biên soạn; UI xáo cả ảnh và phương án theo cùng index. Schema chỉ nhận data URI ảnh giới hạn60k ký tự/ảnh và alt được bản địa hóa, không nhận URL tải ảnh ngoài. Tranh SVG do dự án tự vẽ, không đưa PDF nguồn vào API. Tính điểm vẫn dùng index gốc và nội dung tin cậy tạiBE. Báo cáo `curriculum:standards -- --pilot=...` là công cụ offline cho dữ liệu thử nghiệm; BE hiện chưa lưu mọi đáp án của từng lượt nên không tự tạo báo cáo độ khó từ progress tổng hợp.
