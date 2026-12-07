# Review T1 (tiếng Hàn, TOPIK 1 unit 1: chào hỏi & tự giới thiệu): Claude Opus 5.5, effort low

Ngày: 2026-11-13. Commit được review: `0b4a64b`. Kết luận: **CẦN SỬA**. Có 2 blocker: một lỗi chấm điểm ở cấp câu và một lỗi nghĩa tiếng Hàn được dạy và chấm. Cả hai sửa nhanh. Phần lõi (quy tắc 이에요/예요, 은/는, trật tự “nước + người”, cách đọc nối âm, cấu trúc đề) đúng. Phải sửa blocker và Major trước khi nhân bản khuôn mẫu cho T2–T16. Blocker 2 phải xong trước khi chủ dự án học T1.

Dòng được trích là trong `languages/ko/src/content/topik1/u1.ts`, trừ khi có ghi file khác. Nhận định có nhãn [Inference] là suy luận của reviewer, dựa trên chuẩn chính tả/phát âm tiếng Hàn phổ biến. Giáo viên bản ngữ vẫn phải xác nhận.

## Đã kiểm chứng đúng
- **Cách đọc** (tip, giải thích, manifest):
  - 학생 [학쌩], 대학생 [대학쌩], 국적 [국쩍]: căng hóa sau ㄱ.
  - 군인 [구닌], 군인이에요 [구니니에요], 직업 [지겁], 이름이 [이르미], 제 이름은 [제 이르믄]: nối âm.
  - 선생님이에요 [선생니미에요], 경찰이에요 [경차리에요], 물이에요 [무리에요], 집이에요 [지비에요]: nối âm.
  - 반갑습니다 [반갑씀니다], 처음 뵙겠습니다 [처음 뵙껟씀니다]: căng hóa và mũi hóa ㅂ+ㄴ.
  - Ngoại lệ: 부탁드립니다, xem Major 1.
- **Ngữ pháp:**
  - Quy tắc 이에요 (có patchim) / 예요 (không patchim), và cách giải thích 예요 là dạng rút gọn của 이에요.
  - 이예요 và 에요 được dạy là cách viết sai (đúng chuẩn chính tả).
  - Chọn 은/는 theo patchim. 은/는 được giải thích là chủ đề (“còn tôi / về phần tôi”), không phải “là”. Chưa dạy nghĩa đối lập; plan để phần này cho T12, nên đúng phạm vi.
  - 제 là “của tôi” cố định (dạng gộp của 저의).
  - 씨 đứng sau tên, có dấu cách, không dùng cho chính mình.
  - Câu hỏi có/không chỉ khác ở ngữ điệu và dấu hỏi. 아니요 + thông tin đúng.
  - 어느 나라 사람이에요?: từ bổ nghĩa đứng trước. Lỗi “사람 베트남” được nêu đúng.
  - 저는 미국이에요 nghĩa là “tôi là nước Mỹ”. 어느 사람이에요 không hỏi quốc tịch.
- **Chào hỏi:**
  - 안녕히 계세요 do người đi nói; 안녕히 가세요 do người ở lại nói.
  - 처음 뵙겠습니다 là câu chào trang trọng khi gặp lần đầu. 반갑습니다 là câu đáp gọn.
  - Trình tự giới thiệu đúng: chào → tên → … → 만나서 반갑습니다 → 잘 부탁드립니다.
  - Ghi chú “cụm -ㅂ니다 cố định + câu 이에요/예요 trong cùng một lần giới thiệu” đúng thực tế.
- **Đề kiểm tra:**
  - Có 50 câu: 10/10/10 và checkpoint 20 (4 + 4 + 12).
  - Số câu nghe: 2/1/1/2, trong giới hạn.
  - Fallback của mọi câu nghe không chứa Hangul.
  - Đáp án đúng phân bố đều ở vị trí 0/1/2, không lặp lỗi Blocker 1 của H1.
  - Đề test khác bài luyện về hướng hỏi và danh từ.
  - Ôn lại từ Hangul: 커피, 물, 책, 집, 의사, 가수, 어머니, 아버지, 감사합니다, 네/아니요, 안녕히 가세요/계세요.
