# Lộ trình tiếng Hàn cấp 2 — tổng hợp và triển khai

Cập nhật2026-12-11. Cấp2 trong app là **cấp2 của TOPIK I**, không phải kỳ thi TOPIK II. Lộ trình nối tiếp Hangul và cấp1; không tạo lại ID/từ vựng đã có. Đây là thiết kế của dự án dựa trên các nguồn dưới đây, không phải giáo trình được các tổ chức ấy chứng nhận.

Theo [quyết định rà lộ trình 2026-12-11](review-ko-path-20261211.md), dùng khung nhiệm vụ Sejong làm trục đối chiếu; giữ thứ tự riêng và các ID đã có. Tài liệu Sơ cấp 1 người dùng gửi chỉ kiểm phần nền; các bậc cao hơn phải dùng nguồn đúng bậc.

## Nguồn và cách tổng hợp

| Nguồn chính | Đã đối chiếu | Quyết định áp dụng |
| --- | --- | --- |
| [Sejong Korean2A, mục lục công khai](https://nuri.iksi.or.kr/front/cms/contents/layout2/learningsejong/detail.do?csCmsMastrSeq=15229&menuSn=649) và [2B](https://nuri.iksi.or.kr/front/cms/contents/layout2/learningsejong/detail.do?csCmsMastrSeq=15230&menuSn=649) | Mục lục/chức năng của tài liệu, chưa đọc toàn bộ sách; một số trang mở trực tiếp yêu cầu đăng nhập. Chủ đề mở rộng sinh hoạt, sở thích, thói quen, sức khỏe, lựa chọn, chuyến đi và trải nghiệm | Tổ chức theo nhiệm vụ giao tiếp; một mẫu quay lại ở nhiều chủ đề. Không chép tên bài, ví dụ, bài tập, tranh hoặc audio |
| [Sejong, bảng tương ứng các khóa](https://nuri.iksi.or.kr/front/page/participation/onlineLevelTest/main.do?language=ko) | Bảng được lập chỉ mục công khai;2A/2B thuộc sơ cấp2 của hệ Sejong, không tự bằng điểm TOPIK | Không suy một cuốn sách hoặc số unit tương đương một chứng chỉ |
| [SNU LEI, Level Description](https://lei.snu.ac.kr/mobile/en/klec/regular/curriculum.jsp) | Đọc mô tả Level2: phát âm tự nhiên hơn, câu nối/mở rộng, chủ đề quen thuộc và văn phong theo tình huống | Tăng từ câu đơn sang đoạn, bài giữ người–thời gian–quan hệ; không quy đổi số phút app sang200 giờ của SNU |
| [NIKL, chuẩn chương trình2017 và danh mục tham khảo](https://www.korean.go.kr/front/reportData/reportDataView.do?mn_id=207&report_seq=932) | Trang báo cáo, khung và đối chiếu phân cấp trong tài liệu đã tham khảo ở cấp1; chưa kiểm toàn bộ danh mục từ/grammatical entries | Kiểm năng lực, chủ đề và kiểu văn bản riêng với số lượng bài. Phân cấp tham khảo không là danh sách ngữ pháp bắt buộc cho kỳ thi2026 |
| [NIIED, nội dung K-HED2021](https://www.niied.go.kr/convert/preview/1764501742770/index.html) | Mô tả lịch sử về sinh hoạt, cơ sở công cộng, đoạn về chủ đề quen và phân biệt hoàn cảnh giao tiếp | Dành các chặng riêng cho nhờ giúp, ngân hàng/bưu điện và văn phong. Khoảng từ mô tả trong nguồn không dùng làm quota để thêm từ cho đủ |

Nhận định của dự án: điểm giao nhau là làm được việc trong tình huống, hiểu đoạn ngắn và giữ sắc thái/ngữ cảnh. Thứ tự dưới đây là phần tổng hợp riêng; không gán nó cho bất kỳ một nguồn nào. Chỉ đối chiếu khung công khai và các điểm ngữ pháp đang dùng; chưa duyệt toàn bộ các giáo trình.

## Thứ tự dự kiến

Mốc biên soạn nội bộ:16 chặng, mỗi chặng8 bài/4 buổi, tổng128 bài/64 buổi. Có thể điều chỉnh theo khoảng trống thật; chưa coi mốc này là bằng chứng đủ trình độ. Từ vựng bổ sung theo nhiệm vụ, loại trùng với814 mục trước cấp2; không ấn định số từ mỗi bài bằng mọi giá.

| Chặng | Kết quả cần đạt | Mẫu trọng tâm dự kiến | Tình trạng |
| --- | --- | --- | --- |
| 1 | Nói việc đang làm; đọc lịch việc và giữ đúng trước/sau | V-고 있다; V-기 전에; V-(으)ㄴ 후에 | Đã có8 bài, ngày1–4,13 từ |
| 2 | Chọn dịch vụ khi đi xa; kể việc đã thử và giữ điều kiện kế hoạch | V-아/어 보다; V/A-(으)면 | Đã có8 bài, ngày5–8,13 từ |
| 3 | Kể trải nghiệm, chốt hẹn và thay đổi lịch | -(으)ㄴ 적이 있다/없다; -기로 하다 | Đã có8 bài, ngày9–12,12 từ |
| 4 | Xin phép, hiểu quy tắc sử dụng nơi công cộng | -아/어도 되다; -(으)면 안 되다 | Đã có8 bài, ngày13–16,12 từ |
| 5 | Nói việc cần làm và lời khuyên sức khỏe | -아/어야 하다; -지 말다 | Đã có8 bài, ngày17–20,12 từ |
| 6 | Nhận diện người/vật bằng mô tả và so sánh | A-(으)ㄴ N, V-는 N; N보다, 더/제일 | Đã có8 bài, ngày21–24,12 từ |
| 7 | Chọn/mua/đổi hàng trong ngữ cảnh cho trước | N중에서; ôn lựa chọn, lý do và điều kiện | Đã có8 bài, ngày25–28,12 từ |
| 8 | Mời, từ chối, đề nghị phương án khác | -(으)ㄹ게요; lời nhờ và lời đáp theo quan hệ | Đã có8 bài, ngày29–32,12 từ |
| 9 | Đọc thông tin chỗ ở, yêu cầu sửa đồ và giải thích sự cố | -는데/-(으)ㄴ데 trong phạm vi làm nền | Đã có8 bài, ngày33–36,12 từ |
| 10 | Dùng bưu điện và ngân hàng qua hội thoại/bảng thông tin | Ôn yêu cầu, quy tắc, thứ tự, nhãn biểu mẫu | Đã có8 bài, ngày37–40,12 từ |
| 11 | Lập lịch đi lại, xử lý trễ/đổi tuyến và thời lượng | -(으)ㄹ 때; -는 동안; ôn điều kiện | Đã có8 bài, ngày41–44,12 từ |
| 12 | Kể việc học và công việc theo trình tự | -고 나서; -거나; N마다 | Đã có8 bài, ngày45–48,12 từ |
| 13 | Diễn đạt thay đổi/thói quen và lý do | -아/어지다; ôn nối câu có căn cứ | Đã có8 bài, ngày49–52,12 từ |
| 14 | Phân biệt thông tin chắc, nhận xét và suy đoán có dấu hiệu | -(으)ㄴ/는 것 같다 trong phạm vi sơ cấp | Chưa soạn |
| 15 | Đọc đoạn tổng hợp mới, tìm ý chính, chi tiết sai, thứ tự và suy luận ngắn | Ôn cấu trúc đã học, không đưa ngữ pháp mới để gây khó | Chưa soạn |
| 16 | Đề luyện cuối chặng với nội dung độc lập và phản hồi theo kỹ năng | Theo định dạng thi đã xác minh khi biên soạn; không dự đoán điểm chứng chỉ | Chưa soạn |

Mỗi mẫu dự kiến phải được đọc tài liệu chi tiết và kiểm cách dùng trước khi đưa vào bài. Các hàng chưa soạn không phải cam kết rằng mọi mẫu đều chỉ thuộc TOPIK cấp2. Kỹ năng viết/gõ là phần bổ trợ giao tiếp/chính tả; không gọi đó là phần thi viết của TOPIK I.

## Chuẩn bài và cách kiểm

- Hai bài đầu mỗi chặng giới thiệu từ; những bài sau phát triển mẫu và vận dụng. Mỗi bài có lời giảng Việt, ví dụ nghe riêng, hội thoại, lỗi dễ nhầm, chọn đáp án và gõ viết. Gợi đọc Việt dùng chính tả/cách đọc đã khai, không chuyển RR theo chuỗi ký tự.
- Câu hỏi kiểm người, đối tượng, hướng đi, thời gian, lý do hoặc điều kiện; dùng bài mới trong kiểm tra. Không dùng việc nhận diện một từ làm bằng chứng đã hiểu cả đoạn.
- Mỗi từ mới xuất hiện ít nhất hai câu luyện tại bài sở hữu và được dùng lại ở cả hai ngày cuối chặng, sau ngày giới thiệu. Lịch hiện không cắt yêu cầu tái dùng ở cuối khóa.
- Daily Test10 câu theo4/3/3; checkpoint20 theo4/4/12. Chấm đạt85% theo chính sách khóa, không đổi thành điểm TOPIK. Nên ôn lỗi trước khi học tiếp; không buộc đợi sang ngày lịch mới.
- Trật tự dạy được kiểm theo từ/dạng chia. Dạng bổ sung cho từ cũ chỉ có từ chặng dạy mẫu mới; không sửa ngược quyền sở hữu hay gắn từ mới vào bài cũ.
- Quy tắc, ví dụ và lời giải phải cùng ý; phương án sai cân bằng, không có hai đáp án đúng theo yêu cầu. Bài nghe gõ giữ lời phát; tự viết có biến thể được khai rõ. Khoảng cách chỉ chấm nghiêm khi đề yêu cầu.
- Có trường hợp phủ định, điều kiện chưa xác nhận, dữ kiện không đủ và đối chiếu nhiều nhân vật. Không tự suy phí dịch vụ/thời tiết/chính sách từ bảng không nói đến chúng.

## Đối chiếu chi tiết cho các chặng đã có

- [NIKL về 고 있다](https://www.korean.go.kr/front/onlineQna/onlineQnaView.do?mn_id=57&pageIndex=1&qna_seq=334084): dạng này còn có cách dùng duy trì kết quả, nên bài đầu giới hạn minh họa hành động đang tiếp diễn, không khẳng định chỉ có một nghĩa.
- [NIKL 문법·표현, điều kiện](https://klp.korean.go.kr/kcenter/search/dgrammar/view.do?id=758&mode=view): dùng điều kiện/giả định theo ngữ cảnh. Bài phân biệt với nguyên nhân đã xảy ra và thông tin đã xác nhận.
- [KRdict 보다, trợ động từ](https://krdict.korean.go.kr/kor/dicSearch/SearchView?ParaWordNo=62171) và [NIKL329455 về khoảng cách](https://www.korean.go.kr/front/onlineQna/onlineQnaView.do?mn_id=&pageIndex=1&qna_seq=329455): mẫu thử làm; đáp án mẫu viết tách. Không tuyên bố mọi dạng viết liền là sai.
- NIKL nghiên cứu ngữ pháp2014, phần [trước/sau](https://www.korean.go.kr/common/download.do?c_file_name=5a2db2bc-a7ad-49f4-84a4-34b20ad33ffc_0.pdf&file_path=reportData&o_file_name=한국어교육+문법표현+내용개발+연구_3단계.pdf): đối chiếu thứ tự hai hành động; không lấy vị trí động từ trên trang làm thứ tự thời gian.
- Phát âm/từ: [닦다 và căng hóa, NIKL324756](https://korean.go.kr/front/onlineQna/onlineQnaView.do?mn_id=&pageIndex=1&qna_seq=324756&searchCondition=&searchKeyword=), [입장료, KRdict73459](https://krdict.korean.go.kr/eng/dicSearch/SearchView?ParaWordNo=73459), [나중 là danh từ, KRdict62275](https://krdict.korean.go.kr/kor/dicSearch/SearchView?ParaWordNo=62275). Chỉ đối chiếu nghĩa/quy tắc; không nhập nguyên ví dụ hoặc audio nguồn.

### Chặng3: trải nghiệm và quyết định đã chốt

Tám bài ở ngày9–12 dạy mốc lần trước/lần tới, trực tiếp, chưa/đã và lần cuối; phân biệt quyết định, thay đổi, hoãn và hủy. Mẫu trải nghiệm luyện cả có/không có, không suy số lần hoặc khả năng. Mẫu quyết định giữ khác thời gian hành động: đã chốt gặp ngày mai không có nghĩa đã gặp xong. Có tin đổi lịch với mốc cũ/mới, hồ sơ nhiều người, nghe lời đáp và gõ kiểm khoảng cách `간 적이 있어요`.

- Tra [KRdict73971, mẫu trải nghiệm](https://krdict.korean.go.kr/jpn/dicSearch/SearchView?ParaWordNo=73971) và [KRdict78337, -기로 하다](https://krdict.korean.go.kr/eng/dicSearch/SearchView?ParaWordNo=78337), cùng nội dung được lập chỉ mục của tài liệu NIKL. Một số trang KRdict không tải được nội dung mục khi mở trực tiếp; không tuyên bố đã đọc toàn bộ entry hoặc sách.
- NIKL [tài liệu dạy nói, phần quyết định](https://www.korean.go.kr/common/download.do?book_seq=295&c_file_name=fbe8dc8b-5b54-46d0-96cb-229db3f23b4f_0.pdf&downGubun=bookDataView&file_path=bookData&o_file_name=한국어진흥-02-18.pdf#page=73), [mẫu trải nghiệm](https://www.korean.go.kr/common/download.do?book_seq=283&c_file_name=38e55711-8548-4641-9548-71432a5dd11d_0.pdf&downGubun=bookDataView&file_path=bookData&o_file_name=한국어진흥-02-6.pdf#page=200): đối chiếu phần ngữ pháp qua kết quả tìm kiếm chính thống, chưa đọc toàn bộ PDF. Ví dụ/câu hỏi của app tự soạn, không nhập bài tập hoặc audio nguồn.
- [NIKL308660](https://m.korean.go.kr/front/onlineQna/onlineQnaView.do?mn_id=216&pageIndex=1&qna_seq=308660) không xác nhận một quy tắc chỉ cho phép -아/어 보다 với trải nghiệm tích cực. Vì vậy bài không dạy giới hạn đơn giản hóa ấy; phân biệt theo chức năng/ngữ cảnh đang luyện.
- [NIKL336515](https://www.korean.go.kr/front/onlineQna/onlineQnaView.do?mn_id=27&pageIndex=1&qna_seq=336515&searchCondition=&searchKeyword=) đọc trực tiếp xác nhận 다음번 [다음뻔]; [NIKL308623](https://m.korean.go.kr/front/onlineQna/onlineQnaView.do?mn_id=216&pageIndex=1&qna_seq=308623&searchCondition=&searchKeyword=) xác nhận viết liền 다음번. KRdict [직접71493](https://krdict.korean.go.kr/kor/dicSearch/SearchView?ParaWordNo=71493) và [결정하다54908](https://krdict.korean.go.kr/kor/dicSearch/SearchView?ParaWordNo=54908) đối chiếu cách đọc trực tiếp và quyết định.

Mười hai từ chỉ được giới thiệu ngày9, được dùng lại trong câu hỏi ở cả ngày11 và12. Không thêm riêng 처음 vì cụm chào có từ này đã xuất hiện trước đó; tránh gắn ngược một ID từ mới vào bài cũ. Ngữ pháp 적/기로 là cấu trúc, không tạo ID từ vựng để tăng tổng. Có80 câu luyện/50 câu kiểm tra; checkpoint4/4/12 giữ kiến thức chặng và ôn cũ.

## Chặng4: xin phép và quy tắc nơi công cộng

Bài tự soạn phân biệt được phép với có khả năng, không được làm với không thể làm. Quy tắc gắn với địa điểm/thời gian ghi trong thông báo; không suy điều chưa nêu thành điều bị cấm hoặc thành luật chung. Luyện lời đáp đầy đủ cho câu xin phép khẳng định, không chỉ chọn “vâng/không”. Câu hỏi phủ định với -(으)면 안 돼요? có thể dùng để xin phép nên không bị gán máy móc là lời cấm.

- [NIKL, tài liệu dạy nói, bài xin phép](https://www.korean.go.kr/common/download.do?book_seq=284&c_file_name=422cb2da-bab2-4e51-b9c1-85ebf185e61b_0.pdf&downGubun=bookDataView&file_path=bookData&o_file_name=한국어진흥-02-7.pdf#page=82): đối chiếu trích đoạn được lập chỉ mục trang80/82 về cho phép/cấm và lời hỏi–đáp đầy đủ; chưa đọc toàn PDF.
- [Sejong3, hướng dẫn giáo viên của NIKL](https://www.korean.go.kr/common/download.do?c_file_name=540d8b11-67de-42af-a3eb-c1b579fd0620_0.pdf&file_path=reportData&o_file_name=세종한국어+3+교원용+지침서.pdf): đối chiếu trích đoạn được lập chỉ mục trang162/166 về cấm và xin phép, gồm 가도/먹어도/만들어도/들어도/써도/해도; chưa đọc toàn PDF. Giữ ㄹ trong 만들면, đổi ㄷ trong 들어도/들으면, rút gọn 쓰다→써도.
- [NIKL, nghiên cứu ngữ pháp giai đoạn3](https://www.korean.go.kr/common/download.do?c_file_name=5a2db2bc-a7ad-49f4-84a4-34b20ad33ffc_0.pdf&file_path=reportData&o_file_name=한국어교육+문법표현+내용개발+연구_3단계.pdf): trích đoạn được lập chỉ mục trang592 ghi cả phát biểu cấm và câu hỏi xin phép của -(으)면 안 되다; chưa đọc toàn PDF.
- [NIKL327114](https://www.korean.go.kr/front/onlineQna/onlineQnaView.do?mn_id=&pageIndex=1&qna_seq=327114) được mở đọc trực tiếp để đối chiếu phủ định 안 되다 viết cách. 돼요 là dạng rút gọn của 되어요; không dạy 되어요 là sai. Bài chấm nghiêm khoảng cách yêu cầu rõ dạng rút gọn.
- Phát âm đối chiếu qua mục từ KRdict được lập chỉ mục: [출입72142](https://krdict.korean.go.kr/kor/dicSearch/SearchView?ParaWordNo=72142), [흡연87484](https://krdict.korean.go.kr/kor/dicSearch/SearchView?ParaWordNo=87484), [촬영72131](https://krdict.korean.go.kr/kor/dicSearch/SearchView?ParaWordNo=72131), [벗다58494](https://krdict.korean.go.kr/kor/dicSearch/SearchView?ParaWordNo=58494), [넣다64509](https://krdict.korean.go.kr/kor/dicSearch/SearchView?ParaWordNo=64509). Gợi đọc gần âm bỏ dấu trường độ; ưu tiên audio tiếng Hàn. Không chép ví dụ/bài tập/audio nguồn.

Mười hai từ mới được giới thiệu ngày13, luyện lại ở cả ngày15 và16. Chặng có80 câu luyện/50 câu kiểm tra, gồm nghe lời đáp, đọc thông báo có phạm vi cho phép/cấm, gõ viết và kiểm khoảng cách.

## Chặng5: việc cần làm và lời nhắc đừng làm

Bài tự soạn về danh sách công việc, thời hạn và sinh hoạt cân bằng. V-아/어야 해요 nói việc cần/phải làm theo ngữ cảnh; không xác nhận đã hoàn tất hoặc được phép làm. V-지 마세요 là lời nhắc lịch sự đừng làm, khác phủ định sự việc với -지 않아요. Câu ví dụ về nghỉ ngơi/sinh hoạt phục vụ học ngôn ngữ, không đặt chẩn đoán, liều thuốc hay số giờ bắt buộc cho từng người.

- [Sejong2, hướng dẫn giáo viên của NIKL](https://www.korean.go.kr/common/download.do?c_file_name=b29c6837-dee9-4f2a-918e-3f8edbb3c46a_0.pdf&file_path=reportData&o_file_name=세종한국어+2+교원용+지침서.pdf#page=262): đối chiếu trích đoạn được lập chỉ mục trang262 về việc phải làm; chưa đọc toàn PDF.
- [말다, KRdict72580](https://krdict.korean.go.kr/eng/dicSearch/SearchView?ParaWordNo=72580) và [NIKL326485](https://www.korean.go.kr/front/onlineQna/onlineQnaView.do?mn_id=27&pageIndex=1&qna_seq=326485): mục 말다 mở đọc trực tiếp, NIKL326485 đối chiếu trích đoạn được lập chỉ mục; phân biệt lời cấm/nhắc đừng làm với phủ định thông thường. Không dùng “không cần làm” làm bản dịch cho 안 ... 아/어야 하다.
- [NIKL313136](https://m.korean.go.kr/front/onlineQna/onlineQnaView.do?mn_id=216&pageIndex=1&qna_seq=313136): trích đoạn về 말다 bỏ ㄹ trước ㅅ/ㅂ, dẫn tới 마세요/마십시오. 말아요 là biến thể có thể đúng, không gán là sai tuyệt đối; đề tự viết nêu rõ dạng 마세요 đang luyện.
- [NIKL326374](https://www.korean.go.kr/front/onlineQna/onlineQnaView.do?mn_id=&pageIndex=1&qna_seq=326374) mở đọc trực tiếp câu trả lời về tách 해야 하다; [NIKL326972](https://korean.go.kr/front/onlineQna/onlineQnaView.do?mn_id=98&pageIndex=1&qna_seq=326972): trích đoạn về viết cách -아/어야 하다. Bài kiểm khoảng cách yêu cầu rõ phải tách 해야 해요 và 지 마세요. Dạng nghe gõ giữ lời phát.
- Từ/cách đọc đối chiếu KRdict: [목록16151](https://krdict.korean.go.kr/kor/dicSearch/SearchView?ParaWordNo=16151) [몽녹], [기한38488](https://krdict.korean.go.kr/kor/dicSearch/SearchView?ParaWordNo=38488), [과제18308](https://krdict.korean.go.kr/kor/dicSearch/SearchView?ParaWordNo=18308), [피로73271](https://krdict.korean.go.kr/kor/dicSearch/SearchView?ParaWordNo=73271), [완료68688](https://krdict.korean.go.kr/kor/dicSearch/SearchView?ParaWordNo=68688) [왈료], [마감하다51506](https://krdict.korean.go.kr/kor/dicSearch/SearchView?ParaWordNo=51506). Chỉ đọc trích đoạn lập chỉ mục, không nhận đã đọc toàn mục từ. Phân loại 충분히 là mixed theo cấu tạo gốc Hán 充分 + hậu tố 히 là nhận định biên soạn.

Mười hai từ chặng5 được giới thiệu ngày17, dùng lại trong câu luyện ở cả19/20. Có80 câu luyện/50 câu kiểm tra; các dạng chia mới giữ mốc dạy của chặng, không sửa ngược quyền sở hữu từ cũ.

## Chặng6: mô tả người/vật và so sánh

Chặng tách ba bài ngữ pháp: A-(으)ㄴ N, V-는 N và N보다/더/제일. Mô tả tính chất hiện tại khác động từ bổ nghĩa cho danh từ theo hành động; không biến mọi -는 thành đang diễn ra hoặc mọi -(으)ㄴ thành quá khứ. 있다/없다 có 있는/없는. So sánh giữ đúng đối tượng và chuẩn so sánh, “nhất” gắn với nhóm đang xét, không tự suy một thứ tốt nhất về mọi mặt.

- [Sejong2, hướng dẫn giáo viên NIKL](https://www.korean.go.kr/common/download.do?c_file_name=b29c6837-dee9-4f2a-918e-3f8edbb3c46a_0.pdf&file_path=reportData&o_file_name=세종한국어+2+교원용+지침서.pdf#page=155): trích đoạn được lập chỉ mục trang155 về A-(으)ㄴ N, trạng thái hiện tại, dạng 긴/귀여운 và nhóm 있다/없다. Chỉ dùng các từ đã học trong bài app; không nhập từ của nguồn để tăng tổng.
- [NIKL309790](https://m.korean.go.kr/front/onlineQna/onlineQnaView.do?mn_id=216&pageIndex=1&qna_seq=309790&searchCondition=&searchKeyword=) và [tài liệu dạy đọc, trang89](https://www.korean.go.kr/common/download.do?book_seq=294&c_file_name=48c417c6-047f-48f4-88a7-959f28e5e0ad_0.pdf&downGubun=bookDataView&file_path=bookData&o_file_name=한국어진흥-02-17.pdf#page=89): trích đoạn về 만드는/만든, 사는/산, 여는/연; giữ ㄷ trong 듣는 và bỏ ㄹ trong 만드는, không trộn hiện tại với quá khứ.
- [NIKL, nghiên cứu cấu trúc2025, trang299](https://www.korean.go.kr/common/download.do?c_file_name=35c6ff74-7598-438d-ab4c-a7d91a5908d9.pdf&file_path=reportData&o_file_name=2025년+한국어+구조+분석+및+무형+대용어+복원+말뭉치+구축+연구+결과보고서.pdf#page=299) có phân tích chuẩn so sánh trong 어제보다; [tài liệu dạy học NIKL, trang91](https://www.korean.go.kr/common/download.do?book_seq=283&c_file_name=38e55711-8548-4641-9548-71432a5dd11d_0.pdf&downGubun=bookDataView&file_path=bookData&o_file_name=한국어진흥-02-6.pdf#page=91) đối chiếu 제일 trong nhóm. Đọc trích đoạn được lập chỉ mục, chưa đọc toàn PDF. Không dạy quy tắc cứng rằng 제일 tuyệt đối không dùng với hai đối tượng.
- Tác giả mở đọc trực tiếp [제일, KRdict92032](https://krdict.korean.go.kr/eng/dicSearch/SearchView?ParaWordNo=92032) và [NIKL308439](https://m.korean.go.kr/front/onlineQna/onlineQnaView.do?mn_id=216&pageIndex=1&qna_seq=308439) về trường hợp đồng hạng: “nhất” không nhất thiết chỉ có duy nhất một người/vật. Không nhận đã đọc toàn bộ PDF từ các trích đoạn trên.
- Phát âm 길이[기리], 높이[노피], 손잡이[손자비] theo nối âm/cách đọc; 편리하다[펼리하다] theo đồng hóa. KRdict [색깔57307](https://krdict.korean.go.kr/kor/dicSearch/SearchView?ParaWordNo=57307) ghi 色 + 깔, phân loại mixed; [편리82024](https://krdict.korean.go.kr/kor/dicSearch/SearchView?ParaWordNo=82024) đối chiếu gốc Hán và cách đọc, 편리하다 là mixed. Những nhãn dựa trên cấu tạo là nhận định biên soạn.

Mười hai từ chặng6 chỉ giới thiệu ngày21, dùng thật trong câu luyện ở cả23/24. Có80 câu luyện/50 câu kiểm tra. Dạy ba mẫu lần lượt thay vì ghép cả ba vào một bài. Khi gắn từ cho ôn tập, N보다 giữ ID danh từ làm chuẩn; danh từ mới 길이 không được gắn ngược vào câu cũ có 길 + 이.

## Chặng7: chọn, mua và đổi hàng

Bài tự soạn kết hợp nhóm lựa chọn, ngân sách, trọng lượng và chi tiết sử dụng. N 중에서 nêu nhóm có các lựa chọn; N보다 nêu chuẩn so sánh. Rẻ nhất không tự nhẹ nhất hoặc phù hợp nhất với mọi nhu cầu. Phần đổi/trả dùng quy tắc của cửa hàng hư cấu được ghi trong bài, không suy chính sách của mọi cửa hàng.

- [중, KRdict79404](https://krdict.korean.go.kr/eng/dicSearch/SearchView?ParaWordNo=79404): trích đoạn chính thống về chọn trong nhiều thứ; 중 là danh từ phụ thuộc, viết cách danh từ/nhóm đứng trước, trong khi 보다 viết liền chuẩn so sánh.
- [NIKL, tài liệu dạy học trang79](https://www.korean.go.kr/common/download.do?book_seq=283&c_file_name=38e55711-8548-4641-9548-71432a5dd11d_0.pdf&downGubun=bookDataView&file_path=bookData&o_file_name=한국어진흥-02-6.pdf#page=79): trích đoạn phân biệt đổi một món khác và hoàn lại tiền. [Hướng dẫn giáo viên Sejong5, trang138](https://www.korean.go.kr/common/download.do?c_file_name=a25e5027-b908-474f-8b4a-bba35c98d1ff_0.pdf&file_path=reportData&o_file_name=세종한국어+5+교원용지침서.pdf#page=138) được tham khảo về tình huống hóa đơn/thời hạn, không coi cấp5 Sejong tương đương cấp2 TOPIK và không đưa ngữ pháp trung cấp của nguồn vào app.
- [NIKL334735](https://www.korean.go.kr/front/onlineQna/onlineQnaView.do?mn_id=27&pageIndex=1&qna_seq=334735): trích đoạn về vai nhận/hoàn tiền. Trong bài, nhân viên 환불하다 là người hoàn tiền; khách 환불을 받다 là người nhận. [반품, KRdict57621](https://krdict.korean.go.kr/eng/dicSearch/SearchView?ParaWordNo=57621) phân biệt trả hàng đã mua với việc tiền đã được hoàn; phản hồi rằng đủ điều kiện hoặc xin đổi không xác nhận đã đổi xong.
- Các nguồn trên được đối chiếu qua trích đoạn lập chỉ mục, chưa đọc toàn PDF. Ví dụ/quy tắc/bài tập của app tự soạn. Các điều kiện phải đồng thời thỏa được viết rõ trong thông báo, không tự suy OR từ một điều kiện đơn lẻ.

Mười hai từ chặng7 giới thiệu ngày25, dùng thật ở cả27/28. Có80 câu luyện/50 câu kiểm tra. Bảng ba túi có đánh đổi giữa giá, trọng lượng và chi tiết; bài đọc kiểm đủ năm điều kiện đổi (hạn, hóa đơn, hộp, chưa dùng, tồn kho), gồm tình huống quá hạn dù đủ các yêu cầu khác.

## Chặng8: mời, từ chối và đề nghị phương án khác

Bài tự soạn về tham dự, lý do riêng, từ chối, đề xuất và chấp nhận. V-(으)ㄹ게요 được luyện trong ngữ cảnh người nói nhận sẽ thực hiện một việc với người nghe; không đổi thành dự báo người thứ ba hoặc mệnh lệnh. Lời từ chối một phương án không chứng minh không thích người mời hoặc từ chối mọi dịp. Đề xuất phương án khác chưa phải hai bên đã chốt nếu thiếu lời chấp nhận.

- [KRdict80987, -ㄹ게](https://krdict.korean.go.kr/kor/dicSearch/SearchView?ParaWordNo=80987): trích đoạn chính thống về ý muốn/nhận sẽ làm hướng đến người nghe. [NIKL318679](https://www.korean.go.kr/front/onlineQna/onlineQnaView.do?mn_id=&pageIndex=1&qna_seq=318679) đối chiếu chức năng và cách dùng mở rộng; không dạy giới hạn tuyệt đối cho mọi ngữ cảnh hiện đại. App luyện cách dùng thông thường của người nói trong hội thoại.
- [NIKL304406](https://www.korean.go.kr/front/onlineQna/onlineQnaView.do?mn_id=216&pageIndex=1&qna_seq=304406): viết 게요 dù nghe [께요]. [NIKL313256](https://www.korean.go.kr/front/onlineQna/onlineQnaView.do?mn_id=216&pageIndex=1&qna_seq=313256): thân kết thúc ㄹ dùng 열게요, không thêm 을. [Hướng dẫn Sejong2, trang253](https://www.korean.go.kr/common/download.do?c_file_name=b29c6837-dee9-4f2a-918e-3f8edbb3c46a_0.pdf&file_path=reportData&o_file_name=세종한국어+2+교원용+지침서.pdf#page=253) có 들을게요 và phủ định -지 않을게요; không nói mọi lời hứa phủ định đều sai. 들게요 có thể thuộc động từ 들다 khác, không dùng thay lời sẽ nghe từ 듣다.
- Từ vựng: [참석하다62321](https://krdict.korean.go.kr/kor/dicSearch/SearchView?ParaWordNo=62321) [참서카다], [수락하다64943](https://krdict.korean.go.kr/kor/dicSearch/SearchView?ParaWordNo=64943) [수라카다], [대신66262](https://krdict.korean.go.kr/kor/dicSearch/SearchView?ParaWordNo=66262) là danh từ gốc Hán. 사정 trong bài là hoàn cảnh/lý do riêng; 시간 여유 nói thời gian còn có thể dành ra, không tự nói lúc nào cũng rảnh. 거절을 받다 khác người nói tự 거절하다.
- Các nguồn trên đối chiếu qua trích đoạn được lập chỉ mục; chưa đọc toàn PDF. Ví dụ/câu hỏi tự soạn. Tách hai câu lý do và cam kết là lựa chọn trình bày, không dạy lệnh cấm tuyệt đối kết hợp -아서/어서 với -(으)ㄹ게요.

Mười hai từ chặng8 giới thiệu ngày29, được dùng thật ở cả31/32. Có80 câu luyện/50 câu kiểm tra. Luyện tách đề nghị và lời chấp nhận; khi so lịch cũ/mới, câu hỏi kèm đủ lời mời gốc và chuỗi phản hồi. Đề gõ cam kết nói rõ dùng mẫu mới, không chấm một dạng tương lai hợp ngữ pháp khác thành sai ngoài phạm vi yêu cầu ấy.

## Chặng9: chỗ ở, sự cố và nêu bối cảnh

Bài tự soạn dạy V-는데/A-(으)ㄴ데 trong phạm vi nêu tình huống trước lời hỏi, lời nhờ hoặc thông tin tiếp theo. Không đổi mọi -는데 thành “nhưng” hoặc khẳng định nguyên nhân trực tiếp. Báo hiện tượng không tự chẩn đoán nguyên nhân; yêu cầu kiểm tra, lịch đến và lời nhận sẽ sửa khác việc đã sửa xong.

- [Hướng dẫn giáo viên Sejong6, trang20](https://www.korean.go.kr/common/download.do?c_file_name=cc54cc8c-e5c9-4ef3-ac4b-615ab3e9dd54_0.pdf&file_path=reportData&o_file_name=세종한국어+6+교원용+지침서.pdf#page=20) đối chiếu chức năng nêu tình huống trước câu hỏi/đề nghị. [NIKL314370](https://m.korean.go.kr/front/onlineQna/onlineQnaView.do?mn_id=216&pageIndex=1&qna_seq=314370&searchCondition=&searchKeyword=) giải thích có thể làm nền mang quan hệ lý do gián tiếp, không phải mọi trường hợp đều là nguyên nhân trực tiếp.
- [NIKL308712](https://www.korean.go.kr/front/onlineQna/onlineQnaView.do?mn_id=216&pageIndex=1&qna_seq=308712) phân biệt đuôi nối viết liền với danh từ phụ thuộc 데 viết cách. Bài chấm nghiêm khoảng cách nêu rõ chức năng nêu bối cảnh đang luyện, không gán mọi 있는 데 là sai trong ngữ cảnh khác.
- [Sogang3B, đáp án workbook chính thức trang1](https://klec.sogang.ac.kr/fro_end_kor/html/dep_01/workbook/서강한국어%203B%20영문별책_워크북%20정답_2023년%2014쇄.pdf#page=1) đối chiếu dạng 듣는데, 사는데/만드는데 và 먼데. [NIKL, hướng dẫn biểu ghi sách trang30](https://www.korean.go.kr/common/download.do?c_file_name=46a12cbb-5997-4e16-9d7b-d96f58b995c4_0.pdf&file_path=reportData&o_file_name=교과서%20표기%20감수%20지침%20시안.pdf#page=30) đối chiếu 있는데/없는데. Chỉ dùng thông tin dạng chia/chức năng, không nhập bài tập hoặc đáp án của nguồn.
- [점검하다, KRdict77958](https://krdict.korean.go.kr/kor/dicSearch/SearchView?ParaWordNo=77958), [불편하다71049](https://krdict.korean.go.kr/kor/dicSearch/SearchView?ParaWordNo=71049) đối chiếu từ loại/cách đọc; 불편하다 là tính từ, dùng 불편한데. 관리실 có gợi đọc từ [괄리실].
- Tác giả đối chiếu thêm trích đoạn [수리하다, KRdict15629](https://krdict.korean.go.kr/kor/dicSearch/SearchView?ParaWordNo=15629), [고치다18381](https://krdict.korean.go.kr/kor/dicSearch/SearchView?ParaWordNo=18381) và [tài liệu dạy học NIKL trang99](https://www.korean.go.kr/common/download.do?book_seq=283&c_file_name=38e55711-8548-4641-9548-71432a5dd11d_0.pdf&downGubun=bookDataView&file_path=bookData&o_file_name=한국어진흥-02-6.pdf#page=99) cho bối cảnh hỏng/sửa, không nhập bài tập nguồn.
- Các nguồn được đối chiếu qua trích đoạn lập chỉ mục, chưa đọc toàn PDF. Sejong6/Sogang3B dùng để kiểm chức năng và cách chia trong phạm vi bài tự soạn, không gán cấp sách bằng cấp TOPIK hoặc nhập toàn ngữ pháp trung cấp. Ví dụ không hướng dẫn tự sửa điện/nước, chỉ luyện báo tình huống và liên hệ người phụ trách.

Mười hai từ chặng9 giới thiệu ngày33, dùng thật ở cả35/36;80 câu luyện/50 câu kiểm tra. Hồ sơ gắn Minsu tầng hai với nước nóng, Jieun tầng ba với tiếng ồn và Sujin tầng một với đèn đã được báo sửa. Tin mới đổi giờ kiểm từ14h sang16h, giữ phòng và chưa có giờ sửa.

## Chặng10: bưu điện, ngân hàng và nhãn biểu mẫu

Bài tự soạn luyện người gửi/người nhận, họ tên/chữ ký, số tiền/phí/số dư và trạng thái từng bước. Điền mẫu, nộp yêu cầu, được kiểm tra và hứa làm chưa xác nhận dịch vụ đã hoàn tất hoặc người nhận đã nhận. 입금 có thể vào tài khoản của mình hoặc người khác; không dạy 입금 và 송금 là hai phạm trù loại trừ nhau. Phí, lịch và số tiền chỉ là dữ kiện giả định của bài, không phải quy định ngân hàng/bưu điện thật.

- [HRD Korea, tài liệu EPS-TOPIK trang22](https://www.hrdkorea.or.kr/download/epstopik/EPS-TOPIK-4.pdf#page=22) đối chiếu vai/nhãn người gửi và người nhận. [NIKL, tài liệu trung cấp trang95](https://www.korean.go.kr/common/download.do?c_file_name=c4b897e3-3c46-4c8b-bf5d-b28abbe3a789_0.pdf&file_path=etcData&o_file_name=중급.pdf#page=95) và [tài liệu dạy học trang60](https://www.korean.go.kr/common/download.do?book_seq=283&c_file_name=38e55711-8548-4641-9548-71432a5dd11d_0.pdf&downGubun=bookDataView&file_path=bookData&o_file_name=한국어진흥-02-6.pdf#page=60) đối chiếu bối cảnh ngân hàng. Chỉ tham khảo chức năng và nhãn, không gán cấp sách bằng cấp TOPIK.
- KRdict [작성하다24808](https://krdict.korean.go.kr/kor/dicSearch/SearchView?ParaWordNo=24808), [입금하다73312](https://krdict.korean.go.kr/kor/dicSearch/SearchView?ParaWordNo=73312), [송금64660](https://krdict.korean.go.kr/kor/dicSearch/SearchView?ParaWordNo=64660) và [잔액77883](https://krdict.korean.go.kr/kor/dicSearch/SearchView?ParaWordNo=77883) đối chiếu nghĩa/cách đọc. Gợi đọc dùng 발신인[발씨닌], 금액[그맥], 작성하다[작썽하다], 입금[입끔], 잔액[자낵]. 수취인 giữ nghĩa chung “người nhận” cho cả thư/bưu phẩm và tiền.
- [NIKL337128](https://www.korean.go.kr/front/onlineQna/onlineQnaView.do?mn_id=216&pageIndex=1&qna_seq=337128&searchCondition=&searchKeyword=) đối chiếu vai nhận ở 입금받다; bài hiện dùng 받다 với số tiền đã học, không đưa dạng mới ấy vào kiểm tra.
- Đối chiếu trích đoạn được lập chỉ mục từ nguồn chính thống, chưa đọc toàn PDF/mục từ. Ví dụ, biểu mẫu, câu hỏi và audio TTS tự soạn; không nhập bài tập/audio nguồn, không hỏi số tài khoản/địa chỉ thật.

Mười hai từ giới thiệu ngày37, dùng thật trong câu hỏi cả39/40;80 câu luyện/50 câu kiểm tra. Hồ sơ ban đầu có yêu cầu chuyển của Minsu nhưng chưa chuyển, Sujin đã nộp20.000won với số dư30.000won. Bản ghi thứ Sáu riêng xác nhận Minsu đã chuyển10.000won và Jieun đã nhận; không suy kết quả sớm từ bản yêu cầu.

## Chặng11: đi lại, thời điểm và khoảng thời gian

Bài tự soạn dạy V/A-(으)ㄹ 때 cho thời điểm/tình huống, V-는 동안 cho khoảng một việc diễn ra và N 동안 cho khoảng thời gian. -(으)ㄹ 때 không mặc định mang nghĩa tương lai; bài yêu cầu rõ mẫu ở câu gõ để tránh coi 때/동안 luôn loại trừ nhau. Câu kế hoạch hoặc bảng dự kiến chưa xác nhận đã xuất phát, đổi tuyến hoặc đến nơi. Thông báo, tuyến và thời lượng chỉ là dữ kiện giả định để luyện đọc/nghe.

- [KRdict -ㄹ 때83929](https://krdict.korean.go.kr/m/eng/searchResultView?ParaWordNo=83929) đối chiếu chức năng chỉ thời điểm/khoảng/tình huống. [Sejong2, hướng dẫn giáo viên trang297](https://www.korean.go.kr/common/download.do?c_file_name=b29c6837-dee9-4f2a-918e-3f8edbb3c46a_0.pdf&file_path=reportData&o_file_name=세종한국어+2+교원용+지침서.pdf#page=297) có cả cách dùng tình huống và -았/었을 때; bài hiện giới hạn mẫu không đánh dấu hoàn tất, không tuyên bố -ㄹ luôn là tương lai hoặc -았/었을 luôn không dùng được.
- [KRdict 동안70749](https://krdict.korean.go.kr/kor/dicSearch/SearchView?ParaWordNo=70749) và [NIKL323540](https://www.korean.go.kr/front/onlineQna/onlineQnaView.do?mn_id=261&pageIndex=1&qna_seq=323540) đối chiếu danh từ 동안 và khoảng thời gian. Việc nằm trong một khoảng không tự xác nhận mọi hành động diễn ra không ngừng từng giây.
- Đối chiếu dạng 갈/살/만들 때 và 가는/사는/만드는 동안, ㄷ ở 들을 때 so với 듣는 동안; chia theo gốc từ chứ không nối cả dạng lịch sự. Mỗi dạng mới chỉ có từ đúng mốc được dạy.
- Từ chuyên dùng trong bảng thông báo: [운행26701](https://krdict.korean.go.kr/kor/dicSearch/SearchView?ParaWordNo=26701), [정차75612](https://krdict.korean.go.kr/kor/dicSearch/SearchView?ParaWordNo=75612), [경유30920](https://krdict.korean.go.kr/kor/dicSearch/SearchView?ParaWordNo=30920), [대기하다14277](https://krdict.korean.go.kr/kor/dicSearch/SearchView?ParaWordNo=14277), [소요되다49243](https://krdict.korean.go.kr/kor/dicSearch/SearchView?ParaWordNo=49243), [지연되다76858](https://krdict.korean.go.kr/kor/dicSearch/SearchView?ParaWordNo=76858). 소요 giới hạn nghĩa lượng cần thiết trong nhãn 소요 시간, không định nghĩa mọi 소요 là thời gian. 소요되다 và 지연되다 có biến thể cách đọc với 되/뒈.
- [우회하다69263](https://krdict.korean.go.kr/kor/dicSearch/SearchView?ParaWordNo=69263) chỉ đối chiếu họ từ 우회, chưa đọc mục danh từ riêng. 예상 được đối chiếu thêm qua [tài liệu chính phủ trang166](https://liveinkorea.kr/download.do?uuid=201703161427000120.pdf#page=166).
- Đã mở trực tiếp nội dung mục 운행; các điểm còn lại chủ yếu qua trích đoạn chính thống được lập chỉ mục, chưa đọc toàn PDF/mục từ. Không nhập ví dụ/bài tập/audio nguồn. Nội dung vận dụng và TTS do dự án tự soạn.

Mười hai từ giới thiệu ngày41, được dùng thật trong câu hỏi cả43/44;80 câu luyện/50 câu kiểm tra. Bảng có điểm đi qua trường nhưng không dừng ở trường, chờ10 phút riêng với vận hành dự kiến30 phút. Cập nhật của chuyến Minsu dự kiến đến10h50, bản ghi thực tế từ10h20 tới11h là40 phút; Jieun còn chưa lên xe, Sujin có việc trong khoảng chờ. Không suy đã đến từ lịch mới hoặc đã gọi từ lời nhận sẽ gọi.

## Trạng thái và giới hạn

Hiện cấp2 có88 bài/44 buổi/134 mục mới,880 câu luyện/550 câu kiểm tra. Cấp1 giữ170 bài/85 buổi/737 mục. Toàn khóa Hàn287 bài/143 buổi/948 mục. Đây là mười một chặng đầu của kế hoạch; còn5 chặng, chưa hoàn tất cấp2, chưa kiểm định độ khó bằng dữ liệu người học và chưa gán trạng thái approved. Audio là TTS của app. Tài liệu PDF Sơ cấp1 người dùng đưa trước đó không bị dùng như thể đó là giáo trình đầy đủ cấp2.

## Chặng12: trình tự học, công việc và tần suất

Ba bài ngữ pháp riêng luyện V-고 나서, V-거나 và N마다; các tình huống học/chuẩn bị bài, tài liệu/báo cáo, họp/kiểm tra/trình bày đều tự soạn. Đề yêu cầu mẫu đích khi nhiều cách diễn đạt tự nhiên có thể cùng đúng. Không lấy một lựa chọn hoặc kế hoạch làm bằng chứng việc đã hoàn thành.

- [NIKL326465](https://www.korean.go.kr/front/onlineQna/onlineQnaView.do?mn_id=90&pageIndex=1&qna_seq=326465), mở trực tiếp: -고 cũng có thể diễn đạt trình tự; -고 나서 nhấn việc trước hoàn tất rồi việc sau, không tự buộc hành động sau diễn ra ngay hay toàn câu luôn ở quá khứ.
- [KRdict66346, -거나](https://krdict.korean.go.kr/eng/dicSearch/SearchView?ParaWordNo=66346), mở trực tiếp: chặng này giới hạn ở nghĩa lựa chọn hành động, không dạy rằng mẫu chỉ có nghĩa này hoặc chỉ cho phép đúng một lựa chọn trong mọi ngữ cảnh. Với 듣다/쓰다/만들다 giữ 듣거나/쓰거나/만들거나.
- [KRdict70331, 마다](https://krdict.korean.go.kr/kor/dicSearch/SearchView?ParaWordNo=70331), mở trực tiếp: trợ từ gắn danh từ, biểu đạt mỗi đơn vị hoặc mỗi khoảng lặp lại. 회의마다 và 십 분마다 không đồng nghĩa làm liên tục suốt một cuộc họp hay mười phút.
- Phát âm đối chiếu [복습하다14547](https://krdict.korean.go.kr/kor/dicSearch/SearchView?ParaWordNo=14547), [예습하다14152](https://krdict.korean.go.kr/kor/dicSearch/SearchView?ParaWordNo=14152), mở trực tiếp. Các mục còn lại kiểm qua trích đoạn chính thống; [NIKL320440 về 회의](https://korean.go.kr/front/onlineQna/onlineQnaView.do?mn_id=216&pageIndex=1&qna_seq=320440) chỉ đọc trích đoạn lập chỉ mục vì mở trực tiếp lỗi. Không khẳng định chỉ có một hay hai cách đọc chuẩn của 회의; app chọn một cách để gợi đọc.

Nguồn dùng để xác minh cách dùng, không sao chép ví dụ, bài tập hoặc audio. Giữ trạng thái ai-draft và chưa có dữ liệu pilot người học.

### Chặng13: thay đổi trạng thái, thói quen và lý do

- Giới hạn A-아/어지다 cho thay đổi trạng thái; không ghép thêm cách dùng bị động của động từ. Đối chiếu trước/sau cùng người/vật và cùng thuộc tính; “tốt hơn trước” chưa tự bảo đảm mức tuyệt đối là tốt.
- Dự kiến luyện 좋아지다/작아지다/커지다/예뻐지다/바빠지다/추워지다/따뜻해지다 sau khi khai dạng đúng nơi dạy. Thì hiện tại, đã thay đổi và dự kiến thay đổi phải có ngữ cảnh riêng; 좋아지지 않았어요 không tự nghĩa xấu đi.
- [NIKL327674](https://www.korean.go.kr/front/onlineQna/onlineQnaView.do?mn_id=261&pageIndex=1&qna_seq=327674): mở trực tiếp phần trả lời về thay đổi trạng thái và cách chia. [NIKL333398](https://www.korean.go.kr/front/onlineQna/onlineQnaView.do?mn_id=57&pageIndex=1&qna_seq=333398): mở HTML, nội dung trả lời đối chiếu qua trích đoạn lập chỉ mục, viết liền 좋아지다/추워졌어요; không ghép khoảng trắng trong dạng này.
- Bài đọc dự kiến hai thẻ cùng phòng trước/sau; bài nghe ghép thực tế với phủ định hoặc dự kiến, yêu cầu chọn thay đổi được xác nhận. Bài tự soạn, không sao chép bài tập nguồn. Có8bài/80câu luyện/50câu kiểm tra/12từ; giữ trạng thái ai-draft, chưa có pilot. Phân biệt đổi trạng thái với hiện trạng, chưa tốt lên với xấu đi, và vẫn nhỏ với chưa từng lớn hơn.
