# Hạng mục 09 · Hiệu năng bản build local

## Thay đổi giữ lại

Dashboard tải danh mục hơn 17.000 tệp phát âm do danh mục nằm chung trong một gói JavaScript được sử dụng ở nhiều màn hình. Gói nút phát giảm từ khoảng 143 KB xuống 2 KB sau nén Brotli. Danh mục chuyển sang tệp nhị phân công khai có tên chứa phiên bản. Dashboard không tải tệp này. Bài học và trang có phát âm tải danh mục khi cần, song song với nội dung khi mở trực tiếp. Các tệp M4A, chất lượng giọng và cơ chế nghe chậm giữ nguyên.

Trong mẫu đo, tổng dung lượng tải lần đầu trên Tổng quan giảm 140,2 kB, khoảng 22%. Các màn hình có âm thanh phát sinh một yêu cầu công khai trong lần đầu và tăng 0,7–0,8 kB tổng dung lượng. Dung lượng tải lại giữ nguyên. Khi tải danh mục thất bại, trình duyệt vẫn có thể dùng giọng hệ thống nếu thiết bị có giọng phù hợp. Lần mở lại màn hình có thể thử tải danh mục lần nữa.

## Đo trước và sau

Hai bản build phục vụ qua Hono local với PostgreSQL 17 trong thư mục thử riêng. Chromium mô phỏng điện thoại 390 × 844, CPU chậm 2 lần, độ trễ mạng 35 ms, tải xuống 4 MB/s. Mỗi màn hình có 5 lượt cho mỗi điều kiện. Lần đầu dùng hồ sơ trình duyệt mới. Lần tải lại giữ cache và cùng kịch bản. “Sẵn sàng” là lúc thành phần mục tiêu hiển thị, ví dụ nút mở bài, danh sách câu hoặc bảng admin. Dung lượng gồm tài nguyên cùng origin quan sát được trong Resource Timing. Cột tương tác là trung vị của độ trễ lớn nhất ghi nhận mỗi lượt có sự kiện được Chromium ghi. Dấu gạch nghĩa là chưa có số đo. Đây là kiểm tra mô phỏng, chưa đo INP từ người dùng thật.

| Màn hình | Cache | Sẵn sàng (ms) | LCP (ms) | CLS | Tải qua mạng | Dung lượng (kB) | Tương tác đo được (ms) |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Landing | Lần đầu | 218 → 182 | 236 → 200 | 0.000 → 0.000 | 5 → 5 | 44.8 → 44.8 | — → — |
| Landing | Tải lại | 89 → 77 | 80 → 76 | 0.000 → 0.000 | 1 → 1 | 0.3 → 0.3 | — → — |
| Tổng quan | Lần đầu | 1012 → 923 | 1016 → 948 | 0.000 → 0.000 | 42 → 42 | 636.4 → 496.2 | 48 → 48 |
| Tổng quan | Tải lại | 924 → 915 | 864 → 848 | 0.000 → 0.000 | 4 → 4 | 1.6 → 1.6 | 40 → 40 |
| Mở trực tiếp bài | Lần đầu | 988 → 920 | 1004 → 936 | 0.000 → 0.000 | 43 → 44 | 659.4 → 660.1 | 32 → 32 |
| Mở trực tiếp bài | Tải lại | 973 → 923 | 584 → 552 | 0.000 → 0.000 | 4 → 4 | 1.6 → 1.6 | 32 → 32 |
| Từ vựng | Lần đầu | 1436 → 1388 | 1064 → 964 | 0.032 → 0.032 | 48 → 49 | 949.9 → 950.6 | — → — |
| Từ vựng | Tải lại | 1034 → 984 | 932 → 884 | 0.032 → 0.032 | 4 → 4 | 1.6 → 1.6 | — → — |
| Câu giao tiếp | Lần đầu | 1411 → 1384 | 1036 → 984 | 0.000 → 0.000 | 41 → 42 | 785.0 → 785.8 | 56 → 48 |
| Câu giao tiếp | Tải lại | 935 → 914 | 916 → 888 | 0.000 → 0.000 | 4 → 4 | 1.6 → 1.6 | 56 → 48 |
| Admin | Lần đầu | 918 → 887 | 728 → 696 | 0.000 → 0.000 | 30 → 30 | 330.0 → 330.6 | — → — |
| Admin | Tải lại | 931 → 892 | 480 → 468 | 0.000 → 0.000 | 4 → 4 | 1.8 → 1.8 | — → — |