- **Chấm điểm** (probe khoảng 90 input trên 20 câu typed). Đúng với các trường hợp sau:
  - Khoảng cách tùy ý: 경찰 이에요, 어느나라사람이에요, 제이름은민수예요.
  - Dấu cuối câu, `?` của câu hỏi, dấu phẩy.
  - Từ chối 이에요/예요 bị đổi chỗ, 이예요/에요, 저은, 입니다, 이야, chữ RR, trật tự kiểu tiếng Việt.
  - Choice chỉ chấm theo chỉ số.
- **Kiểm tra máy:**
  - `npx vitest run --root languages/ko` cho 24 file, **655 test pass**.
  - `npx tsc -p languages/ko/tsconfig.json --noEmit` báo **0 lỗi**.

## Blocker
1. **Câu trả lời nhiều câu có dấu chấm hoặc dấu hỏi ở giữa bị chấm sai.**
   - `hangulKey` (`languages/ko/src/text-tools.ts:56`) chỉ bỏ dấu câu ở cuối và đổi dấu phẩy thành khoảng trắng. Dấu `.`, `?`, `!` ở giữa câu trả lời vẫn được giữ lại.
   - Đề in sẵn dấu chấm giữa hai câu (“Tôi là người Thái Lan. Là nhân viên ngân hàng.”). Người học gõ đúng như mẫu thì bị chấm sai.
   - Probe cho thấy các câu sau đều bị từ chối:
     - `저는 태국 사람이에요. 은행원이에요.`
     - `저는 민수예요. 한국 사람이에요.`
     - `안녕하세요. 저는 마이예요. 학생이에요.`
     - `안녕하세요. 저는 수진이에요. 일본 사람이에요.`
     - `네, 안녕하세요. 만나서 반갑습니다.`
     - `네. 은행원이에요.`
   - Có khoảng 12/42 câu typed bị ảnh hưởng: 840, 846, 856, 963, 969, 1084, 1173, cùng mọi câu “네/아니요 + câu”.
   - Test `t1-grading.test.ts:27` chỉ thử dấu phẩy nên không bắt được lỗi này.
   - Mọi unit TOPIK sau đều có câu trả lời nhiều câu.
   - **Sửa (việc chung):**
     - Ở mode `hangul`, đổi `[.!?~。]` ở giữa câu thành khoảng trắng, giống cách làm với dấu phẩy.
     - Thêm biến thể `answer` có `. ` hoặc `? ` giữa các câu vào test hồi quy chung.
2. **사람은 được dịch là “người này”, và đây là câu tiếng Hàn sai nghĩa** [Inference, rất chắc].
   - 사람은 의사예요 nghĩa là “con người (nói chung) thì là bác sĩ”, không phải “người này là bác sĩ”. Muốn nói “người này” phải dùng **이 사람은**.
   - Lỗi xuất hiện ở các chỗ sau:
     - Đoạn giảng: 312.
     - Rule: 322.
     - Ví dụ: 327.
     - Câu luyện `t1-topic-translate-person` (394–397): chấp nhận `사람은 선생님이에요` và **từ chối** `이 사람은 선생님이에요`, là câu đúng.
     - Câu `which-eun` (368).
     - Ví dụ trong manifest: `manifest/topik1.ts:51`.
     - Test: `t1-grading.test.ts:66–67`.
   - Hậu quả: người học thuộc một câu sai nghĩa, và bị chấm sai khi viết câu đúng.
   - **Sửa:** chọn một trong hai cách.
     - (a) Dạy cụm `이 사람` (này + người) như một cụm cố định ở bài 3. Đây là từ TOPIK 1 cốt lõi.
     - (b) Dùng danh từ có patchim khác làm ví dụ cho 은, như 선생님은, 학생은, 이름은. Bỏ hẳn câu “Người này …”.

