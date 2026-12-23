# SoloLanguages · Kế hoạch cải thiện toàn bộ website

**17/12/2026 · Bản giao việc cho từng đợt phát triển**  
Phạm vi gồm trải nghiệm công khai, sản phẩm học, chất lượng tiếng Hàn, frontend, backend, dữ liệu và vận hành. Mỗi mục 01–12 là một lần giao việc độc lập đủ lớn để model tự phân tích, thiết kế, sửa và kiểm thử. Chủ dự án chọn kết quả cần đạt, model tự chia bước.

## Đánh giá để quyết định làm gì trước

**Ưu tiên một buổi học tốt và một lần quay lại suôn sẻ.** Người học cần biết vì sao mình sai, làm được một câu mới và trở về đúng chỗ hôm sau. Chọn hai trải nghiệm mẫu xuyên suốt để tránh làm giao diện đẹp nhưng bài học vẫn khó hiểu.

- **Người mới** mở link trên điện thoại, thử phân biệt 아 và 이, vào Hangul, nghe từng âm, làm sai một câu, hiểu nguyên nhân, thử lại, đóng tab và quay lại.
- **Người đã biết sơ cấp** bỏ qua bảng chữ cái, chọn hoặc được gợi ý điểm vào phù hợp, hiểu cách thuật lại lời người khác, nghe tình huống mới, tự viết một câu rồi tìm lại phần cần ôn.

### Căn cứ và giới hạn

| Quan sát ở bản làm việc | Ý nghĩa cho kế hoạch |
| --- | --- |
| Landing đã có bài thử, FAQ và lộ trình. TodayPage đã phân biệt bắt đầu, tiếp tục, kiểm tra và hoàn tất. | Rà hành trình liền mạch và sự nhất quán. Tránh dựng thêm trang chủ hoặc màn hình chọn trùng nhau. |
| Có LessonOverview, LessonVisual, LecturePlayer, bài viết tay, sổ lỗi, xếp lớp và đề luyện. | Đánh giá người học có hiểu và vận dụng được hay không. Đếm số thành phần chỉ chứng minh tính năng tồn tại. |
| Đã thử từ Luyện tập vào Giao tiếp trên Chrome mô phỏng 320 px. Phân trang, nghe mẫu, tìm không dấu, thẻ và dữ liệu đã đánh giá sau tải lại hoạt động. | Đây là một đường đi cụ thể. Chưa thể kết luận về Safari, toàn bộ UI hoặc chất lượng 3.000 câu. |
| ConversationPage dùng state cho bộ đang học. conversation-progress lưu ratings và saved. Bộ mới lấy nhóm cần ôn trước rồi cắt 10 câu. | Có thể mất vị trí giữa lượt và lặp mãi nhóm khó. Xử lý cùng trải nghiệm ôn tập ở 06. |
| Có test đổi tài khoản, header theo tài khoản, API no-store, nén và ETag cho tài nguyên công khai. | Kiểm chứng các cơ chế đang có. Báo cáo cũ là đầu mối, không mặc định các lỗi cũ vẫn tồn tại. |
| Bản local có 17.585 tệp m4a của tiếng Hàn, deploy/audio.json khai báo 15.950 tệp tại lúc rà. Dockerfile.web khôi phục audio khi build. | Chênh 1.635 về số lượng, chưa đủ để kết luận thiếu đúng từng ấy file. Phải so danh sách khóa được tham chiếu với gói phục hồi sạch trước khi phát hành. |
| Thư mục làm việc ở feat/language-sdk với nhiều thay đổi chưa commit. render.yaml ghi codex/render-free. | Xác định đúng phiên bản nguồn trước khi giao việc và trước phát hành. Chưa xác minh cấu hình đang chạy trên Render. |

Đây là rà soát chọn lọc từ mã nguồn và một lượt thử local. Các mục ghi “kiểm tra” là giả thuyết cần xác minh, chưa phải lỗi đã tái hiện. Chưa chấm từng bài, chưa đo người dùng thật, chưa có cơ sở tuyên bố giáo trình đạt chuẩn thi. Đối chiếu [audit cũ](../AUDIT_REPORT.md) và [roadmap MVP](../PRODUCT_ROADMAP.md) khi cần lịch sử.

## Lịch giao đề xuất

| Đợt | Giao theo thứ tự | Điểm quyết định |
| --- | --- | --- |
| Trước khi quảng bá | 10 → 11 → phần kiểm tra bản đóng gói của 12 | Dừng phát hành nếu có lẫn tài khoản, mất điểm, chưa chứng minh phục hồi hoặc thiếu tài nguyên bắt buộc. |
| Trải nghiệm cốt lõi | 01 → 04 → 05 → 03 | Duyệt giao diện và hai bài mẫu trên điện thoại trước khi nhân rộng. Làm 04 và 05 theo hai lượt mẫu rồi toàn khóa. |
| Từ khách đến người học quay lại | 02 → 06 → 07 → 08 | Người học thử được, vào đúng trình độ, biết phần yếu và quay lại ôn. |
| Chuẩn bị mở rộng | 09 → hoàn tất 12 | Có số đo trước/sau, quy trình tiếp nhận lỗi và quyết định phát hành riêng. |

