# Rà soát và cải thiện luồng học SoloLanguages

## Vấn đề phát hiện

- Menu Luyện tập dẫn vào Ôn tập thông minh ở chế độ nghe. Từ vựng, luyện theo lựa chọn và ôn theo lịch có cùng điểm vào dù phục vụ ba nhu cầu khác nhau.
- Flashcard trước đây chỉ ghi nhận hai mức nhớ trong cửa sổ đang mở. Tải lại trang làm mất vị trí. SRS đã có sẵn nhưng chưa nhận mức tự đánh giá.
- Trang Ôn tập buộc người học chọn cách ôn trước khi bắt đầu. Với tài khoản online, gõ từ là cách duy nhất lưu lịch ôn. Danh sách tạm bỏ chiếm diện tích kể cả khi rỗng.
- Trang Từ vựng mở sẵn các ví dụ và nút nghe ví dụ trên từng thẻ. Người học phải đọc qua nhiều thông tin phụ mới thấy từ tiếp theo.
- Trang chủ ưu tiên bài tiếp theo theo lộ trình. Bản nháp của một nhiệm vụ khác đang mở chưa được dùng để đưa người học quay lại.

## Thay đổi theo luồng

| Luồng | Thay đổi | File chính |
| --- | --- | --- |
| Điều hướng | Nhóm Học tập, Kiểm tra và Cá nhân. Hỗ trợ ở cuối sidebar. Hiện số từ đang chờ ôn trên desktop và mobile. | `AppNavigation.tsx`, `AppShell.tsx`, `app-navigation.css`, `router.tsx` |
| Từ vựng | Tìm kiếm, bộ lọc gập được, chi tiết từ mở khi cần và chọn nhiều từ cho flashcard hoặc viết. Loại từ lấy từ manifest khi có. | `VocabularyPage.tsx`, `languages/ko/src/content/vocab.ts`, `packages/content-schema/src/{types,schemas}.ts` |
| Luyện tập | Chọn bài học, cấp độ hoặc chủ đề rồi chọn dạng luyện. Đường dẫn Luyện nghe cũ vẫn mở đúng chế độ. | `PracticePage.tsx`, `SectionPages.tsx`, `App.tsx` |
| Flashcard | Ba chiều học, phát âm, gợi ý, bốn mức nhớ, Space, phím 1–4, vuốt để lật và chế độ tập trung. Kết quả có thời lượng và hàng đợi từ cần luyện lại. | `FlashcardSession.tsx`, `flashcard-draft.ts`, `flashcards.css` |
| Ôn tập | Mặc định ôn hỗn hợp theo từ đến hạn rồi xem kết quả. Sổ lỗi được nhúng và dùng lại route cũ. Nội dung câu sai chỉ tải khi mở. Quản lý từ đang ôn và tạm bỏ nằm trong mục gập. | `ReviewPage.tsx`, `ErrorsPage.tsx`, `words.ts` |
| Trang chủ | Ưu tiên nhiệm vụ còn mở có bản nháp, theo tài khoản và khóa học. Hiện nhắc ôn gần bài học hôm nay khi có từ đến hạn hoặc có lỗi để luyện lại. | `TodayPage.tsx`, `lesson/draft.ts` |

Các file kết nối gồm `apps/web/src/{state.tsx,api/client.ts,i18n/app-messages.ts,review.css}`, `apps/web/src/review/{ReviewRunner.tsx,OnlineReviewRunner.tsx,ItemView.tsx,SessionProgress.tsx}`, `apps/api/src/{learning.ts,routes/study.ts}`, `packages/core/src/{quiz.ts,srs.ts,progress.ts,index.ts}` và `packages/api-contract/src/index.ts`. Kiểm thử hồi quy nằm ở `apps/web/test/{online,review,shell,writing}.test.tsx`.

## Thành phần dùng chung và dữ liệu