## Major
1. **Cách đọc 잘 부탁드립니다 sai** [Inference].
   - ㄷ đứng sau patchim ㄱ phải căng hóa, nên đọc đúng là **[잘 부탁뜨림니다]**, không phải [잘 부탁드림니다].
   - Chỗ cần sửa: tip 469, giải thích 502, `manifest/topik1.ts:62` (`pronunciation`).
   - Không đổi đáp án chính tả.
2. **Ví dụ hỏi/đáp mâu thuẫn với quy tắc vừa dạy.**
   - Đoạn giảng 187–190 nói “câu ‘là nhân viên ngân hàng’…” nhưng lại phát `대학생이에요`. Sau đó câu “vâng” là `네, 은행원이에요`.
   - Ba ví dụ 206–208 đặt liền nhau: “대학생이에요?” → “네, 은행원이에요”.
   - Người mới học sẽ hiểu là “vâng” rồi nói nghề khác. Điều này trái với rule ở 202, theo đó 네 + lặp lại danh từ.
   - **Sửa:** câu “네, …” phải lặp lại đúng danh từ của câu hỏi. Đoạn giảng phải nói đúng từ đang được phát.
3. **Danh sách đáp án nhiều câu bị thiếu và không nhất quán.** Khuôn mẫu này sẽ phình theo cấp số nhân ở các unit sau. Các câu bị từ chối dù tự nhiên và chỉ dùng dạng đã dạy:
   - `t1-day2-b-type-reply` (1084): từ chối `네, 안녕하세요. 반갑습니다`. Bài dạy 반갑습니다 có cùng nghĩa “Rất vui được gặp bạn” (446).
   - `t1-day4-b-type-intro-sujin` (1174) và `write-intro-2` (970): không có biến thể `제 이름은 …`, trong khi `write-intro-1` (964) có.
   - `t1-ask-name-review-friend-nurse` (637): từ chối `제 친구는 간호사예요`.
   - `t1-day4-a-listen-english` (1157): fallback dịch “Tôi là người Anh.” nhưng từ chối `영국 사람이에요`. Câu tương tự ở 735 lại nhận dạng này.
   - **Sửa (trước khi nhân bản):**
     - Thêm vào `kit.ts` một helper sinh biến thể theo khe: `[저는]? + câu`, `{저는 X예요 | 제 이름은 X예요}`, `{반갑습니다 | 만나서 반갑습니다}`, mỗi câu sau có hoặc không có chủ ngữ.
     - Thêm test: mọi câu nhiều câu nhận cả hai cách nêu tên. Mọi fallback gõ nhận biến thể không chủ ngữ.
4. **Thiếu ghi chú lịch sự về 씨** [Inference].
   - Bài dạy “gọi người khác bằng tên + 씨” mà không có giới hạn (548, 557, gloss ở `manifest/topik1.ts:70`).
   - Thực tế:
     - Không dùng 씨 với người lớn tuổi hơn hẳn, thầy cô hay cấp trên. Với thầy cô dùng 선생님.
     - Không gắn 씨 sau họ trơn (김 씨) vì có thể nghe trịch thượng.
     - Cách an toàn là dùng 씨 sau tên đầy đủ hoặc tên riêng, với người ngang hàng.
   - Chủ dự án sẽ dùng thật nên cần biết.
   - **Sửa:** thêm một câu vào rule hoặc một tip `compare` (“씨 ≠ ‘anh/chị’ dùng mọi nơi”).
5. **Khuôn D27 chỉ có chấm đúng/sai, không có phản hồi “gần đúng”.**
   - `gradeAnswer` trả về `{correct, score}` (`grading.ts:22`). Các câu như `저 학생이에요`, `저는 학생입니다`, `이름이 뭐에요` bị từ chối nhưng không có lý do.
   - Với 이/가, 을/를, 에/에서 ở các unit sau, lỗi thay tiểu từ là lỗi chính. Chỉ báo “sai” thì không dạy được gì.
   - Xem đề xuất chính sách bên dưới.
   - **Sửa (việc chung, nên làm trước T2):**
     - Thêm `nearMisses: [{ answer, feedback, accept?: boolean }]` cho câu typed.
     - Chấm trả về `feedback`; web hiện phản hồi sau khi nộp.