Nếu chỉ giao một việc về sản phẩm hôm nay, chọn **04, lượt mẫu**, dùng giao diện hiện tại. Nếu muốn duyệt hình thức trước, chọn **01**. Thứ tự trên là ưu tiên, không yêu cầu viết lại toàn bộ hệ thống trước khi dùng thử nội bộ.

## Mẫu lệnh giao cho model

> Đọc mục [MÃ] trong docs/WEB_IMPROVEMENT_PLAN.md, phần căn cứ và quy tắc chung. Thực hiện trọn hạng mục này trên bản làm việc hiện tại. Tự đọc file liên quan, kiểm tra giả thuyết và ghi lại hiện trạng trước khi sửa. Giữ phần đã tốt. Nếu lỗi không tái hiện, báo bằng chứng và chuyển sang phần còn lại. Tự làm, tự kiểm thử, tự review diff. Dừng đúng phạm vi mục được giao. Trả kết quả theo mẫu ở cuối. Không deploy, push, sửa DB thật hoặc ghi đè việc đang làm.

## 01 · Thiết kế lại trải nghiệm và hệ thống giao diện chung — P1

**Đích** Người dùng nhận ra cùng một sản phẩm ở mọi trang, nhìn vào biết việc chính cần làm, dùng một tay trên điện thoại và bàn phím trên desktop.

**Đọc** `apps/web/src/components/{AppShell,AppNavigation,Select,SearchableSelect,SelectListbox,LoadingSkeleton}.tsx`, `styles.css`, CSS từng trang, `router.tsx`. Đường dẫn frontend bên dưới tính từ `apps/web/src` nếu không ghi khác.

**Thực hiện** Chụp cùng trạng thái của landing, đăng nhập, hôm nay, lộ trình, bài học, kết quả, từ vựng, giao tiếp, cài đặt, admin. Đánh dấu nơi mắt phải tìm CTA, nội dung trùng, khoảng trắng bất thường, chữ Hàn bị cắt, thao tác bị thanh dưới hoặc bàn phím che. Chuẩn hóa màu tím cho hành động chính, nền trung tính, dropdown trắng liền khối, khoảng cách, cấp chữ, nhãn trạng thái và vùng chạm. Giữ chữ Hàn nổi bật, nghĩa Việt rõ, phiên âm tùy chọn. Dùng thành phần chung sẵn có. Thống nhất loading, trống, lỗi và thử lại. Giữ sidebar thu gọn, 5 mục mobile, liên kết sâu và nút quay lại.

**Nghiệm thu** Có ảnh trước/sau màn hình đại diện ở 360 và 1440 px, thử thêm 320, 390, 768 px, zoom 200%, Tab, Escape, focus sau đóng menu và giảm chuyển động. Không cuộn ngang toàn trang, không dựa riêng vào màu báo lỗi. Người dùng đi được đến mọi tính năng từ mobile. Chạy shell, course-load-boundary và test các component đã sửa. Không gộp đổi router hay thư viện UI.

## 02 · Landing, đăng nhập và buổi đầu — P1

**Đọc** `apps/web/{landing,index,terms,privacy}.html`, `marketing/`, `account/AccountGate.tsx`, `pages/{CoursePicker,Onboarding,PlacementPage}.tsx`, `App.tsx`.

**Thực hiện** Rà từ link quảng bá đến câu đầu. Ưu tiên thử ngay, giải thích ngắn học trên máy và lưu theo tài khoản, đưa người đã có nền tảng đến xếp lớp hoặc chọn tay. Loại bước nhập trùng, bảo toàn đích sau đăng nhập thường, Google hoặc khi hủy. Nêu rõ tiến độ khách được xử lý thế nào, không tự nhập đè vào tài khoản. Dùng ví dụ thật trên landing, thống nhất tên cấp, quyền riêng tư, thông tin liên hệ, metadata và ảnh chia sẻ.

**Nghiệm thu** Ghi số thao tác và thời gian tới câu đầu trước/sau cho khách mới, người quay lại, người mở link bài và người hủy Google. Không vòng lặp, không ép làm lại xếp lớp. Kiểm tra landing, onboarding, placement, google-account, online. Dùng mô phỏng OAuth trong test và ghi rõ phần chưa thử với Google thật.

## 03 · Dashboard, lộ trình, động lực và tiến độ — P1

**Đọc** `pages/{TodayPage,RoadmapPage,SectionPages}.tsx`, `components/GoalEditor.tsx`, `packages/core/src/{day,goal,stats,streak,progress}.ts`.