- Các bài chọn nghĩa, chọn từ, điền từ, nghe, gõ và ghép cặp dùng `buildQuiz` và `ItemView`. Các luồng dùng lại ngân hàng từ của khóa, `SpeakButton`, `WritingPractice` và bộ lọc hiện có. Thanh tiến độ dùng `SessionProgress`. Màn mới dùng các token màu và nút của ứng dụng.
- Ôn chính thức dùng tiến độ đã lưu. Luyện theo chủ đề mặc định phục vụ thực hành. Flashcard cập nhật lịch khi người dùng bật tùy chọn hoặc mở từ phiên ôn, và từ đã được thêm, đang đến hạn, chưa được đánh giá trong ngày. Lật thẻ không tính kết quả. Lượt ôn lại trong phiên không tăng lịch ôn lần nữa.
- Giữ nguyên hộp Leitner và lịch của dữ liệu cũ. Quên quay về hộp đầu, Khó giữ hộp và ôn lại ngày sau, Đã nhớ tiến một hộp, Rất dễ tiến hai hộp trong giới hạn hiện có. Từ tạm bỏ giữ trạng thái riêng. Đánh giá không cộng XP. Các lần gửi online dùng cơ chế phiên tài khoản và số phiên bản tiến độ hiện có.
- Bổ sung `POST /v1/courses/:language/:course/recall` cho mức tự đánh giá và `POST /v1/courses/:language/:course/review-choices` cho câu chọn trong ôn hỗn hợp. Endpoint gõ từ nhận thêm trường tùy chọn `daily` và vẫn chấp nhận yêu cầu cũ. Server đối chiếu câu chọn với mã từ, giữ thao tác trong phạm vi tiến độ của tài khoản. Thay đổi dùng dữ liệu JSON và giao dịch hiện có. Không có migration.
- Bản nháp flashcard được giữ trên trình duyệt theo tài khoản, khóa học và điểm mở. Lịch ôn đã lưu qua server dùng lại được trên thiết bị khác. Khi trình duyệt chặn lưu trữ hoặc người dùng xóa dữ liệu trang, vị trí đang học trong flashcard không khôi phục được.
- Thời gian dự kiến trên trang Ôn tập tính từ số từ trong lượt hiện tại. Bộ đếm phiên flashcard tính thời gian mở lượt học.

## Tham khảo thiết kế học tập

Cách tách luyện theo yêu cầu và luyện lại lỗi tham khảo Practice Hub. Bốn mức tự đánh giá và phím tắt dựa trên mô hình ghi nhớ theo từng thẻ. Cách ưu tiên từ đến hạn giữ nguyên cơ chế SoloLanguages. [Duolingo Practice Hub](https://blog.duolingo.com/guide-to-duolingo-practice-hub/) · [Quizlet Flashcards](https://help.quizlet.com/hc/en-us/articles/360030988091-Studying-with-Flashcards) · [Anki Studying](https://docs.ankiweb.net/manual/studying) · [Memrise và lịch ôn tập](https://memrise.zendesk.com/hc/en-us/articles/360015889057-How-does-the-spaced-repetition-system-work)

## Kiểm tra

- `npm run check` đã qua kiểm tra literal ngôn ngữ, TypeScript và 4.827 bài kiểm thử trong 193 file. Bộ kiểm thử tích hợp dùng PostgreSQL tạm.
- `npm run build -w @solo/web` đã qua. Build vẫn báo gói nội dung tiếng Hàn khi tải đầy đủ có kích thước khoảng 562 kB sau gzip.
- Đã kiểm tra trên Chromium ở 1440, 820 và 320 px. Các luồng đã thử gồm thu gọn sidebar, nhảy vào bài đang dở từ Trang chủ, từ đến hạn, sổ lỗi, flashcard, lưu vị trí khi tải lại, phím tắt và vuốt. Đã kiểm tra lượt thử lại không tăng XP hoặc đẩy lịch ôn lần nữa. Chưa thử Safari trên iPhone thật.
- Phạm vi thay đổi dừng ở môi trường local.