6. **Khuôn D26 chưa có chỗ cho bảng chia dạng.**
   - T1 chỉ có 2 lựa chọn theo patchim, nên một đoạn văn là đủ.
   - -아요/어요/해요, -았/었-, (으)세요 cần bảng (âm cuối của thân → dạng → ví dụ). Viết thành đoạn văn trong `rule.text` sẽ rất khó đọc trên điện thoại.
   - **Sửa:** khối `grammar-table` (schema + web), làm xong trước unit đầu tiên dạy -아요/어요.

## Minor
- **Thông tin sai hoặc lệch cho học viên:**
  - 882: nói “bốn câu” nhưng liệt kê năm phần. Tiêu đề 875 ghi “bốn câu”, objective 894 ghi “4-5 câu”.
  - 564 và `manifest/topik1.ts:70` dịch “Anh Minsu là **sinh viên**”, còn 628 dịch là “học sinh”. Nên thống nhất (학생 = học sinh/sinh viên, 대학생 = sinh viên đại học).
- **Câu tiếng Hàn đúng ngữ pháp nhưng ít tự nhiên** [Inference]:
  - `여자예요` trong đoạn tự giới thiệu (822, 1160): người Hàn hầu như không nói “Tôi là phụ nữ”.
  - `자기소개예요` “Đây là phần tự giới thiệu” (901).
  - `여자는 친구예요` (399).
  - `사람은 …` đã nêu ở Blocker 2.
  - Nên thay bằng câu có ngữ cảnh rõ hơn.
- **이름이 뭐예요?** hơi trực tiếp khi hỏi người lớn hơn hẳn. Có thể thêm một dòng: lịch sự hơn là 성함이 어떻게 되세요? (chỉ để nhận biết, chưa dạy) [Inference].
- **Phương án sai `에요`** (1031, 1094): dạng này chỉ xuất hiện trong giải thích. Hợp lệ theo D8, vì mục tiêu là chọn biến thể, và đây là lỗi chính tả rất phổ biến. Chỉ ghi lại để biết.
- **Khối lượng học** [Inference]:
  - Mỗi bài có đoạn giảng 8–10 đoạn, 13–15 khối và 10 câu, trong đó 4–5 câu gõ cả câu. Với người mới hoàn toàn, mỗi bài nhiều khả năng mất 12–15 phút, không phải 10 phút.
  - D4 (2 bài + checkpoint 20 câu) dễ vượt 35 phút.
  - Ước lượng 26–30 phút ở dòng 30 chưa đo. Nên đo thực tế khi chủ dự án học D1.
- **Hội thoại** được gộp thành một khối `example` nối bằng ` / ` (`kit.ts:38–45`). Trên màn hình nhỏ khó phân biệt lượt A/B. Đủ dùng cho T1, xem phần Schema.
- **Fallback của câu nghe gõ** biến câu chép chính tả thành câu dịch. Không lộ đáp án và chấp nhận được, nhưng danh sách đáp án phải phủ biến thể dịch (Major 3).

## Đánh giá khuôn mẫu D26–D29 (để nhân bản x15)
- **Trình tự hợp lý** cho người Việt mới học: giảng → mục tiêu → `pattern` → câu mẫu nguyên vẹn + hội thoại → lỗi của người Việt → tip VÌ SAO → luyện từ chọn dạng → nhận nghĩa → nghe → tự viết câu → 2 câu ôn.
- **Điểm mạnh:**
  - Khối lỗi nhắm đúng chỗ người Việt hay sai: đặt “là” trước, đảo “người + nước”, bỏ đuôi.
  - `reviewVocabIds` được suy ra tự động từ câu dùng thật.
  - Kiểm tra token đã dạy ở cấp câu (D28).