**Thực hiện** Ưu tiên một hành động theo trạng thái thực. Với người mới, cho biết sau buổi học sẽ làm được gì. Với người học dở, cho biết bài và bước sẽ tiếp tục. Khi hoàn thành, đưa ra phần nên ôn và buổi tiếp theo nếu đủ điều kiện. Gom chỉ số dài hạn vào Thành tích. Giải thích lý do khóa và đường mở khóa. Phân biệt TOPIK I cấp 1–2 và TOPIK II cấp 3, chỉ cho chọn mục tiêu đủ nội dung theo trạng thái phát hành. Không dự báo chắc ngày đỗ, không đổi luật thưởng để làm số đẹp.

**Nghiệm thu** Đối chiếu cùng hồ sơ ở hôm nay, lộ trình và thành tích trong các trạng thái mới, xếp lớp giữa khóa, học dở, còn bài kiểm tra, đã xong, sang ngày mới. CTA đến đúng bài, Back đúng trang, không cộng XP khi chỉ xem. Chạy unlock-flow, lesson-resume, goal, day, stats và streak.

## 04 · Chất lượng sư phạm và độ chính xác toàn giáo trình — P1

**Đọc** `docs/curriculum/plan-ko-*.md`, `languages/ko/src/{content,courses,levels,grading.ts,vietnamese-reading.ts}`, `languages/ko/test/content/`, `packages/content-schema`. Ưu tiên đọc mục lục và mã bài liên quan thay vì nạp toàn bộ kho vào một lượt.

**Lượt mẫu** Duyệt sâu bài nguyên âm đầu, một bài trợ từ cấp 1, một bài nghe hoặc đọc cấp 2 và bài tường thuật cấp 3. Ghi mã bài, trích đoạn có vấn đề, hệ quả, đề xuất sửa, nguồn kiểm tra, ví dụ và câu kiểm tra mới. Hai mẫu cần xem trực tiếp trong app là Hangul và tường thuật.

- Hangul cho nghe 아 và 이 riêng, chỉ khác biệt khẩu hình và vị trí nét, nhận diện âm khi ẩn chữ, sau đó đọc một tổ hợp chưa gặp. Gợi đọc Việt chỉ là gợi ý gần âm.
- Tường thuật bắt đầu từ lời gốc “내일 가요.” rồi đặt trong bối cảnh nói lại cùng ngày “민수가 내일 간다고 해요.”. Tách thân từ và lý do chọn dạng. Đối chiếu 가다 → 간다고, 읽다 → 읽는다고, 살다 → 산다고. Kiểm tra bằng động từ mới, tránh cho đáp án ngay trong gợi ý.

**Lượt toàn khóa** Lập bảng phủ theo mã chặng và bài từ manifest. Rà Hangul, cấp 1, cấp 2 và từng chặng cấp 3 thực có. Đối chiếu thứ tự kiến thức, từ chưa dạy, dịch Việt tự nhiên, kính ngữ, ngữ cảnh, đáp án tương đương, độ khó tăng dần và cơ hội dùng lại ở buổi sau. So với nguồn trong kế hoạch Sejong, SNU, tài liệu NIIED và giáo trình sơ cấp phù hợp. Ghi rõ nguồn thực sự đã đọc, mục liên quan và điểm chưa chắc. Tự viết ví dụ, tránh sao chép đề. Chạy kiểm tra tự động toàn kho, đánh giá ngôn ngữ theo từng chặng và lưu điểm dừng để lượt sau tiếp tục.

**Nghiệm thu** Bảng theo mã bài có các cột mục tiêu quan sát được, kiến thức nền, ví dụ đúng, lỗi dễ nhầm, bài vận dụng mới, giải thích khi sai, audio, nguồn và trạng thái. Đánh dấu từng tiêu chí đạt, cần sửa, chưa kiểm tra hoặc không áp dụng. Câu có hai đáp án hợp lý, sai tiếng Hàn hoặc dạy nhầm quy tắc phải xử lý trước khi đánh dấu đạt. Báo số bài đã đọc thủ công riêng với số qua test. Giữ ID và lịch sử học, cập nhật audio liên quan khi đổi lời. Chạy test content, grading, placement, vietnamese-reading. Không tự đổi nhãn bản nháp thành đã duyệt.

## 05 · Màn hình học, hình minh họa, nghe giảng và phản hồi — P1

**Đọc** `components/{LessonOverview,LessonPlayer,LessonVisual,BlockView,QuestionView,LecturePlayer,ExampleSounds}.tsx`, `lesson/`, `speech/`, `pages/{QuestPage,TestPage}.tsx`.

**Thực hiện** Áp dụng hai mẫu mục 04 theo nhịp tình huống → nhìn và nghe → giải thích ngắn → tự thử → sửa lỗi → vận dụng. Đặt ví dụ cạnh quy tắc, dùng sơ đồ đổi đuôi, mốc thời gian hoặc tranh chỉ khi làm sáng nghĩa. Để ghi chú dài mở theo nhu cầu. Cho nghe riêng từng mẫu, tốc độ thường và chậm, tránh chồng giọng Hàn và Hoài My. Khi sai, hiện câu đã làm, đáp án chấp nhận, lý do và cách thử lại. Giữ lời giải đề thi đến sau nộp. Kiểm tra bàn phím Telex, ghép chữ Hangul, nút Enter và mất mạng.

