// Original examples. Keep the dictionary keys stable so quiz mistakes and flashcards share one review schedule.
type Row = readonly [number, string, string, string, string];
const units: Record<string, readonly Row[]> = {
  'ko:unit:topik2-1': [
    [60220, '빗자루', 'chổi', '빗자루로 방을 쓸어요.', 'Tôi quét phòng bằng chổi.'],
    [54843, '먼지', 'bụi', '책상 위에 먼지가 많아요.', 'Trên bàn có nhiều bụi.'],
    [49226, '세제', 'chất giặt rửa', '세탁기에 세제를 넣어요.', 'Tôi cho chất giặt rửa vào máy giặt.'],
    [68496, '옷장', 'tủ quần áo', '옷장에 옷을 걸어요.', 'Tôi treo quần áo trong tủ.'],
  ],
  'ko:unit:topik2-2': [
    [70992, '여권', 'hộ chiếu', '공항에서 여권을 보여 줬어요.', 'Tôi đã xuất trình hộ chiếu ở sân bay.'],
    [22426, '관광객', 'khách du lịch', '관광객이 사진을 찍어요.', 'Khách du lịch chụp ảnh.'],
    [67586, '열차', 'tàu hỏa', '서울행 열차를 탔어요.', 'Tôi đã lên tàu đi Seoul.'],
    [72392, '풍경', 'phong cảnh', '창밖의 풍경이 아름다워요.', 'Phong cảnh ngoài cửa sổ rất đẹp.'],
  ],
  'ko:unit:topik2-3': [
    [28026, '여행', 'chuyến du lịch', '친구와 여행을 떠났어요.', 'Tôi đã đi du lịch cùng bạn.'],
    [62488, '시골', 'vùng quê', '방학 때 시골에 갔어요.', 'Kỳ nghỉ tôi đã về quê.'],
    [17170, '처음', 'lần đầu', '부산에 처음 왔어요.', 'Đây là lần đầu tôi đến Busan.'],
    [72134, '추억', 'kỷ niệm', '좋은 추억을 만들었어요.', 'Tôi đã có những kỷ niệm đẹp.'],
  ],
  'ko:unit:topik2-4': [
    [60772, '비상구', 'lối thoát hiểm', '비상구 앞에 짐을 두지 마세요.', 'Đừng để hành lý trước lối thoát hiểm.'],
    [23937, '계단', 'cầu thang bộ', '계단에서 뛰지 마세요.', 'Đừng chạy trên cầu thang.'],
    [60641, '금연', 'cấm hút thuốc', '이곳은 금연 구역입니다.', 'Đây là khu vực cấm hút thuốc.'],
    [84234, '표지판', 'biển chỉ dẫn', '표지판을 보고 길을 찾았어요.', 'Tôi đã nhìn biển chỉ dẫn để tìm đường.'],
  ],
  'ko:unit:topik2-5': [
    [62870, '서류', 'giấy tờ', '내일까지 서류를 내세요.', 'Hãy nộp giấy tờ chậm nhất vào ngày mai.'],
    [63780, '기초', 'nền tảng', '기초부터 차근차근 공부해요.', 'Tôi học từng bước từ kiến thức nền tảng.'],
    [82141, '중간', 'giữa chừng', '일을 중간에 멈췄어요.', 'Tôi đã dừng công việc giữa chừng.'],
    [22147, '완성', 'sự hoàn thành', '그림이 거의 완성 단계에 있어요.', 'Bức tranh gần đến giai đoạn hoàn thành.'],
  ],
  'ko:unit:topik2-6': [
    [59915, '가죽', 'da thuộc', '이 가방은 가죽으로 만들었어요.', 'Chiếc túi này được làm bằng da thuộc.'],
    [14939, '두께', 'độ dày', '두 책의 두께가 달라요.', 'Độ dày của hai cuốn sách khác nhau.'],
    [57816, '무늬', 'họa tiết', '이 옷은 무늬가 예뻐요.', 'Chiếc áo này có họa tiết đẹp.'],
    [49236, '소매', 'tay áo', '셔츠 소매가 너무 길어요.', 'Tay áo sơ mi quá dài.'],
  ],
  'ko:unit:topik2-7': [
    [15929, '매장', 'cửa hàng', '이 매장은 아홉 시에 열어요.', 'Cửa hàng này mở cửa lúc chín giờ.'],
    [83175, '상품', 'sản phẩm', '이 상품은 인기가 많아요.', 'Sản phẩm này rất được ưa chuộng.'],
    [88645, '품질', 'chất lượng', '가격보다 품질이 중요해요.', 'Chất lượng quan trọng hơn giá cả.'],
    [83163, '비용', 'chi phí', '수리 비용이 얼마예요?', 'Chi phí sửa chữa là bao nhiêu?'],
  ],
  'ko:unit:topik2-8': [
    [79758, '출석', 'sự có mặt', '선생님이 출석을 확인해요.', 'Giáo viên kiểm tra xem ai có mặt.'],
    [15967, '결석', 'sự vắng học', '결석 이유를 말씀드렸어요.', 'Tôi đã trình bày lý do vắng học.'],
    [16125, '명단', 'danh sách người', '명단에 제 이름이 없어요.', 'Không có tên tôi trong danh sách.'],
    [85864, '강당', 'hội trường', '학교 강당에서 행사가 열려요.', 'Sự kiện diễn ra ở hội trường của trường học.'],
  ],
  'ko:unit:topik2-9': [
    [73070, '현관', 'lối vào nhà', '현관에서 신발을 벗어요.', 'Tôi cởi giày ở lối vào nhà.'],
    [66304, '거실', 'phòng khách', '거실에 소파가 있어요.', 'Trong phòng khách có ghế sofa.'],
    [69531, '이불', 'chăn', '아침에 이불을 개요.', 'Buổi sáng tôi gấp chăn.'],
    [15687, '마당', 'sân nhà', '마당에서 강아지가 놀아요.', 'Chó con chơi ở sân nhà.'],
  ],
  'ko:unit:topik2-10': [
    [68971, '우편물', 'bưu phẩm', '우편물이 도착했어요.', 'Bưu phẩm đã đến.'],
    [64707, '수표', 'ngân phiếu', '은행에서 수표를 받았어요.', 'Tôi đã nhận ngân phiếu ở ngân hàng.'],
    [60752, '비밀번호', 'mật khẩu', '비밀번호를 잊어버렸어요.', 'Tôi quên mật khẩu mất rồi.'],
    [71229, '저축', 'việc tiết kiệm tiền', '저축을 시작했어요.', 'Tôi đã bắt đầu tiết kiệm tiền.'],
  ],
  'ko:unit:topik2-11': [
    [47886, '도로', 'đường bộ', '비가 와서 도로가 미끄러워요.', 'Trời mưa nên đường trơn.'],
    [72187, '터널', 'đường hầm', '기차가 터널을 지나가요.', 'Tàu đi qua đường hầm.'],
    [15945, '승객', 'hành khách', '버스에 승객이 많아요.', 'Trên xe buýt có nhiều hành khách.'],
    [67863, '요금', 'giá cước', '택시 요금을 카드로 냈어요.', 'Tôi đã trả cước taxi bằng thẻ.'],
  ],
  'ko:unit:topik2-12': [
    [60198, '과목', 'môn học', '어떤 과목을 좋아해요?', 'Bạn thích môn học nào?'],
    [64457, '성적', 'kết quả học tập', '이번 학기에 성적이 올랐어요.', 'Học kỳ này kết quả học tập của tôi đã tốt hơn.'],
    [31842, '졸업', 'tốt nghiệp', '졸업 후에 일하고 싶어요.', 'Tôi muốn đi làm sau khi tốt nghiệp.'],
    [16121, '면접', 'phỏng vấn', '내일 면접을 봐요.', 'Ngày mai tôi đi phỏng vấn.'],
  ],
  'ko:unit:topik2-13': [
    [32535, '기후', 'khí hậu', '두 나라의 기후가 달라요.', 'Khí hậu hai nước khác nhau.'],
    [21874, '오염', 'ô nhiễm', '공기 오염이 심해요.', 'Ô nhiễm không khí nghiêm trọng.'],
    [24985, '재활용', 'tái chế', '재활용이 가능한 종이예요.', 'Đây là giấy có thể tái chế.'],
    [62468, '에너지', 'năng lượng', '에너지를 아끼려고 불을 껐어요.', 'Tôi đã tắt đèn để tiết kiệm năng lượng.'],
  ],
  'ko:unit:topik2-14': [
    [71248, '아마', 'có lẽ', '아마 내일 비가 올 거예요.', 'Có lẽ ngày mai trời sẽ mưa.'],
    [26797, '갑자기', 'đột nhiên', '갑자기 눈이 왔어요.', 'Tuyết đột nhiên rơi.'],
    [72390, '표정', 'nét mặt', '친구의 표정이 어두워요.', 'Nét mặt bạn tôi có vẻ buồn.'],
    [20192, '기분', 'tâm trạng', '오늘은 기분이 좋아요.', 'Hôm nay tâm trạng tôi rất tốt.'],
  ],
  'ko:unit:topik2-15': [
    [27216, '공휴일', 'ngày nghỉ lễ', '공휴일에는 문을 닫아요.', 'Chúng tôi đóng cửa vào ngày lễ.'],
    [62599, '일부', 'một phần', '일부 좌석은 사용할 수 없어요.', 'Một số chỗ ngồi không sử dụng được.'],
    [62391, '전체', 'toàn bộ', '건물 전체가 금연입니다.', 'Toàn bộ tòa nhà cấm hút thuốc.'],
    [15324, '무료', 'miễn phí', '오늘은 입장이 무료예요.', 'Hôm nay vào cửa miễn phí.'],
  ],
  'ko:unit:topik2-16': [
    [59301, '부탁', 'lời nhờ vả', '부탁이 하나 있어요.', 'Tôi có một việc muốn nhờ.'],
    [64542, '도움', 'sự giúp đỡ', '도움이 필요하세요?', 'Bạn có cần giúp đỡ không?'],
    [16006, '안부', 'lời hỏi thăm', '부모님께 안부를 전해 주세요.', 'Xin gửi lời hỏi thăm đến bố mẹ bạn.'],
    [49452, '답장', 'thư trả lời', '친구에게 답장을 썼어요.', 'Tôi đã viết thư trả lời bạn.'],
  ],
  'ko:unit:topik3-1': [
    [16107, '메일', 'thư điện tử', '변경된 일정을 메일로 보냈다고 해요.', 'Nghe nói họ đã gửi lịch mới qua email.'],
    [70878, '정보', 'thông tin', '정확한 정보인지 확인해 주세요.', 'Hãy kiểm tra xem thông tin có chính xác không.'],
    [71275, '사실', 'sự thật', '그 소문은 사실이 아니래요.', 'Nghe nói tin đồn đó không đúng sự thật.'],
    [25127, '전달', 'việc truyền đạt', '소식 전달이 늦어져서 죄송합니다.', 'Xin lỗi vì đã báo tin muộn.'],
  ],
  'ko:unit:topik3-2': [
    [90092, '회의실', 'phòng họp', '회의실이 비어 있는지 물어봤어요.', 'Tôi hỏi xem phòng họp có trống không.'],
    [71118, '의견', 'ý kiến', '다른 의견이 있으면 말씀해 주세요.', 'Nếu có ý kiến khác, xin hãy cho biết.'],
    [24599, '조정', 'sự điều chỉnh', '시간 조정이 가능한지 알고 싶습니다.', 'Tôi muốn biết liệu có thể điều chỉnh giờ không.'],
    [14013, '연락', 'liên lạc', '시간이 정해지면 연락을 드리겠습니다.', 'Tôi sẽ liên lạc khi chốt được giờ.'],
  ],
  'ko:unit:topik3-3': [
    [28003, '고객', 'khách hàng', '고객이 교환을 요청했습니다.', 'Khách hàng đã yêu cầu đổi hàng.'],
    [25943, '주문', 'đơn đặt hàng', '주문 번호를 알려 주시겠어요?', 'Anh chị cho biết mã đơn hàng được không?'],
    [600586, '배송비', 'phí giao hàng', '배송비는 판매자가 부담합니다.', 'Người bán chịu phí giao hàng.'],
    [61091, '기준', 'tiêu chí', '환불 기준을 먼저 확인하세요.', 'Hãy kiểm tra tiêu chí hoàn tiền trước.'],
  ],
  'ko:unit:topik3-4': [
    [71341, '평소', 'thường ngày', '평소보다 일찍 잠이 들었어요.', 'Tôi ngủ thiếp đi sớm hơn thường ngày.'],
    [91880, '증상', 'triệu chứng', '증상이 계속되면 다시 오세요.', 'Nếu triệu chứng tiếp diễn thì hãy quay lại.'],
    [70268, '원인', 'nguyên nhân', '통증의 원인을 알아냈어요.', 'Tôi đã tìm ra nguyên nhân gây đau.'],
    [70831, '전날', 'ngày hôm trước', '검사 전날에 안내를 받았어요.', 'Tôi đã nhận hướng dẫn vào ngày trước hôm kiểm tra.'],
  ],
  'ko:unit:topik3-5': [
    [64947, '실수', 'sơ suất', '실수로 다른 파일을 보냈어요.', 'Tôi sơ suất gửi nhầm tệp.'],
    [71308, '파일', 'tệp tin', '첨부한 파일이 열리지 않아요.', 'Tệp đính kèm không mở được.'],
    [56872, '발송', 'việc gửi đi', '상품 발송이 하루 늦어졌어요.', 'Việc gửi hàng bị chậm một ngày.'],
    [73236, '확인', 'việc kiểm tra lại', '결제 확인 후에 표를 보내 드립니다.', 'Chúng tôi sẽ gửi vé sau khi xác nhận thanh toán.'],
  ],
  'ko:unit:topik3-6': [
    [23401, '공사', 'thi công', '공사 때문에 길이 막혔습니다.', 'Đường bị chặn do thi công.'],
    [79853, '출입구', 'lối ra vào', '동쪽 출입구를 이용해 주십시오.', 'Xin vui lòng dùng lối ra vào phía đông.'],
    [62403, '방송', 'phát thanh', '안내 방송을 잘 들어 주십시오.', 'Xin chú ý nghe thông báo qua loa.'],
    [14023, '연장', 'gia hạn', '기간 연장을 신청할 수 있습니다.', 'Có thể đăng ký gia hạn.'],
  ],
  'ko:unit:topik3-7': [
    [89389, '토론', 'thảo luận', '토론을 통해 생각이 바뀌었어요.', 'Qua thảo luận, tôi đã thay đổi suy nghĩ.'],
    [69467, '목표', 'mục tiêu', '먼저 목표를 정하는 것이 좋습니다.', 'Trước tiên nên xác định mục tiêu.'],
    [71209, '장점', 'ưu điểm', '온라인 수업의 장점은 무엇입니까?', 'Ưu điểm của lớp học trực tuyến là gì?'],
    [24864, '참여', 'sự tham gia', '학생들의 참여가 늘었습니다.', 'Sự tham gia của học sinh đã tăng lên.'],
  ],
  'ko:unit:topik3-8': [
    [89373, '횟수', 'số lần', '일주일 동안의 이용 횟수를 조사했다.', 'Người ta khảo sát số lần sử dụng trong một tuần.'],
    [24888, '이용자', 'người sử dụng', '이용자 수가 두 배로 늘었다.', 'Số người sử dụng đã tăng gấp đôi.'],
    [15914, '비중', 'tỷ trọng', '청년층의 비중이 가장 높았다.', 'Nhóm thanh niên chiếm tỷ trọng cao nhất.'],
    [37039, '집단', 'nhóm đối tượng', '두 집단의 응답을 비교했다.', 'Người ta so sánh câu trả lời của hai nhóm.'],
  ],
  'ko:unit:topik3-9': [
    [66388, '안내판', 'bảng hướng dẫn', '입구의 안내판을 참고하세요.', 'Hãy xem bảng hướng dẫn ở cửa vào.'],
    [55441, '명절', 'dịp lễ tết', '명절에는 가족들이 모여요.', 'Vào dịp lễ tết, các thành viên gia đình sum họp.'],
    [70184, '세배', 'lễ lạy chúc Tết', '설날에 할머니께 세배를 드렸어요.', 'Ngày Tết tôi đã lạy chúc Tết bà.'],
    [15893, '방식', 'cách thức', '행사 진행 방식이 바뀌었습니다.', 'Cách tổ chức sự kiện đã thay đổi.'],
  ],
  'ko:unit:topik3-10': [
    [59542, '복도', 'hành lang', '복도에 물건을 두지 마세요.', 'Đừng để đồ ở hành lang.'],
    [15327, '가로등', 'đèn đường', '가로등이 고장 나서 길이 어두워요.', 'Đèn đường bị hỏng nên đường tối.'],
    [24831, '장비', 'trang thiết bị', '안전을 위해 장비를 점검해야 합니다.', 'Cần kiểm tra thiết bị để đảm bảo an toàn.'],
    [65346, '신청', 'đăng ký', '신청 방법을 알려 주시기 바랍니다.', 'Xin cho biết cách đăng ký.'],
  ],
  'ko:unit:topik3-11': [
    [15638, '수요', 'nhu cầu', '주말에는 대출 수요가 많다.', 'Cuối tuần nhu cầu mượn sách cao.'],
    [56763, '반납', 'việc trả lại', '도서 반납 기한을 지켜야 한다.', 'Cần tuân thủ hạn trả sách.'],
    [86442, '해결책', 'giải pháp', '현실적인 해결책을 찾아야 한다.', 'Cần tìm giải pháp khả thi.'],
    [25973, '주장', 'luận điểm', '주장을 뒷받침할 근거가 필요하다.', 'Cần có căn cứ để củng cố luận điểm.'],
  ],
  'ko:unit:topik3-12': [
    [28363, '단계', 'giai đoạn', '첫 단계에서는 자료를 모았다.', 'Ở giai đoạn đầu, người ta thu thập tài liệu.'],
    [16118, '면담', 'buổi trao đổi trực tiếp', '면담 시간을 다시 정했습니다.', 'Chúng tôi đã sắp xếp lại giờ gặp trao đổi.'],
    [36266, '그래프', 'biểu đồ', '그래프를 보면 차이가 뚜렷하다.', 'Nhìn vào biểu đồ có thể thấy rõ sự khác biệt.'],
    [14120, '실천', 'đưa vào thực hành', '계획을 실천에 옮기기가 쉽지 않다.', 'Đưa kế hoạch vào thực tế không dễ.'],
  ],
};

export function focusWords(unitId: string) {
  return (units[unitId] ?? []).map(([key, word, meaning, sentence, translation]) => ({
    id: 'ko:vocab:krdict-' + key, word, meaning, sentence, translation,
  }));
}
