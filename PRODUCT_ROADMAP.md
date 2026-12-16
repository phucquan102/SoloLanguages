# Roadmap MVP SoloLanguages

**Mốc lập kế hoạch** 13/12/2026, giờ Việt Nam

**Nguồn** [AUDIT_REPORT.md](AUDIT_REPORT.md), mốc `69959536ba06d833fbd18ed5ad4a8e02a92d8b1b`

**Trạng thái** Kế hoạch đề xuất. Chưa sửa mã, đổi cấu hình, tạo dữ liệu thử hoặc triển khai trong lượt audit.

## 1. Mục tiêu và phạm vi MVP

**Giúp người Việt bắt đầu học tiếng Hàn ở mức phù hợp, hoàn thành buổi đầu và có lý do quay lại học buổi tiếp theo.** Dùng người học thật để kiểm tra giá trị này trước khi mở rộng chương trình, tính năng và chi phí.

- **Đối tượng đầu tiên** Người mới học Hangul và người đã biết bảng chữ cái muốn vào thẳng phần sơ cấp. Cho chọn điểm bắt đầu bằng xếp lớp ngắn hoặc thủ công.
- **Phần công bố** Hangul, lộ trình luyện TOPIK I cấp 1–2, từ vựng, lượt nghe/viết, tiến độ và góp ý. TOPIK cấp 3 giới thiệu theo các chặng đã soạn với nhãn thử nghiệm. Điểm đề luyện là điểm trong app.
- **Luồng cần trơn tru** Mở link trên điện thoại → hiểu nội dung → đăng nhập hoặc thử trên thiết bị → chọn điểm bắt đầu → làm bài đầu → rời/tải lại → tiếp tục đúng chỗ → gửi góp ý nếu cần.
- **Hạ tầng mặc định** Một Render Web Service cùng origin và một PostgreSQL Neon. Giữ React/Vite, Hono, Drizzle, schema giáo trình và cấu trúc module. Beta dùng giới hạn gói hiện tại và đo điểm nghẽn thực tế.

## 2. Giai đoạn 0 · Điều kiện an toàn trước khi mở link rộng

Mỗi dòng là một đầu việc có thể nghiệm thu riêng. Thời gian là ước lượng công solo founder, chưa tính thời gian chờ phê duyệt hoặc phản hồi.

| Thứ tự | Công việc | Hiện vật và điều kiện đóng | Công ước lượng |
| --- | --- | --- | --- |
| **1** | **P0-01 — Cách ly phiên giữa các tab** | API ràng buộc danh tính dự kiến với phiên đã xác thực của request và chặn mismatch trước thao tác nghiệp vụ. FE xóa UI riêng tư, hủy request cũ và xác thực lại khi đổi tài khoản. Kiểm tra có sẵn hoặc QA được phép bao phủ đọc/gửi góp ý, học/nộp bài, admin và reset khi cookie thay đổi giữa các tab. Đóng khi dữ liệu không lẫn và không phát sinh ghi sai tài khoản. | 1–2 ngày |
| **2** | **P0-02 — Phục hồi PostgreSQL** | Danh sách bản sao, nơi lưu độc lập, quyền truy cập, lịch backup và hướng dẫn phục hồi. Xác minh một restore có kiểm tra schema, checksum, số bản ghi và trạng thái auth/tiến độ trên đích cách ly được phê duyệt. Ghi RPO/RTO đạt được. Chủ dự án biết cách tìm bản sao và xử lý khi mất quyền vào Neon. | 0,5–1,5 ngày |
| **3** | **P1-04 — Kiểm soát release** | Chọn deploy thủ công sau CI hoặc After CI Checks Pass. Dùng đúng SHA cho build, kiểm migration tương thích ngược và kiểm bộ health, auth, route học, private feedback sau phát hành. Có một trang chỉ dẫn rollback image, ưu tiên roll-forward khi schema đã đổi. | 0,5–1 ngày |