**Nghiệm thu** Quay lại câu 2 sau reload, giữ bản nháp, không lộ đáp án chưa nộp. Kiểm tra chuyển tab, thoát khi đang nghe, file lỗi, màn hình hẹp, chế độ giảm chuyển động. Có ảnh một bài chữ và một bài ngữ pháp ở cả bước học lẫn sửa sai. Chạy lesson-player, lesson-overview, daily-test, speech, lecture, near-miss và các test draft.

## 06 · Từ vựng, 3.000 câu giao tiếp, ôn tập và viết tay — P1

**Đọc** `pages/{VocabularyPage,ConversationPage,ReviewPage,ErrorsPage}.tsx`, `pages/conversation-progress.ts`, `review/`, `writing/`, `packages/core/src/srs.ts`, `languages/ko/src/{conversations,content/bank}`.

**Thực hiện** Kết nối từ, câu và lỗi với bài gốc khi có mã nguồn. Dùng cùng cách giải thích “chưa nhớ”, “đã nhớ”, “đến hạn”. Giữ bộ lọc, vị trí danh sách và lượt thẻ khi quay lại. Tham khảo flashcard-draft để lưu ID có thứ tự, vị trí và trạng thái lượt giao tiếp theo tài khoản, khóa, phiên bản. Đảm bảo nhóm chưa nhớ không chiếm hết mọi lượt hỗn hợp khi còn câu mới. Giữ chế độ chỉ ôn câu khó. Rà mẫu từng chủ đề về sắc thái lịch sự, nghĩa và giọng. Kiểm tra viết tay 2–3 âm tiết, nét ngắn, nghiêng và lệch nhẹ, phân biệt sai chữ với chưa đẹp, chỉ nét cần sửa và cho xem lại thứ tự. Giữ khả năng viết không cần nhìn mẫu.

**Nghiệm thu** Reload ở thẻ 6/10, đổi tài khoản, mất localStorage, câu bị gỡ sau cập nhật và 10 câu khó liên tiếp. Không trộn bộ, lặp điểm hay làm mất đánh dấu cũ. Kiểm thử 오이 cùng các chữ gần hình, tay trái và thao tác cảm ứng. Kiểm tra conversation, vocabulary-search, review, writing, srs, test kho câu. Công bố rõ phần nào chỉ lưu trên máy.

## 07 · Xếp lớp, Daily Test và độ tin cậy của đề TOPIK — P1

**Đọc** `pages/{PlacementPage,TestPage}.tsx`, `components/PracticeExamRunner.tsx`, `daily-test/`, `exam/`, `languages/ko/src/{placement.ts,content/exam-standard.ts,content/pilot-analysis.ts}`, `packages/core/src/{grading,scoring,exam-session}.ts`, `apps/api/src/{learning.ts,routes/study.ts}`.

**Thực hiện** Đối chiếu ma trận mục tiêu với câu hỏi thực tế, phân biệt nhớ ví dụ cũ và hiểu ngữ liệu mới. Kiểm tra gợi ý xếp lớp với hồ sơ chênh lệch nghe và đọc, giải thích vì sao chọn điểm vào và cho đổi. Rà câu đánh đố, phương án nhiễu, chấp nhận đáp án tương đương, rò đáp án qua transcript, ảnh hoặc dữ liệu API. Kết quả hiển thị câu đã chọn, đáp án, căn cứ trong đoạn nghe hoặc đọc, phần yếu và bài ôn. Tách điểm nghe, đọc, viết tự rà. Không nội suy điểm thi thật hoặc kết luận đỗ khi chưa có dữ liệu hiệu chuẩn.

**Nghiệm thu** Làm thử một đề mỗi cấp đang cung cấp, nộp trắng, câu bỏ qua, tải lại sát hết giờ, mất phản hồi khi nộp, bấm hai lần và mở lại kết quả. Đối chiếu điểm tay với máy ở ngưỡng đạt và sát ngưỡng. Không cho xem lời giải sớm. Chạy placement, daily-test, practice-exam, exam-resume, scoring, public-question và exam phía API.

## 08 · Hỗ trợ, quản trị và quyền kiểm soát của học viên — P1

**Đọc** `pages/FeedbackPage.tsx`, `feedback/MessageThread.tsx`, `admin/`, `apps/api/src/routes/{feedback,admin}.ts`, `packages/db/src/{feedback-repository,admin-repository}.ts`, `apps/web/privacy.html`.

**Thực hiện** Theo một góp ý từ học viên tới admin rồi trở lại. Kiểm tra tin chờ, gửi thất bại, đọc lịch sử và đổi hội thoại khi mạng chậm. Bổ sung báo lỗi tại câu học theo F4 nếu thiếu. Phân biệt rõ nhắn tin và tác vụ khóa tài khoản. Hiển thị đúng đối tượng và hậu quả trước khi xác nhận. Rà thông tin học viên có thể xem, sửa, yêu cầu xuất hoặc xóa theo chính sách thực tế. Không tự động xóa tài khoản trong đợt này. Giữ phân trang và cơ chế tải lại khi tab hiển thị, chỉ thay nếu có số đo.