| Luồng tương tác | Sau lần tải đầu (ms) | Sau lần tải lại (ms) |
| --- | ---: | ---: |
| Bấm từ Tổng quan tới khi thấy nội dung bài | 136 → 114 | 70 → 63 |
| Bấm Bắt đầu luyện tới khi có thể chọn đáp án | 22 → 18 | 10 → 10 |
| Bấm Nghe tới khi nhận phản hồi tệp âm thanh đầu tiên | 104 → 96 | 60 → 52 |

Một phép đo riêng trên trình duyệt không hãm mạng dùng hồ sơ học local đã hoàn thành bài đầu, thoát về ngày học rồi bấm mở bài kế tiếp cùng chặng. Trung vị của 5 lượt là 39 → 26,5 ms. Không dùng số này để ngoại suy sang điện thoại thật. Landing không có thay đổi tài nguyên, nên độ lệch thời gian ở đó cho thấy mức dao động giữa các lượt chạy.

Mốc khởi động lại Node đến khi API sẵn sàng ghi được khoảng 3,7 giây trước và 3,5 giây sau trong hai lần khởi động local. Chưa có đủ lượt để kết luận về máy chủ khởi động nhanh hơn. Thử nghiệm không mô phỏng lúc Render đánh thức máy hoặc tạo lại kết nối Neon.

## API, dữ liệu và cache

- Gọi trực tiếp localhost 5 lần, trung vị thời gian đến byte đầu là 2,3 ms cho tài khoản hiện tại, 3,5 ms cho tiến độ gọn và 3,8 ms cho tổng quan admin. Trong mô phỏng có độ trễ, phần lớn phản hồi API ghi quanh 35–37 ms. Không thấy API là phần chậm nhất trong bộ dữ liệu thử.
- Kế hoạch truy vấn thử trên DB biệt lập cho đếm tài khoản, đếm học viên có tiến độ và trang danh sách admin cho khoảng 0,01–0,04 ms thực thi. Bộ dữ liệu chỉ có tài khoản thử. Đếm toàn bảng và tìm kiếm chứa chuỗi ở admin vẫn cần quan sát khi người dùng tăng. Giữ pool 10 kết nối và phân trang như hiện tại. Chat chỉ tải lại định kỳ khi tab hiển thị và đã đi vào hộp thư.
- Cùng origin local trả đúng Brotli, Gzip, ETag và 304 cho nội dung công khai. Tệp M4A trả 206 cho yêu cầu byte range. Danh mục nhị phân có cache immutable theo phiên bản. API tài khoản trả no-store. Chạy thử thay bản build trên cùng origin, tải lại tab cũ và tiếp tục đúng câu 2.
- Chưa có chứng cứ để thêm IndexedDB, CDN hoặc đổi truy vấn production. Cơ chế cache hiện dùng cho tài nguyên công khai. Khóa và trạng thái tiến độ không đổi.

## Kiểm thử

Bản build hoàn tất. Bộ kiểm thử toàn repo ghi 4.847 ca đạt, 13 ca PostgreSQL được bỏ qua do bộ test chưa trỏ tới DB tích hợp. Benchmark dùng một DB thử riêng qua API thật. Bộ hồi quy tập trung ghi 48 ca đạt, gồm Web API, lỗi tải trang, phát âm, tài khoản, đổi phiên và kho câu giao tiếp. Ca mới kiểm tra danh mục không tải khi chỉ import module, tra đúng khóa, gộp yêu cầu đồng thời và có thể thử lại sau lỗi.

Có thể hoàn tác riêng phần tạo danh mục, cách tải danh mục và ca test liên quan. Việc đó không cần đổi DB, tệp âm thanh hoặc lịch sử học.