**Quyết định mở nhóm beta** khi cả hai mục P0 đã đóng và có quy trình phát hành rõ. Nếu chưa có bản sao có thể phục hồi hoặc hồi quy đổi tài khoản còn lỗi, dời lịch quảng bá. Các bước thao tác cloud, sao lưu dữ liệu thật, đổi cấu hình hoặc deploy cần lượt thực hiện được chủ dự án cho phép.

## 3. Giai đoạn 1 · Beta tiếng Hàn có kiểm soát

Bắt đầu với một nhóm người học thật đủ nhỏ để đọc hết góp ý. Một đến hai tuần đầu tập trung xác định nơi người học dừng, khắc phục lỗi có chứng cứ rồi mới mời thêm.

| Ưu tiên | Hạng mục | Điều kiện nghiệm thu |
| --- | --- | --- |
| **P1-01** | Hoàn thành và phục hồi bài nộp | Rớt mạng trước/sau khi server xác nhận đều có trạng thái dễ hiểu. Khi gửi lại, kết quả và XP được đối soát, lượt đã ghi không tăng số lần làm. Reload một bài đang dở mở đúng vị trí trên cùng trình duyệt. |
| **P1-02, P1-03, P1-09** | Vào học và khôi phục quyền truy cập | Ưu tiên Google, kiểm tỷ lệ lỗi/429 trong các lượt đăng nhập gần nhau và có thông báo có thể hành động. Giữ đường vào cho tài khoản password hiện hữu. Công bố kênh hỗ trợ dùng được khi không đăng nhập và thông tin dữ liệu tối thiểu. Quên mật khẩu được xử lý theo quy trình đã thống nhất. |
| **P1-05, P1-06** | Định vị và luồng bắt đầu | Người mới nhìn ra cách thử Hangul. Người đã biết chữ nhìn ra xếp lớp/chọn điểm bắt đầu. Trước khi vào học, hiển thị rõ nội dung sơ cấp, phần cấp 3 thử nghiệm, và phạm vi đồng bộ ở chế độ thiết bị. Gỡ hoặc đánh dấu liên kết dẫn đến placeholder gây hiểu nhầm. |
| **P1-07, P1-08** | Sử dụng được trên điện thoại và nhất quán | Rà menu, focus, zoom, Telex, gõ Hangul, tiếng bài nghe, tiếp tục bài và phản hồi lỗi. Người dùng bàn phím có lựa chọn luyện tương đương khi không vẽ. Sổ lỗi mô tả đúng phạm vi hoặc lưu được lỗi bài học online mà XP không đổi. |
| **P2-06** | Theo dõi phản hồi và định nghĩa chỉ số | Chủ dự án xem được mỗi tuần có bao nhiêu người vào học và hoàn thành buổi đầu. Phân loại tin nhắn theo lỗi chặn học, lỗi nội dung và nhu cầu. Hẹn phản hồi phù hợp với sức một người, ghi rõ số mẫu. |

Rà giáo trình theo thứ tự **buổi đầu → bài kiểm tra đầu → xếp lớp → chủ đề được học nhiều**. Với mỗi đợt chỉnh, kiểm mục tiêu bài, lời giảng, câu tự luyện, bản nghe, giải thích, mức độ khó dự kiến và ID ổn định. Chỉ đánh dấu duyệt sau khi đạt tiêu chí đã ghi. Không cần soạn tiếp toàn bộ TOPIK 3 để kiểm chứng lượt học đầu.

## 4. Đo MVP bằng người dùng thật

Các ngưỡng dưới đây là mục tiêu quyết định nội bộ để bắt đầu quan sát. Báo cả tử số/mẫu số và nguồn đến. Mẫu nhỏ dùng để ưu tiên phỏng vấn và sửa rào cản, chưa dùng để kết luận hiệu quả đào tạo hoặc nhu cầu thị trường.