**Nghiệm thu** Hai học viên và một admin trong môi trường test. Đổi luồng nhanh, phản hồi tới muộn, tài khoản bị khóa, admin mất quyền, bỏ mạng rồi gửi lại. Không hiện nhầm tin, không tự cuộn người đang đọc lịch sử xuống cuối, không để người thường thực hiện tác vụ admin. Test admin, feedback, account-context và account-change.

## 09 · Hiệu năng frontend, API và chi phí Render — P2, nâng P1 khi cản trở học

**Đọc** `apps/web/{vite.config,compressed-assets,speech-assets,outline-assets}.ts`, `App.tsx`, `catalog.tsx`, `api/client.ts`, `apps/api/src/{web,server}.ts`, `packages/db/src/*repository.ts`, `render.yaml`.

**Thực hiện** Đo bản build phục vụ qua API local, tránh lấy Vite dev làm chuẩn. Đo landing, dashboard → bài, đổi bài, mở từ vựng, giao tiếp, phát audio đầu và admin. Tách lần đầu, tải lại có cache và máy chủ khởi động lại. Ghi số request, byte truyền, LCP, CLS, độ trễ tương tác, thời gian hiện câu dùng được, API và truy vấn chậm. Lấy ít nhất 5 lượt cùng điều kiện cho so sánh trung vị. INP thực tế cần quan sát phiên người dùng, ghi rõ nếu chỉ đo tương tác mô phỏng. Dùng dữ liệu local được phép, không thử tải production.

**Chỉ sửa điểm nghẽn đo được** Rà chunk và tải trước có chọn lọc, tránh tải kho câu hoặc audio toàn bộ ở trang chủ. Kiểm tra 304, Brotli, gzip, Range và đổi phiên bản. Rà truy vấn lặp, số kết nối, phân trang, polling và đường xử lý mạng chậm. Không cache phản hồi cá nhân. Chỉ cân nhắc IndexedDB cho nội dung công khai nếu chứng minh lợi ích và có cách xóa bản cũ. Chưa cần CDN trả phí.

**Nghiệm thu** Bảng trước/sau cùng thiết bị, phiên bản, mạng và kịch bản. Không tăng thời gian reload để đổi lấy chuyển bài nhanh, không hạ chất lượng media. Xác nhận học được sau cập nhật khi tab cũ còn mở. Chạy web API, course-load-boundary, speech, online và kiểm tra build.

## 10 · Xác thực, phân quyền và an toàn phiên học — P0 khi có lỗi xác nhận

**Đọc** `account/AccountGate.tsx`, `api/client.ts`, `state.tsx`, `apps/api/src/{app,sessions,env}.ts`, `apps/api/src/routes/`, `packages/api-contract`. Đã có forAccount, AbortSignal, kiểm soát origin, giới hạn request và test đổi tài khoản.

**Thực hiện** Lập ma trận khách, học viên A/B, admin và tài khoản bị khóa cho từng nhóm dữ liệu. Rà quyền ở server, vòng đời cookie, đổi người dùng giữa tab, quay lại từ bộ nhớ trình duyệt, OAuth bị hủy, đăng xuất, hết hạn, tiến độ local, bản nháp, chat và admin. Rà thông tin nhạy cảm trong log, lỗi trả về, HTML và biến frontend. Chỉ sửa chỗ có chứng cứ. Không thay hệ đăng nhập chỉ vì báo cáo cũ.

**Nghiệm thu** Trong test local, tab A đang học hoặc gửi góp ý, tab B đổi tài khoản, phản hồi cũ về trễ. Tab A phải dừng tác vụ sai ngữ cảnh, không hiện hoặc ghi dữ liệu B. Kiểm tra cả khi trở lại A và ở chế độ khách. Có test hồi quy cho từng lỗi. Chạy account-change, account-context, google-account, google-auth, feedback, admin, online. Không thử trên người dùng thật.

## 11 · Backend, DB, chấm điểm và phục hồi — P0 khi có rủi ro mất dữ liệu

**Đọc** `apps/api/src/{learning.ts,routes/study.ts}`, `packages/db/{src,migrations,scripts,test}`, `packages/core/src/{progress,streak,stats,scoring}.ts`, `docs/architecture/backend.md`.

**Thực hiện** Vẽ đường ghi từ hoàn thành bài đến XP, streak, mở khóa, lịch ôn và kết quả. Kiểm tra transaction, ràng buộc, xử lý nộp lại, đồng thời hai tab, phiên bản giáo trình, đổi ngày giờ Việt Nam và xung đột lưu. So sánh quy tắc local với server. Dựng DB test rỗng và nâng từ schema cũ trong môi trường biệt lập. Thử sao lưu và phục hồi sang DB test thứ hai, xác minh bằng đọc lại lịch sử và tiếp tục học. Ghi quy trình khôi phục, thời gian đo và phần dữ liệu có thể mất giữa hai bản sao. Không đưa dump hoặc URL vào repo.

