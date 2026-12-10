# Xếp lớp nhanh và điểm bắt đầu

Mục tiêu: người đã học trước không bị buộc làm lại Hangul hoặc toàn bộ phần cơ bản. Người mới vẫn học từ đầu như cũ. Có thể vào từ onboarding, Tổng quan, Kiểm tra hoặc menu Xếp lớp nhanh.

## Luồng người học

- Tự chọn ngay một buổi đã được biên soạn, hoặc chọn nhanh giai đoạn. Không hiển thị cấp chưa có bài.
- Khảo sát tiếng Hàn tối đa12 câu:4 đọc Hangul,4 nền tảng sơ cấp,4 hiểu tình huống. Đạt ít nhất3/4 trong nhóm thì đi tiếp; chưa đạt thì dừng, không bắt làm hết.
- Các mốc gợi ý: Hangul buổi1; cấp1 buổi1; cấp1 buổi41; cấp2 buổi1. Đây là mốc nội bộ của lộ trình, không là điểm hay chứng chỉ TOPIK. Ngưỡng75% này không thay ngưỡng85% của Daily Test.
- Khoảng3–5 phút là ước tính thiết kế, chưa đo pilot. Không giới hạn giờ làm. Có nút Chưa biết; không buộc gõ bàn phím Hàn để kiểm tra khả năng nhận biết.
- Tắt gợi đọc/phiên âm trong khảo sát để không lộ cách đọc khi kiểm Hangul.
- Bài nghe có thể đọc lời thoại khi không nghe được; ghi usedTranscript và nói rõ không đánh giá nghe riêng trong trường hợp này. Toàn bài không kiểm nói/viết.
- Kết quả chỉ gợi ý; người học xác nhận theo gợi ý hoặc tự chọn điểm khác. Có thể chọn lại sau, giữ nguyên dữ liệu cũ. Bài ngắn có thể bỏ sót lỗ hổng nên UI hướng dẫn lùi/tiến chặng nếu thấy khó/dễ.

Các câu do dự án tự soạn, đối chiếu nhiệm vụ đọc chữ, câu ngắn và tình huống quen trong [mô tả sơ cấp SNU](https://lei.snu.ac.kr/mobile/en/klec/regular/curriculum.jsp). Không dùng đề của SNU/Sejong, không quy12 câu thành kết quả xếp lớp chính thức hoặc khẳng định đã đạt một bậc năng lực. Chưa có dữ liệu pilot/độ tin cậy đo lường.

## Dữ liệu và mở khóa

`Progress.startingPoint` là lựa chọn đường học theo từng tài khoản/khóa, gồm dayId/source/at. `Progress.placement` lưu gợi ý được chấp nhận và điểm từng nhóm; không lưu thành test-submitted. Các trường mới optional, dữ liệu cũ vẫn đọc được, không cần migration SQL vì progress là JSON.

Phần trước điểm bắt đầu có thể ôn lại; đánh dấu bypassed nếu chưa hoàn thành. Không giả lập lessonsDone, test pass, từ đã học, XP hoặc streak. Thống kê chỉ tính hoạt động thật. Sau điểm bắt đầu vẫn phải hoàn thành các nhiệm vụ/ngày theo thứ tự. Đổi điểm bắt đầu không xóa điểm, lỗi, SRS, nháp hay bài đã hoàn thành. ID điểm cũ không còn tồn tại thì khóa học trở về logic bắt đầu bình thường.

- `POST /v1/courses/:language/:course/placement`: revision + testId + tối đa16 answers có thứ tự + usedTranscript. Server chấm lại và chỉ nhận một bài đã kết thúc hợp lệ, từ chối ID sai/thiếu/lặp/thừa hoặc câu sau khi đã dừng sớm. Việc lưu gợi ý không tự chuyển điểm bắt đầu.
- `PATCH /v1/courses/:language/:course/starting-point`: revision + dayId + source. Chỉ nhận ngày thuộc khóa có bài thật; nguồn assessment phải khớp gợi ý đã lưu. Dùng cùng transaction/revision như tiến độ hiện có; cũ phiên bản trả409, không ghi đè thiết bị khác.
- FE offline dùng chung bộ chấm/quy tắc. Nháp khảo sát nằm localStorage, tách tài khoản/khóa và có fingerprint câu hỏi+cấu hình; giữ câu đang làm, lựa chọn chưa nộp và seed xáo đáp án. Nháp không đồng bộ qua thiết bị. Reload không tự gửi kết quả lên server; chỉ gửi khi người học xác nhận gợi ý.

## Mở rộng và kiểm tra

Ngân hàng nằm trong ContentPack.placement của từng ngôn ngữ; LanguageModule.placement có testId/checkpoints (câu, nhãn, ngưỡng, targetDayId). Core/BE/FE không chứa ID tiếng Hàn. Khi đổi câu/ngưỡng, tăng testId; giữ ID bài học và tiến độ cũ. Các cấu hình sai hoặc quá16 câu bị chặn trước khi phục vụ.

Hồi quy bao gồm4/8/12 câu, ranh giới3/4, thứ tự/thừa/thiếu đáp án, chấm server, xung đột revision, lựa chọn thủ công, đổi lại điểm, reload câu/lựa chọn, giữ số liệu thật và trạng thái các chặng bị bỏ qua. Bộ test tự động xác minh cơ chế, không chứng minh độ chính xác đo trình độ trên người học thật.
