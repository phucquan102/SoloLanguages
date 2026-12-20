# Deploy miễn phí: Render + Neon

Cấu hình cho bản học thử1–2 người, đối chiếu ngày2026-12-08. Một Render Web Service Free phục vụ FE và `/api` chung origin; PostgreSQL dùng Neon Free. Không tạo Render Postgres có thời hạn30 ngày hoặc dịch vụ trả phí. Không cần domain riêng.

[Mở cấu hình deploy Render của nhánh này](https://render.com/deploy?repo=https%3A%2F%2Fgithub.com%2Fphucquan102%2FSoloLanguages%2Ftree%2Fcodex%2Frender-free). Bạn vẫn cần đăng nhập Render và điền DATABASE_URL của Neon ở bước tạo dịch vụ.

## Nguồn và giới hạn

- [Render Free](https://render.com/docs/free): service ngủ sau15 phút không có truy cập. Giữ gói Free, theo dõi hạn mức băng thông/build. Nếu không thêm phương thức thanh toán, Render đình chỉ khi hết hạn mức thay vì tính phí vượt hạn mức. Không dùng cron/uptime bot để giữ service thức.
- [Neon Free](https://neon.com/docs/introduction/plans): hiện100 CU-hour/project/tháng,1GB Postgres/project,5GB public network transfer/project/tháng; tự ngủ sau5 phút. Đây là hạn mức, không phải cam kết tải. Schema/tài khoản/tiến độ nằm trong Neon; audio nằm trong bản build, không chiếm dung lượng DB.
- Render health path là `/health`, chỉ kiểm tiến trình. Không dùng `/health/ready` cho probe lặp vì truy vấn DB liên tục sẽ cản Neon ngủ. Sau deploy cần kiểm `/health/ready` một lần và đăng nhập/lưu bài thật.

## Những gì đã chuẩn bị

- `Dockerfile.web`: build Node24, lấy audio đã tạo, build FE, chỉ giữ dependency production và chạy user node. `Dockerfile` cũ vẫn phục vụ API riêng.
- `render.yaml`: chỉ một web service `plan: free`, Singapore, nhánh `codex/render-free`; không định nghĩa DB hoặc đĩa trả phí. CORS lấy HTTPS origin do Render cung cấp; nếu dùng domain riêng thì đặt CORS_ORIGIN chính xác.
- WEB_ROOT bật static hosting và `/api`. API-only/dev không đổi. SPA refresh ở `/learn/...` hoạt động; file asset bị thiếu không trả nhầm HTML. Cookie production giữ Secure/HttpOnly/SameSite=Lax.
- Free không có pre-deploy command. `start:render` chạy migration trước khi mở server, chỉ cho triển khai một instance này. Migration lỗi thì không mở web. Khi chuyển sang nhiều replica, chuyển migration thành bước phát hành riêng.
- Audio không đưa vào Git source hoặc sinh bằng giọng macOS trên Linux. Release chứa file M4A đã tạo; manifest có SHA256/size/count. Build tải và xác minh trước khi giải nén; thiếu release hoặc sai checksum thì dừng, tránh deploy mất audio âm thầm.

## 1. Chuẩn bị/publish audio

Trên máy Mac đã có audio đầy đủ:

```sh
npm run deploy:prepare -- --repo=phucquan102/SoloLanguages
```

Lệnh tạo `deploy/audio.json` và, nếu có thay đổi, `artifacts/deploy/audio-<hash>/speech.tar`. Từ bản thứ hai, lệnh so byte nội dung với gói trước, giữ tham chiếu gói cũ và chỉ đóng gói audio mới hoặc đã đổi. Kết quả `upload`/`tag`/`archive` chỉ ra gói cần publish; `changed:false` nghĩa không cần upload. Manifest v1 cũ vẫn đọc được, v2 chứa các layer có checksum riêng. Docker khôi phục lần lượt và kiểm tất cả trước khi ghi file audio.

Thư mục artifacts bị Git/Docker bỏ qua; archive chỉ chứa audio, không có tài khoản/DB/.env. Upload `speech.tar` thành asset của GitHub Release đúng tag `audio-<hash>` do lệnh trả về. Release phải truy cập công khai để Docker build không cần GitHub token. Khi mất cache, bước chuẩn bị có thể cần tải lại gói trước để so sánh; sai checksum thì dừng.

Khi có GitHub CLI đã đăng nhập, dùng tag/path do lệnh trên trả về:

```sh
gh release create audio-<hash> artifacts/deploy/audio-<hash>/speech.tar \
  --repo phucquan102/SoloLanguages --target codex/render-free \
  --title "Generated speech audio-<hash>" --notes "Generated audio for the learning app; verified by deploy/audio.json."
```

Publish và xác minh release **trước khi push manifest/code lên nhánh deploy**, vì push sẽ tự kích hoạt Render. Với lần đầu tạo dịch vụ, chỉ tạo sau khi cả release và code đã có trên GitHub. Không đưa archive vào Git source; GitHub Release asset tách riêng. Không xóa bất kỳ release nào còn được manifest tham chiếu, kể cả các layer cũ.

Chuỗi tối đa8 layer, tổng archive tối đa512MiB. Khi đã đủ8 layer hoặc có file bị xóa, lệnh tự tạo lại gói đầy đủ. Có thể chủ động gom lại bằng `npm run deploy:prepare -- --repo=phucquan102/SoloLanguages --full`. Mỗi layer vẫn kiểm SHA256/size/count/đường dẫn; bản hỏng hoặc đích là symlink/hardlink bị chặn trước khi thay file hiện có.

## 2. Tạo Neon Free

Tạo project Free, PostgreSQL17, region gần Singapore nếu có. Copy **direct/unpooled connection string** từ Connect, gồm SSL; không chọn URL có `-pooler` ở lần triển khai này. Migration và driver hiện dùng kết nối PostgreSQL trực tiếp. Không đưa DATABASE_URL lên Git hoặc dán vào chat công khai.

DB cloud ban đầu mới/rỗng; migration chỉ tạo schema. Không tự chuyển tài khoản/tiến độ cá nhân trên máy hoặc thay DB local. Người học đăng ký tài khoản trên URL cloud để lưu tiến độ mới. Việc chuyển dữ liệu cũ cần thao tác riêng; giữ nguyên bản local.

## 3. Tạo Render Free

Trong Render, New → Blueprint, chọn repo `phucquan102/SoloLanguages`, nhánh `codex/render-free` có `render.yaml`. Xác nhận chỉ có một web service Free. Điền DATABASE_URL từ Neon khi Render yêu cầu; giữ cả Render/Neon ở Free, không thêm dịch vụ/đĩa trả phí.

Nếu tạo Web Service thủ công:

| Trường | Giá trị |
| --- | --- |
| Repository | `https://github.com/phucquan102/SoloLanguages` |
| Branch | `codex/render-free` |
| Runtime | Docker |
| Dockerfile | `Dockerfile.web` |
| Docker context | gốc repository |
| Instance type | Free |
| Region | Singapore |
| Health check | `/health` |

Biến môi trường DATABASE_URL là secret duy nhất cần nhập. Docker đã đặt NODE_ENV=production, HOST=0.0.0.0, WEB_ROOT=/app/apps/web/dist; Render cấp PORT và RENDER_EXTERNAL_URL. Không đặt VITE_API_URL sang domain API khác; FE được build dùng `/api`. Không khai TRUSTED_PROXY_IPS chung chung hoặc nới cookie/CORS. Chưa cấu hình IP proxy thì các người dùng có thể chia sẻ giới hạn đăng nhập theo peer của Render; bản1–2 người cần theo dõi lỗi429.

## 4. Kiểm chứng trên URL thật

1. `/health` trả200; `/health/ready` trả200 sau khi DB thức.
2. Mở trang gốc và refresh trực tiếp một đường dẫn `/learn/ko/topik/...`.
3. Đăng ký/đăng nhập, hoàn thành bài, đăng xuất/đăng nhập lại kiểm tiến độ.
4. Daily Test sang câu2 rồi reload vẫn câu2; nhậpư, nghe audio trên trình duyệt có và không có giọng Hàn.
5. Thử một thiết bị khác bằng cùng tài khoản: kết quả đã nộp lưu DB; nháp đang làm vẫn riêng trình duyệt.
6. Rời app một lúc, quay lại chấp nhận thời gian khởi động Free; theo dõi Render/Neon usage. Không coi test local là chứng minh đã deploy.

## Kiểm chứng local

```sh
npm run deploy:restore-audio
npm run check
npm run build:web
```

Docker build cần Docker daemon đang chạy và audio release đã publish:

```sh
docker build -f Dockerfile.web -t solo-web .
```

Workflow `Render image` kiểm tra đúng Dockerfile trên Linux khi nhánh deploy đổi các file liên quan. Cần publish audio release trước khi push manifest mới; bản build cố ý dừng khi release chưa sẵn sàng.

Không dùng DATABASE_URL chứa tiến độ học thật cho integration/smoke test. `.env` local không vào Docker/Git; dùng env riêng ở Render. Không bật keepalive ping hoặc tạo bản trả phí tự động.

## Cache khi phát hành

| Tài nguyên | Chính sách |
| --- | --- |
| HTML của ứng dụng | `no-cache` và ETag từ nội dung. Reload gửi ETag để nhận `304` khi phiên bản còn khớp. CDN luôn phải hỏi máy chủ về HTML. |
| JS, CSS, dữ liệu chương trình, từ vựng và tài nguyên có tên theo nội dung | `public, max-age=31536000, immutable`. Build tạo URL mới khi nội dung thay đổi. |
| Audio theo phiên bản | Cache dài hạn theo URL, hỗ trợ Range và If-Range. Build đọc hàm băm nội dung để đổi phiên bản khi file thay đổi. |
| API, lỗi API và tài nguyên bị thiếu | `no-store`. Tiến độ, điểm, hồ sơ, đăng nhập và admin luôn đi qua API của tài khoản hiện tại. |

API tiến độ hỗ trợ `?view=compact` cho frontend hiện tại. Lịch và thống kê được dựng từ snapshot riêng của người học và chỉ mục khóa học công khai. Phản hồi cũ vẫn hỗ trợ phiên đang mở. Các lần nộp bài tiếp tục chấm và kiểm tra revision ở máy chủ.

Build tạo Brotli và gzip cho tệp văn bản khi có lợi. Máy chủ chọn bản theo `Accept-Encoding` và giữ bản gốc cho trình duyệt cần nó. Hình nhúng đi cùng tệp bài chứa hình, audio giữ nguyên byte và font hiện tại dùng font hệ thống. Tệp ảnh/font có tên theo nội dung cũng dùng cache dài hạn nếu được thêm sau này.

Render Free giới hạn edge caching cho Web Services. Chính sách tài nguyên công khai sẵn sàng dùng với CDN khi chọn một cấu hình hỗ trợ. IndexedDB hiện chỉ đáng cân nhắc nếu có yêu cầu tải bài để học offline. HTTP cache đã tái sử dụng nội dung công khai theo từng URL và tự thu hồi theo dung lượng trình duyệt. [Tài liệu Render Edge Caching](https://render.com/docs/web-service-caching)

### Chấm Viết TOPIK II

Để bật Gemini, đặt `TOPIK_WRITING_PROVIDER=gemini` và `GEMINI_API_KEY`. Model mặc định là `gemini-3.5-flash-lite`, có thể thay bằng `TOPIK_WRITING_MODEL`. Nếu dùng OpenAI, đặt `TOPIK_WRITING_PROVIDER=openai`, `OPENAI_API_KEY` và `TOPIK_WRITING_MODEL` (ví dụ `gpt-4.1-mini`). Cấu hình key ở biến môi trường phía server, dùng một dự án API có ngân sách riêng. Khi thiếu cấu hình, người học vẫn làm đề và tự chấm được.

Endpoint chỉ dành cho tài khoản đã đăng nhập. Mỗi lần bấm chấm gửi bài viết của một câu cùng đề và tiêu chí tới nhà cung cấp đã chọn. Với OpenAI, yêu cầu có `store: false`. Với Gemini, việc xử lý dữ liệu theo điều khoản của gói API được chọn. Ứng dụng không lưu bài hay nhận xét vào database. Nhận xét được lưu trong cùng tab với kết quả đề thi. Mặc định tối đa 30 yêu cầu mỗi ngày UTC cho tiến trình, 8 yêu cầu mỗi tài khoản và 2 yêu cầu đồng thời. Có thể đặt `TOPIK_WRITING_DAILY_LIMIT`. Bộ đếm trong tiến trình khởi động lại khi Render thay instance, nên dùng ngân sách API riêng để kiểm soát chi phí ngoài giới hạn của app.