**Nghiệm thu** Hai lần gửi cùng thao tác chỉ ghi một kết quả theo quy tắc. Lỗi giữa chừng không để điểm và tiến độ lệch. Sau phục hồi đối chiếu số bản ghi, quan hệ, điểm từng phần, bài tiếp theo và quyền đọc. Dùng TEST_DATABASE_URL chỉ trỏ DB thử bỏ được, không dùng DATABASE_URL của app. Nếu test DB bị skip phải ghi chưa xác minh. Migration nếu cần là đề xuất riêng kèm đường lui, không áp dụng vào DB thật.

## 12 · Đóng gói, kiểm thử toàn tuyến và sẵn sàng phát hành — P0 trước phát hành nếu thiếu nội dung

**Đọc** `Dockerfile.web`, `.dockerignore`, `render.yaml`, `deploy/audio.json`, `tools/deploy/`, `docs/deploy-render-free.md`, `languages/ko/src/conversations/README.md`.

**Thực hiện** Xác định bản nguồn gồm cả file chưa được Git theo dõi. Đối chiếu nhánh chuẩn, không tự checkout hoặc reset. Trong bản sao sạch biệt lập, phục hồi gói audio theo cách Docker đang dùng. So khóa bắt buộc của bài giảng Hoài My, tiếng Hàn, đề, từ và giao tiếp với file phục hồi và file build. Phân biệt thiếu, thừa, sai giọng và khác phiên bản. Kiểm tra link sâu trả đúng HTML, media trả đúng loại và phát được, API sẵn sàng, cache cũ không trỏ file mất. Không tạo bản phát hành công khai để thử.

**Nghiệm thu** Có danh sách thiếu theo mã bài, lệnh tái hiện, báo cáo build và đường lui phiên bản trước. Kiểm tra khách → học → reload, tài khoản → thi → xem lại, góp ý → admin và tab cũ sau đổi bản. Chạy npm run check, npm run build:web và npm run audio:conversation -w @solo/lang-ko -- --check trong môi trường phù hợp. Báo riêng test bị bỏ qua. Chỉ đề xuất phát hành khi qua điều kiện, đợi chủ dự án ra lệnh deploy.

## Nên bổ sung tính năng gì?

F1–F7 đều có thể giao riêng bằng mẫu lệnh đầu tài liệu. Đây là đề xuất sản phẩm, chưa có dữ liệu để khẳng định nhu cầu. Kiểm tra phần tương đương trước khi làm. Ưu tiên nối vào màn hình hiện tại, tránh thêm bảy mục vào sidebar.

| Thứ tự | Tính năng | Điểm vào | Phần liên quan | Công dự kiến |
| --- | --- | --- | --- | --- |
| Đầu tiên | F1 Sửa lỗi bằng câu mới | Kết quả và Sổ lỗi | 04, 07 | Vừa |
| Cùng đợt đầu | F4 Báo sai tại bài | Câu hỏi, bài giảng và audio | 08, 10 | Nhỏ nếu dùng chat sẵn có |
| Tiếp theo | F2 Buổi học theo quỹ thời gian | Hôm nay | 03, 06 | Vừa |
| Tạo khác biệt | F3 Đóng vai hội thoại | Luyện tập và cuối bài | 05, 06 | Vừa |
| Có lịch sử học đủ dùng | F5 Bản đồ điểm yếu | Thành tích | 07, 11 | Vừa |
| Có nhu cầu học nhiều máy | F6 Tiếp tục trên máy khác | Tài khoản | 10, 11 | Cao |
| Có phản hồi về mục tiêu | F7 Du học và đi làm | Chọn mục tiêu | 04, F3 | Vừa |

### F1 · Sửa lỗi bằng câu mới

**Vì sao làm trước** Người học có thể nhớ đáp án vừa xem nhưng vẫn sai khi gặp câu khác. Đây là cơ hội cải thiện chất lượng học ngay từ nội dung đang có.

**Luồng** Sau khi nộp, bấm “Luyện lại phần này”. Hiện câu đã làm, đánh dấu chỗ sai, giải thích ngắn bằng tiếng Việt. Cho làm 1–3 câu khác cùng kỹ năng. Ví dụ nhầm 에 và 에서 thì đối chiếu 학교에 가요 với 학교에서 공부해요, sau đó hỏi một tình huống ở thư viện. Nếu chưa có câu thay thế, dẫn về đúng đoạn bài học và ghi rõ đây là xem lại.

**Bản đầu** Dùng ErrorsPage, TestPage và QuestionView. Thử với nguyên âm dễ nhầm, trợ từ và một cấu trúc cấp 3. Gắn mã kỹ năng và liên kết câu đã biên tập. Không sinh câu trực tiếp lúc làm bài hoặc dùng câu đề kín.