| Chỉ số | Định nghĩa | Nguồn và cách dùng |
| --- | --- | --- |
| **Vào học** | Số người bắt đầu bài đầu trong 24 giờ / số người bấm bắt đầu, tính theo nhóm đầy đủ dữ liệu | Chỉ cần sự kiện tối thiểu không chứa trả lời, email hoặc nội dung chat, sau khi thống nhất chính sách thu thập. Nếu chưa có sự kiện bấm, báo riêng số tài khoản đăng ký có hoàn thành bài và ghi rõ mẫu số đó. |
| **Kích hoạt** | Số tài khoản hoàn thành bài đầu trong 24 giờ / số tài khoản mới đã đủ 24 giờ quan sát | Tận dụng thời điểm tạo tài khoản và các trường hoàn thành bài hiện có. Tách người dùng chỉ học trên thiết bị khỏi thống kê tài khoản khi thiếu đo lường. `user_progress` có hàng không đồng nghĩa đã học xong một bài. |
| **Quay lại học** | Số người ở nhóm đã kích hoạt có hoạt động học trong ngày 2–7 / số người đã kích hoạt có đủ 7 ngày quan sát | Ghi phương pháp và phạm vi đo. Streak chỉ giữ tóm tắt, chưa đủ cho mọi truy vấn lịch sử. Bắt đầu bằng mốc hoàn thành đề/bài lưu được, rồi bổ sung tín hiệu tối thiểu nếu cần. |
| **Sức khỏe luồng chính** | Tỷ lệ auth thành công, tỷ lệ 429/5xx, tỷ lệ nộp bị pending, thời gian từ CTA đến câu đầu | Dùng status/event code và request ID không chứa PII. Tách Google/password, cold/warm, FE/API, mobile/desktop. |
| **Chất lượng nội dung** | Các bài/câu có góp ý lặp, câu bị bỏ, tỷ lệ đạt và mức giải thích dễ hiểu theo nhóm | Soát câu bị báo, đọc góp ý đã được phép dùng và hỏi người học thật. Lưu nguồn, phiên bản và cách chấm khi chỉnh. Tránh suy ra khả năng đỗ thi từ đề chưa hiệu chuẩn. |

**Nhịp quyết định.** Sau tuần đầu, rà lượt rời nhiều nhất và 3–5 cuộc trao đổi ngắn nếu có người sẵn lòng. Sau một hoặc hai cohort đủ thời gian quan sát, tiếp tục cùng định vị nếu đã có người tự quay lại học và có nguyên nhân cụ thể cho các lượt rời. Nếu ít người tới bài đầu, kiểm tra thông điệp, cửa vào và tốc độ. Nếu người học bắt đầu nhưng ít quay lại, ưu tiên chất lượng bài đầu, xếp lớp, mạch bài và khả năng tiếp tục. Ghi riêng nhận định định tính, con số và phần chưa đo được.

## 5. Giai đoạn 2 · Sửa theo dữ liệu

| Khi quan sát được | Việc nhỏ làm trước | Đo lại để quyết định |
| --- | --- | --- |
| Khó vào app hoặc reload chậm ở lượt cold | Phân tách thời gian thức Render, DB, tải shell, auth và nhận outline. Giữ hệ thống cache hiện có. Rà đường vào trực tiếp bài đầu và FE prefetch. | Ở mạng di động, đo TTFB, thời gian tới thao tác đầu, LCP, INP, CLS, bytes, số request, p95 API. Đo warming/reload riêng. |
| Mở bài hoặc Sổ lỗi chậm trong khi host đã ấm | Kiểm tra fetch outline/full, parse JS, render và truy vấn progress. Tách phần nội dung cần cho Sổ lỗi nếu full pack là nguyên nhân. | So sánh cùng thiết bị, mạng, bài và trạng thái cache. Mục tiêu thử nghiệm warm: p75 tới câu đầu dưới 2,5 giây, chuyển bài p75 dưới 1,5 giây. Ghi kích thước mẫu và giữ thay đổi có ích đo được. |
| API chậm hoặc hay 409 khi dùng nhiều thiết bị | Quan sát p95, lock wait, query count và kích thước JSON. Ưu tiên tối ưu đường GET/LearningState có thể kiểm tra. Giữ revision và dữ liệu ổn định. | Khi có mẫu đủ, theo dõi p95 API học warm với mốc làm việc 500 ms, tách khỏi cold start và lỗi mạng. Dùng số đo trước/sau để chọn query/index tiếp theo. |
| Góp ý tăng, admin phải dò quá nhiều | Thêm trạng thái cần trả lời rõ, tải incremental và tối ưu query inbox. Chuông chỉ đưa vào khi có nhu cầu thông báo thật. | Chủ dự án tìm và trả lời tin mới với ít thao tác hơn. Kiểm số request/egress từ tab chat và tỷ lệ trả lời. |
| Lỗi nội dung tập trung vào một số bài | Làm tốt phần đã có. Dùng checklist biên tập, bài làm thực và độ khó theo cấp. Mở chặng mới sau khi nhóm beta còn cần nó hoặc hiện đã học tới giới hạn. | Ít lỗi lặp, lớp mục tiêu hiểu giải thích và có tỷ lệ hoàn thành tốt hơn. Mẫu nội bộ chưa đủ để công bố tương đương đề thi chính thức. |