- **Cần thêm trước khi nhân bản:**
  - (1) Helper sinh biến thể đáp án (Major 3).
  - (2) Phản hồi gần đúng (Major 5).
  - (3) Bước luyện “đối chiếu”: một câu chọn giữa hai cấu trúc dễ nhầm. Với 이/가 và 은/는, 에/에서 thì bước này bắt buộc.
  - (4) Bảng chia dạng cho bài động từ (Major 6).
  - (5) Quy định mỗi lần “네” phải lặp lại đúng danh từ hoặc động từ của câu hỏi (Major 2), viết thành check tự động nếu được.
- **D27 “không nhận bỏ 은/는”:**
  - Đúng ở T1, và có thêm một lý do tác giả chưa nêu: `저 학생이에요` thật ra có thể hiểu là “(Đó) là học sinh kia”, vì 저 còn là từ chỉ định “kia” [Inference].
  - Với 이/가 và 을/를, người Hàn bỏ tiểu từ rất thường xuyên khi nói. Chỉ nên từ chối khi đề nói rõ phải có tiểu từ, như T1 đang làm, và phải kèm phản hồi.

## Đề xuất chính sách (cần chủ dự án xác nhận)
1. **Bỏ tiểu từ đang là mục tiêu của bài:**
   - Khi đề yêu cầu rõ tiểu từ: giữ chấm sai, nhưng hiện phản hồi “thiếu 는: 저는”.
   - Khi đề không yêu cầu: nhận câu bỏ chủ ngữ hoặc bỏ tiểu từ, nếu câu vẫn tự nhiên.
2. **합니다체 khi đề ghi -요:** **nhận và nhắc**, nghĩa là chấm đúng và hiện “Đúng nghĩa; bài này luyện -요: 학생이에요”.
   - Lý do: dạng này lịch sự hơn, không bao giờ thô lỗ, và người học đã thấy -ㅂ니다 ở cụm chào. Chấm sai thì gây nản vô ích.
   - Từ T12, khi đã dạy 합니다체, đề không ghi văn phong thì nhận cả hai dạng (D7).
3. **반말 (이야/야):** vẫn chấm sai, kèm phản hồi “thân mật, chưa dùng với người lạ”.
4. **Lỗi chính tả phổ biến 뭐에요/간호사에요/이예요:** chấm sai, kèm phản hồi chỉ ra dạng chuẩn. Đây là mục tiêu của bài.
5. Các chính sách 1–4 cần trường `nearMisses` (Major 5). Trước khi có trường này, giữ hành vi hiện tại.

## Thiếu sót schema/app (xếp theo mức quan trọng)
1. **Chuẩn hóa dấu câu giữa các câu** (Blocker 1): làm ngay, việc chung, rủi ro thấp.
2. **`nearMisses` + phản hồi** (Major 5): làm ngay, trước T2, vì T2 dạy 이/가 so với 은/는.
3. **Khối `grammar-table`** (Major 6): làm trước unit đầu tiên dạy -아요/어요.
4. **Khối `dialogue`** (lượt A/B, phát từng dòng): làm cùng T2–T4. Cách nối ` / ` hiện tại đủ dùng tạm.
5. **Trường grammar-id trên lesson:** để sau. `t1GrammarManifest.lessonSlug` đã nối được bài với điểm ngữ pháp.
6. **Ẩn RR trong sổ từ:** để sau, ưu tiên thấp. Đề và ví dụ TOPIK đã không hiện RR.

## Bắt buộc sửa trước khi nhân bản khuôn mẫu
- Blocker 1 (dấu câu giữa câu + test hồi quy).
- Blocker 2 (사람은 → 이 사람은, hoặc đổi ví dụ; sửa manifest:51 và test).
- Major 1 (부탁뜨림니다).
- Major 2 (hỏi/đáp “네” lặp đúng danh từ).
- Major 3 (helper biến thể + bổ sung đáp án).
- Major 4 (ghi chú 씨).
- Chốt chính sách ở mục trên.

Rất nên làm trước T2: Major 5 (`nearMisses`). Trước unit -아요/어요: Major 6. Minor về thông tin lệch (882, 564) sửa cùng đợt.