**Nghiệm thu** Lỗi thuộc phạm vi mẫu đều mở được bài sửa phù hợp. Giữ điểm lần thi, không cộng XP hai lần. Phân biệt đã xem với đã vận dụng đúng. Đo lượt làm tiếp, tỷ lệ đúng câu mới và lần ôn sau.

### F2 · “Hôm nay mình có 5, 15 hoặc 30 phút”

**Luồng** Chọn thời lượng cạnh bài hôm nay. 5 phút ưu tiên việc dở hoặc vài mục đến hạn, 15 phút thêm một hoạt động trọng tâm, 30 phút ghép bài chính với luyện và ôn. Xem trước nội dung, thời lượng dự tính và đổi về lộ trình thường.

**Bản đầu** Dùng TodayPage, day, goal và bộ ôn hiện có. Chỉ xếp hoạt động hợp lệ. Không tự mở đề có đồng hồ, cắt bài bắt buộc, mở khóa sớm hoặc ép dừng khi hết thời gian dự tính.

**Nghiệm thu** Thử người mới, đang học dở, không có từ đến hạn và đã xong ngày. Đổi thời lượng không mất bài. So tỷ lệ bắt đầu, hoàn thành một hoạt động và quay lại hôm sau với trải nghiệm trước.

### F3 · Đóng vai và nghe lại giọng mình

**Luồng** Chọn quán cà phê, hỏi đường hoặc giới thiệu bản thân. Nghe người đối diện, tự nói câu đáp, mở gợi ý nếu cần, so giọng mình với mẫu và thử lại. Kết thúc bằng biến thể mới, lưu câu khó.

**Bản đầu** Mỗi tình huống 4–6 lượt thoại được biên tập, vai và mức lịch sự nhất quán. Dùng kho câu và giọng có sẵn khi khớp. Cho chọn câu đáp hoặc tự nói. Chỉ xin mic khi bấm thu, hiện trạng thái đang thu, dừng khi rời trang, xóa bản thu khi kết thúc, không tải lên server. Không cho điểm phát âm khi chưa có cách đánh giá đáng tin.

**Nghiệm thu** Thử có mic, từ chối mic, thiết bị không hỗ trợ, gián đoạn âm thanh và mạng chậm. Vẫn hoàn thành bằng chọn câu. Đo lượt hoàn thành hội thoại, thử lại và dùng tình huống tiếp theo. Không lưu giọng để thống kê.

### F4 · Báo lỗi đúng câu, admin mở đúng chỗ

**Luồng** Tại bài hoặc kết quả bấm “Báo lỗi”, chọn dịch nghĩa, đáp án, âm thanh, hiển thị hoặc khác. Xem trước thông tin sẽ gửi và sửa lời nhắn. Admin nhận trong hộp thư cũ, mở được bài liên quan và trả lời.

**Bản đầu** Tận dụng FeedbackPage, MessageThread và AdminFeedback. Đính kèm mã khóa, bài, câu và phiên bản công khai. Kiểm tra mã tham chiếu thay vì nhận đường dẫn tùy ý. Không tự gửi đáp án cá nhân, ảnh, token, bản thu hoặc nội dung đề chưa nộp.

**Nghiệm thu** Gửi xong quay lại đúng câu. Thử gửi lỗi, gửi hai lần, bài đổi phiên bản và đổi tài khoản. Theo dõi lỗi lặp theo mã nội dung, báo cáo đủ thông tin để sửa và thời gian xử lý.

### F5 · Bản đồ điểm yếu

**Luồng** Trong Thành tích, chọn nghe, đọc, viết, ngữ pháp hoặc nhóm âm. Hiện số câu đã làm, lỗi lặp trong khoảng thời gian chọn và tối đa ba khuyến nghị kèm nút luyện đúng phần yếu.

**Bản đầu** Dùng dữ liệu truy được về mã bài và kỹ năng. Tách lần đầu khỏi làm lại, điểm máy khỏi viết tự rà. Nếu lịch sử chỉ có tổng điểm, hiển thị ở độ chi tiết tương ứng. Không kết luận năng lực từ vài câu.

**Nghiệm thu** Thử hồ sơ mới, ít dữ liệu, lỗi lặp, điểm mâu thuẫn và bài đã đổi. Người học hiểu vì sao được gợi ý. Đo lượt chuyển sang luyện và thay đổi ở câu mới cùng kỹ năng.

### F6 · Đồng bộ phần học dở có kiểm soát

**Luồng** Khi đăng nhập máy khác, thấy trạng thái đã đồng bộ và có thể tiếp tục. Nếu có hai bản khác nhau, hiện thời gian, bài và bước để người học chọn. Khách được giải thích trước khi nhập dữ liệu.