Đưa các cải thiện P2-03, P2-04, P2-05, P2-07 và P2-08 vào lúc chạm đúng luồng. Giữ từng PR nhỏ và ghi cập nhật docs/kiểm thử có liên quan. P3 giữ ngoài đường ra mắt.

## 6. Khi nào cân nhắc nâng hạ tầng

Xem số đo theo ít nhất hai khoảng quan sát có traffic thực và loại trừ lần deploy/sự cố đơn lẻ. Dưới đây là điều kiện xem xét, không phải quyết định mua dịch vụ.

| Tín hiệu | Cách xử lý trước khi tăng chi phí | Điều kiện xét nâng |
| --- | --- | --- |
| Render cold start làm mất người dùng mới | Đo tách cold/warm và tỷ lệ bỏ ở bước đầu. Làm cửa vào/CTA rõ. So sánh với beta theo nhóm. | Có bằng chứng host ngủ là nguyên nhân chính và quy mô người bỏ đủ để biện minh chi phí giữ web ấm. |
| Neon hoặc Node gần giới hạn | Đo số kết nối, query đắt, egress, SRS và tải media. Sửa truy vấn, giới hạn payload, xem lại nhu cầu pooler. | Sự cố/quota lặp dù đã sửa chi phí dễ nhất, lưu lượng đang tăng bền. Tăng thành phần đang nghẽn trước. |
| Egress hoặc độ trễ audio | Kiểm cache/version/Range, số lần tải lại, nguồn clip và traffic thực. Đo riêng media với API. | Egress audio là nguyên nhân được xác nhận. Lúc đó so sánh caching hoặc lưu trữ media với chi phí build/egress hiện tại. |
| Cần thời gian phục hồi ngắn hơn | Duy trì backup độc lập, theo dõi tuổi bản sao, diễn tập và biết phạm vi mất dữ liệu chấp nhận được. | Restore đã diễn tập mà không đạt mục tiêu hoặc chính sách dữ liệu đòi hỏi cửa sổ dài hơn. |
| Có nhu cầu học offline hoặc đa ngôn ngữ | Xác nhận phân khúc, số người dùng chịu ảnh hưởng, và phần thật sự phải đồng bộ. | Người học thật chạm giới hạn thường xuyên, có nguồn lực biên soạn/QA và các chỉ số MVP đã có tín hiệu quay lại. |

## 7. Checklist cho chủ dự án trước mỗi đợt mời thêm người

1. Hai mục P0 đã có bằng chứng đóng, và bản backup gần nhất nằm trong RPO đã chọn.
2. Các thay đổi đã qua CI, kiểm migration và có commit rollback được ghi lại cùng giới hạn rollback DB.
3. Người dùng mới hiểu điểm xuất phát, thấy rõ trạng thái beta và tiếp tục được một bài đang dở trên điện thoại.
4. Kiểm hộp thư góp ý, có kênh hỗ trợ khi không đăng nhập và có người chịu trách nhiệm xử lý từng vấn đề.
5. Ghi số người thật trong cohort, lỗi chặn học, lỗi nội dung và một quyết định cụ thể cần kiểm chứng ở đợt tiếp theo.
