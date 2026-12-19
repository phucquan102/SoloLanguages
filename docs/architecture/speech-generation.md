# Tạo giọng giảng tiếng Hàn

Cập nhật 2026-12-11. Chủ dự án đã nghe mẫu và chọn **Hoài My Neural** cho lời giảng Việt: `vi-VN-HoaiMyNeural`, tốc độ `-5%`, cao độ `-2Hz`, âm lượng `-5%`. Ví dụ tiếng Hàn dùng Yuna, 150 từ/phút. Bài nghe có đoạn phát riêng và kho từ bổ sung dùng `ko-KR-SunHiNeural` ở tốc độ `-8%` khi tạo file mới. Sổ từ điển còn có liên kết đến mục gốc để nghe và đối chiếu phát âm.

## Chạy trên máy Mac

Cần Node theo `.nvmrc`, Python 3.10+, `say`, `afconvert` và giọng Yuna đã cài trong macOS. Từ thư mục gốc:

```sh
python3 -m venv .venv-audio
.venv-audio/bin/python -m pip install -r languages/ko/scripts/requirements-audio.txt
SOLO_EDGE_TTS="$PWD/.venv-audio/bin/edge-tts" npm run audio -w @solo/lang-ko
```

`.venv-audio/` cần nằm ngoài Git. Có thể dùng venv ở thư mục khác và truyền đường dẫn tuyệt đối qua `SOLO_EDGE_TTS`. Mặc định hai yêu cầu cùng lúc; `SOLO_AUDIO_CONCURRENCY=1` giảm tải khi dịch vụ giới hạn kết nối. Tác vụ `say` luôn chạy tuần tự. Không chạy hai phiên generator cùng ghi một thư mục.

Script dùng [edge-tts](https://github.com/rany2/edge-tts), không cần khóa API. [Danh mục Microsoft](https://learn.microsoft.com/en-us/azure/ai-services/speech-service/language-support?tabs=tts) xác nhận Hoài My là giọng nữ Việt. Dịch vụ online có thể đổi hoặc giới hạn truy cập; nếu lỗi, sửa nguyên nhân rồi chạy lại. Render không gọi dịch vụ này lúc người học bấm nghe: audio đã tạo được đóng gói trước khi deploy.

## Tạo giọng cho toàn bộ kho từ

Trên máy Mac, cài cùng môi trường Python ở trên rồi chạy từ thư mục gốc.

```sh
SOLO_AUDIO_PYTHON="$PWD/.venv-audio/bin/python" npm run audio:dictionary -w @solo/lang-ko
npm run audio:dictionary -w @solo/lang-ko -- --check
```

Script gửi các nhóm từ ngắn và dùng mốc thời gian do dịch vụ trả về để cắt tiếng từng từ. Các từ bị ghép trong cùng một mốc được thử lại với nhóm nhỏ hơn. File hợp lệ được tái sử dụng khi chạy tiếp. Script giữ chất lượng AAC mono 24 kHz ở 48 kbps và chỉ đưa file hoàn chỉnh vào thư mục audio. Chạy một phiên tạo audio tại một thời điểm.

Ứng dụng phát file tĩnh từ Render, tải từng file người học bấm nghe và để trình duyệt lưu theo phiên bản audio. Các lần phát trên production không gọi dịch vụ tổng hợp giọng nói.

## Tạo lại và khôi phục

- Gom lời giảng, ví dụ, bài nghe, đoạn đọc có nút Nghe, câu xếp lớp và từ vựng bằng cùng quy tắc tách `|`/`audioKey` của ứng dụng. Đoạn đọc tiếng Hàn trong câu luyện dùng SunHi Neural như câu nghe.
- `.speech-profiles.json` ghi chữ ký engine/voice/rate/pitch/volume theo từng file, checkpoint sau mỗi 10 file. Cùng nội dung nhưng đổi giọng vẫn được tạo lại. File Yuna từ generator cũ được giữ, lời Việt cũ phải tạo lại. Không sửa tay sidecar để giả hoàn thành.
- Mỗi file được tạo và chuyển mã trong thư mục tạm cạnh đích; chỉ đổi tên thay file sau khi có kết quả khác rỗng. Lỗi mạng/encoder giữ audio cũ. Exit khác 0 nếu có file lỗi. Chạy lại chỉ bổ sung phần thiếu/khác profile.
- Audio và sidecar không vào Git. `deploy:prepare` chỉ đóng gói `.m4a`, so byte để nhận ra thay giọng, kể cả cùng tên. Publish archive đúng SHA256 trước khi push nhánh deploy; xem [deploy Render](../deploy-render-free.md).
- Vite tạo đường dẫn `/audio/<phiên-bản>/<khóa>.m4a` theo nội dung của bộ file. App tải file khi người học bấm nghe và trình duyệt có thể lưu bộ audio theo phiên bản. Không đổi khóa bài/đáp án/tiến độ để đổi giọng.

## Lời giảng

UI đưa mục tiêu lên trước phần phát bài giảng. Trong dữ liệu vẫn giữ thứ tự khối và khóa bài để ổn định nháp. Cấu trúc soạn: một mục tiêu → quy tắc ngắn → ví dụ đối chiếu → một lỗi dễ mắc → yêu cầu tự thử. Tách lời Việt và mẫu Hàn thành các đoạn đúng ngôn ngữ. Khi gợi âm Việt, nói “gần âm ơ/ư”, không đọc tên Latin “eo/eu” như từ tiếng Việt. Gợi âm không thay tiếng Hàn hoặc thêm thanh điệu Việt.

Hai bài mở đầu `h1-vowels-basic` và `t1-copula` được sửa lời giảng lần này. Đo duration các file bằng `afinfo` rồi cộng khoảng dừng: khoảng101giây và90giây, tương ứng; đây là thời gian phát 1×, chưa tính người học dừng/nhại lại. Những bài đã rõ giữ nguyên; 303/303 bài hiện có mục tiêu, lời giảng và khối lỗi thường gặp. Kiểm tự động về độ dài, ký tự, từ đã học chỉ là kiểm cấu trúc, không đo độ dễ hiểu thực tế. Thay chữ giảng ở hai bài làm nháp cũ của chính hai bài bị đánh dấu nội dung đổi theo cơ chế hiện hành; kết quả đã hoàn thành vẫn giữ.