**Bản đầu** Kiểm kê dữ liệu đã đồng bộ và dữ liệu chỉ lưu trình duyệt. Thí điểm bộ câu đã lưu và vị trí thẻ. Đề xuất phiên bản dữ liệu và xử lý xung đột trước khi cần migration. Giữ đề có đồng hồ và điểm số theo quy tắc server. Không tự nhập bản nháp khách.

**Nghiệm thu** Hai trình duyệt, mất mạng, ghi đồng thời, đăng xuất giữa lúc lưu, tab cũ sau deploy. Không mất đánh dấu, ghi đè im lặng hoặc trộn người dùng. Đo số lượt tiếp tục thành công trước khi mở rộng.

### F7 · Hành trình du học và đi làm

**Luồng** Chọn mục tiêu phụ bên cạnh TOPIK. Du học gồm hỏi phòng học, xin xác nhận và gặp giảng viên. Đi làm gồm chào đồng nghiệp, xác nhận lịch và báo trễ. Mỗi tình huống gồm nghe, từ cần dùng, hội thoại và nhiệm vụ cuối.

**Bản đầu** Mỗi mục tiêu thử ba tình huống, tái sử dụng bài và câu theo mã, bổ sung đúng khoảng trống. Nêu yêu cầu đầu vào, kính ngữ và cách diễn đạt tự nhiên. Không nhân đôi giáo trình hoặc đổi điều kiện thi TOPIK.

**Nghiệm thu** Chuyển về TOPIK không mất tiến độ, vận dụng trong một tình huống mới. Đo tỷ lệ đi tiếp tình huống thứ hai và hỏi người học tình huống nào họ thực sự cần.

## Đo giá trị trước khi mở rộng

Khi ít người, ưu tiên quan sát người học đồng ý tham gia. Ghi số người hoàn thành trên tổng số đã thử, đoạn họ dừng và điều họ hiểu sai. Tách khách với tài khoản, người mới với người đã biết Hangul. Không coi vài lượt thử là bằng chứng thống kê.

- **Vào học** Đo từ mở landing đến tự trả lời câu đầu và số lần cần trợ giúp.
- **Hiểu bài** Sau buổi học yêu cầu tự giải thích và làm một câu mới không nhìn mẫu.
- **Quay lại** Hỏi người học định làm gì tiếp. Kiểm tra họ quay lại được đúng bài sau 1 và 7 ngày nếu có dữ liệu.
- **Tin cậy** Ghi riêng chấm oan, mất bài, thiếu audio, nội dung sai và lẫn tài khoản.
- **Chi phí** So công vận hành, tài nguyên và số người thực sự sử dụng từng chức năng.

Nếu cần thống kê tự động, xác định mục đích, dữ liệu tối thiểu, thời hạn giữ và quyền truy cập trước. Không mặc định gắn dịch vụ phân tích bên thứ ba hoặc lưu văn bản người học, email, chat, giọng nói. Chưa ưu tiên chatbot trả phí, bảng xếp hạng công khai, app native, thêm ngôn ngữ hoặc mở hàng loạt cấp 4–6 khi trải nghiệm hiện tại chưa được kiểm chứng.

## Quy tắc chung và mẫu bàn giao

- Bắt đầu bằng git status. Giữ thay đổi sẵn có. Không tự reset, xóa, đổi nhánh, push, deploy, dùng secrets hoặc can thiệp production. Giữ React/Vite, Hono, Drizzle, PostgreSQL và ngân sách hiện tại.
- Đọc đúng module và test liên quan. Không nạp kho từ, toàn bộ audio hoặc in JSON lớn. Nếu việc kéo dài, ghi mã bài đã xử lý, phần còn lại và lệnh kiểm tra để model khác tiếp tục.
- Giữ đường dẫn cũ, mobile, chuỗi giao diện qua i18n và tiếng Hàn trong module ngôn ngữ. Không cắt chức năng, chất lượng ảnh, âm thanh hay bài học để đạt tốc độ. Thay đổi giao diện cần ảnh trước/sau và kiểm tra bàn phím.
- Dùng Node theo .nvmrc. Từ thư mục gốc chạy npx vitest run kèm đường dẫn file test. Chạy npm run typecheck và npm run check:literals khi sửa mã. Trước khi gộp nhiều phần chạy npm run check và npm run build:web. Không coi test bỏ qua là đã đạt.
- **P0** ảnh hưởng bảo mật, mất dữ liệu hoặc chặn phát hành. **P1** cản trở học hoặc làm giảm độ tin cậy. **P2** cải thiện có thể đo. **P3** chờ nhu cầu. Khi gặp P0 ngoài phạm vi, báo rõ và đề xuất tách xử lý.

**Kết quả mỗi lần giao** gồm mã mục và trạng thái, bằng chứng trước sửa, thay đổi và file chính, cách tự xem trên local, ảnh hoặc số đo tương ứng, test đã chạy và kết quả, phần chưa xác minh, rủi ro và cách hoàn tác. Với nội dung, thêm mã bài đã rà, nguồn và phần cần kiểm chứng. Chỉ đánh dấu xong khi đạt tiêu chí của mục đó.
