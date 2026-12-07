# Review pilot H1 (tiếng Hàn, Hangul D1–D3): Claude Opus 5.5, effort low

Ngày: 2026-11-07. Kết luận: **CẦN SỬA**. Có 2 blocker, cả hai sửa được nhanh. Phần lõi ngôn ngữ (chính tả, RR, cấu trúc khối, ㅇ câm) đúng. Phải sửa xong blocker và Major mới được dùng H1 làm khuôn mẫu cho H2–H5. Hai blocker phải xong trước khi chủ dự án học H1 trên app.

Dòng được trích là trong `languages/ko/src/content/hangul/h1.ts`, trừ khi có ghi file khác. Mọi nhận định ngữ âm có nhãn [Inference] là suy luận của reviewer, dựa trên tài liệu ngữ âm học phổ biến. Giáo viên bản ngữ vẫn phải xác nhận.

## Đã kiểm chứng đúng
- **Chính tả và RR** của 13 từ: 여우 yeou, 우유 uyu, 아이 ai, 오이 oi, 이유 iyu, 나무 namu, 어머니 eomeoni, 아버지 abeoji, 바다 bada, 모자 moja, 고기 gogi, 지도 jido, 소리 sori. Không từ nào có biến âm, nên `[Hangul]` trong `transcription` trùng chính tả là đúng.
- **RR của mọi dãy khối ví dụ** (나…니, 마…미, 라…리, 가 다 바, 자 사 하). ㄹ đầu khối viết `r`.
- **Nhãn `origin`.** 우유 (牛乳), 이유 (理由), 모자 (帽子), 지도 (地圖) là `sino`; 9 từ còn lại là `native`. `hanViet` để trống đúng D10.
- **Nghĩa tiếng Việt** đúng. Riêng "em bé" có vấn đề, xem Minor.
- **Cấu trúc khối:**
  - ㅇ đầu khối câm.
  - Nguyên âm đứng ㅏ ㅓ ㅣ ㅑ ㅕ nằm bên phải; nguyên âm nằm ㅗ ㅜ ㅡ ㅛ ㅠ nằm dưới.
  - Nguyên âm y = nguyên âm gốc thêm một nét.
  - Ba cặp ㅓ/ㅗ, ㅡ/ㅜ, ㅕ/ㅛ đều là cặp không tròn môi / tròn môi.
- **Mô tả âm:**
  - ㄹ đầu khối là âm vỗ một lần.
  - ㅅ trước ㅣ gần "sh".
  - Âm thường nghe hữu thanh giữa hai nguyên âm.
  - Không có thanh điệu từ vựng.
  - ㅓ≈ơ, ㅡ≈ư, ㅗ≈ô, ㅜ≈u đều có chữ "gần".
  - Cảnh báo `eo`/`eu` không đọc "e-o"/"e-u" rất tốt cho người Việt, vì "eo" là vần có thật trong tiếng Việt.
- **Phím 2-Set:** ㅇ=D, ㅏ=K, ㅓ=J, ㅗ=H, ㅜ=N, ㅡ=M, ㅣ=L, ㅕ=U, ㅠ=B, ㄴ=S. Chuỗi phím "D K D L, rồi D L D B" đúng.
- **Chấm điểm** (probe `gradeAnswer` trên 14 câu, khoảng 110 input):
  - Chế độ `hangul`:
    - Chấp nhận `우`, `ㅇㅜ`, dạng jamo liền kề (conjoining), có/không khoảng trắng và dấu chấm cuối, `아이, 이유`, `ㅇㅏㅇㅣㅇㅣㅇㅠ`.
    - Từ chối `ㅜ`, `으`, `오`, `u`, `우요`, `유우`, `이유 아이`, `코기`, `고끼`, `거기`, `gogi`, chuỗi rỗng.
  - Chế độ `romanization`:
    - Không phân biệt hoa thường; bỏ qua dấu gạch, khoảng trắng và dấu cuối.
    - Từ chối `eo` cho `o`, `omoni`, `ŏmŏni`, `pada`, `bata`, `li`, `cha`, `iu`, và cả Hangul.
  - Chế độ `jamo`:
    - Chấp nhận `ㅓ` (compatibility, conjoining, có dấu chấm).
    - Từ chối `어`, `ㅇㅓ`, `ㅗ`, `eo`, `ㅓㅓ`.
  - Choice chỉ nhận chỉ số dạng số.
  - Kết quả: không thấy chấp nhận nhầm hay từ chối nhầm nào đáng kể.
- **`noJamoCopy` và `noAnswerInPrompt`** chạy trên cả pack:
  - Kiểm prompt (mọi locale), passage và fallback nghe.
  - Đều trả về `[]`.
  - Không câu typed nào chép được đáp án Hangul từ đề.
- **Đề kiểm tra:**
  - Daily Test có tỉ lệ 4/3/3 câu; checkpoint 5/5/10.
  - Số câu nghe: D1 0, D2 1/10, D3 3/20, trong giới hạn §5b.
  - Mỗi câu nghe có fallback không chứa Hangul.
  - `speak` chỉ chứa khối âm tiết.
  - Ngưỡng 0,85 (9/10, 17/20) hợp lý vì làm lại không mất gì.
- **Cấu trúc:**
  - Bài chính theo đúng thứ tự.
  - Test mở sau các bài chính của ngày; D3 checkpoint thay Daily Test.
  - Side quest bàn phím ở D1.
  - Từ D2 được ôn lại ở D3.
  - Extension đặt tên `ko:*` song song với `zh:*`.
- **Kiểm tra máy:** `npx vitest run --root languages/ko` cho 12 file, **376 test pass**. `tsc -p languages/ko/tsconfig.json --noEmit` báo **0 lỗi**.

## Blocker
1. **Đáp án đúng gần như luôn là phương án đầu tiên.**
   - 46/53 câu choice có `correctIndex: 0`, 7 câu là 1, không câu nào là 2.
   - Cả **21/21** câu choice trong Daily Test và checkpoint có đáp án là phương án A (h1.ts:673–830).
   - App không xáo trộn phương án: `apps/web/src/components/QuestionView.tsx:67` render theo thứ tự soạn, và không có `shuffle` trong `apps/web` hay `packages/*`.
   - Người học sẽ nhận ra quy luật chỉ sau vài câu.
   - **Sửa:**
     - (a) Xếp lại phương án để đáp án nằm đều ở 0/1/2 trong từng bài và từng test.
     - (b) Thêm test cho unit: mỗi bài và mỗi test dùng đủ ba vị trí, không vị trí nào quá khoảng 50%.
     - (c) Việc chung nhiều module: core/web xáo trộn theo seed cố định (theo id câu), và chấm theo chỉ số gốc.
2. **Câu nghe không phát được trên app hiện tại.**
   - Web chỉ coi một câu là câu nghe khi `lesson.skill === 'listening'` hoặc `question.category === 'listening'` (`apps/web/src/components/LessonPlayer.tsx:31`, `apps/web/src/pages/TestPage.tsx:130`). Khi đó nó phát `question.passage` (`QuestionView.tsx:24–29`).
   - H1 đặt stimulus trong `extensions['ko:listening']`, mà app không đọc extension này.
   - Hậu quả: 10 câu (6 câu luyện, 4 câu test) hiện "Bấm nghe…" nhưng không có nút nghe và không có fallback.
     - Câu typed `h1-consonants-plain-listen-meat` (h1.ts:593) và câu `h1-day3-b-listen-sea` trong checkpoint (h1.ts:793) không thể trả lời.
     - Hai câu choice nghe còn lại của checkpoint chỉ đoán được với xác suất 1/3.
     - Với ngưỡng 17/20, người học thuộc bài vẫn có thể trượt.
   - Nhận định này dựa trên mã web hiện tại; một agent khác đang sửa web.
   - **Sửa (việc chung nhiều module, như N1 Major 5):**
     - Thêm trường schema chung cho `Question`, ví dụ `stimulus: { kind: 'audio', text, lang, fallbackPrompt }`.
     - `validateContentPack` bắt buộc có `fallbackPrompt` và kiểm cả assessments.
     - Web phát `text` khi có giọng đọc, và thay prompt bằng `fallbackPrompt` khi không có. Không bao giờ hiện `text` trước khi nộp. Cơ chế hiện tại của web, hiện passage khi thiếu giọng, sẽ lộ đáp án với H1.
     - Sau đó chuyển `ko:listening` và `zh:listening` sang trường này.
   - **Tạm thời:** chưa đưa H1 lên app, hoặc tạm ẩn các câu có `ko:listening` cho đến khi xong.

## Major
1. **Mô tả âm thường ㄱ ㄷ ㅂ ㅈ sẽ mâu thuẫn với H2** [Inference].
   - Dòng 537 mô tả: ㄱ ≈ "c/k nhẹ", ㄷ ≈ "t nhẹ", ㅂ ≈ "p nhẹ". Nhưng c/k, t, p tiếng Việt không bật hơi, nên chính là âm tham chiếu mà plan §3 (dòng 102) dành cho âm căng ㄲ ㄸ ㅃ.
   - Mẹo tờ giấy ở dòng 561 ("đọc 가, giấy gần như không lay") cũng là mẹo plan dành cho âm căng.
   - Ở đầu từ, giọng Seoul đọc âm thường có bật hơi vừa phải (VOT trung gian), nguyên âm sau ở cao độ thấp hơn. Vì vậy giấy có lay nhẹ.
   - Ba lỗi đọc dễ gặp với người Việt chưa được cảnh báo:
     - Dòng 538: "고기 gần “gô-gi”". Người miền Bắc đọc "gi" là [z].
     - Chữ RR `d` và `j` đọc theo tiếng Việt thành [z]/[j].
     - Dòng 534: mục tiêu gộp cả ㅅ ㅎ vào nhóm "âm thường, không bật hơi mạnh".
   - **Sửa:**
     - Mô tả âm thường là "hơi bật nhẹ, giọng thấp".
     - Bỏ mẹo tờ giấy, hoặc đổi thành "giấy lay nhẹ", để dành "không lay" cho ㄲ ㄸ ㅃ ở H2.
     - Đổi "gô-gi" thành "cô-ghi" (hoặc bỏ).
     - Thêm một câu: "chữ RR d, g, j không đọc như d, gi tiếng Việt".
     - Nhờ giáo viên duyệt.
2. **Khung lịch và quest chưa đủ tổng quát để làm khuôn mẫu.**
   - `ScheduleRow.mainLessons` và `category` ghi cứng `'lesson-a' | 'lesson-b'` (dòng 628, 660). Test `h1.test.ts:270` dùng `mainLessons['lesson-b']`.
   - Plan §9 Bước 0(b) và guide D (A11) yêu cầu hỗ trợ ngày 3 bài cho H2 D5.
   - Tiêu đề và skill của side quest ghi cứng "Bật bàn phím Hàn" (dòng 886–887), lặp lại lỗi N1 Major 4.
   - Skill của quest test ghi cứng `ko:hangul` (dòng 877), kể cả ngày có bài `ko:pronunciation`.
   - **Sửa:**
     - `mainLessons` là mảng có thứ tự; category sinh theo vị trí (`lesson-a/b/c`).
     - `SideRow` có `titles` và `skill`.
     - Skill của test lấy từ các bài trong ngày.
3. **Các check nội dung còn lỗ hổng, và đã để lọt một lỗi.**
   - Dòng 703: phương án sai `e` là RR của ㅔ, chữ chưa dạy (vi phạm A4/D13). Test "chỉ dùng chữ đã dạy" (`h1.test.ts:242`) chỉ quét Hangul, nên không bắt được RR.
   - `noAnswerInPrompt` (`authoring-checks.ts:116–117`) bỏ qua mode `romanization`. Một đề lộ RR, ví dụ "`yeou`", sẽ không bị chặn.
   - Không check nào cho câu choice nghe: fallback hoặc prompt không được chứa phương án đúng.
   - **Sửa:**
     - Thay `e` bằng `u` hoặc `eu`.
     - Mở rộng check D13 sang RR trong option và đề (RR đã dạy = RR của các khối đã dạy).
     - `noAnswerInPrompt` kiểm cả mode romanization (token RR trong backtick hoặc đứng riêng) và fallback của câu choice nghe.

## Minor
- **Thông tin sai cho học viên:**
  - Dòng 271: "ba từ đầu tiên" nhưng chỉ liệt kê hai từ.
  - Dòng 855: `ko:reason` ghi "sáu từ", thực tế bài có 2 từ.
  - Dòng 857: "ㄴ ㅁ ㄹ là ba phụ âm gần với âm tiếng Việt" mâu thuẫn với dòng 443 ("ㄹ là âm đặc biệt").
- **Nguyên âm y** (275, 279–280): "i-a", "i-u" dễ bị đọc thành vần tiếng Việt ia [iə], iu [iw], tức là nhấn vào i [Inference]. Nên ghi rõ "i rất ngắn, nhấn vào âm sau". Có thể thêm "ya ≈ gia giọng Nam".
- **Từ "dẹt"** cho ㅓ và ㅕ (297, 375) chưa chính xác: ㅓ không tròn môi nhưng không dẹt như ㅡ. Nên dùng "không tròn" cho ㅓ/ㅕ, "dẹt" chỉ cho ㅡ.
- **ㄹ "gần giữa “r” và “l”"** (443): với người miền Bắc, "r" đọc là [z]. Nên nói rõ "r vỗ, không phải r/d giọng Bắc" [Inference].
- **Gloss 아이 "em bé"** (manifest/hangul.ts:43, h1.ts:362, 409): "em bé" sát nghĩa 아기 hơn, mà 아기 xuất hiện ở H2. Nên để "đứa trẻ, trẻ con".
- **Hướng dẫn bàn phím** (130–135) [Unverified]:
  - Windows: bộ gõ Hàn khởi động ở chế độ Latin, phải bấm Right Alt hoặc 한/영 để chuyển. Hướng dẫn chưa nói.
  - iOS: tên bố cục có thể là "Standard"/"10-Key", không phải "2-Set".
  - macOS: phím đổi bàn phím có thể là phím 🌐/fn.
- **Trộn tiếng Anh vào lời học viên:** "khởi động / warm-up" (702, 706, 710, 875).
- **Schema `ko:listening`:** `speak` dùng regex `^[가-힣]+$` (`extension-schemas.ts:24`), không cho khoảng trắng hay dấu câu. Câu nghe TOPIK sẽ không qua được. Nên nới ra trước TOPIK, hoặc làm luôn trường `stimulus` ở Blocker 2.
- **Manifest:**
  - Đặt tên `manifest/hangul.ts`, plan ghi `manifest/topik.ts`.
  - Chỉ có từ của H1. Plan Bước 0(a) yêu cầu đóng băng từ của Hangul và T1–T4 trước khi soạn.
  - Cần chốt quyền sở hữu từ của H2–H5 trước khi soạn H2.
- **Test có tính lặp lại chính hằng số của tác giả:**
  - `h1.test.ts:470–478` kiểm 25–30 phút, chỉ là cộng lại các ước lượng tác giả tự ghi.
  - `pack.test.ts:179`: test provenance unit H1 bị nới thành kiểm chuỗi `ko:unit:h1` có trong file.
- **Khối lượng học** [Inference]:
  - D1 thêm thời gian cài bàn phím; với người mới hoàn toàn có thể vượt 30 phút.
  - D3 là ngày nặng nhất: 9 phụ âm, 8 từ mới và checkpoint 20 câu.
  - 26/26/30 phút là ước lượng, chưa đo.
- **Ví dụ trong vocab:** của 아버지 là cả dòng ghép "아버지 / 바다" (h1.ts:544–547, vocab.ts:15). Nên có ví dụ riêng cho từng từ.
- **Phương án sai là khối vô nghĩa** (요우, 우요, dòng 313, 319): chấp nhận được ở giai đoạn này (D13), vì mục tiêu là phân biệt ㅕ/ㅛ, ㅠ/ㅛ. Không nên dùng nữa từ H3.
- **Ghi chú chấm điểm:** `ㅇ ㅜ` (jamo cách nhau) bị từ chối, còn `ㅇㅜ` được nhận. Không phải input thật từ IME nên chỉ ghi lại để biết.
- **Thay đổi git ngoài phạm vi:** `tools/literal-check/bin/check-no-language-literals.mjs` đổi mode 644→755. Xác nhận lại là có chủ ý.
- **Slug `h1-consonants-nasal`** chứa cả ㄹ (âm lỏng). Slug lấy từ plan; id đã đóng băng nên giữ nguyên, chỉ ghi lại.

## Bắt buộc sửa trước khi dùng làm khuôn mẫu
Blocker 1 (xếp lại phương án + test phân bố vị trí); Blocker 2 (trường `stimulus` cấp schema + web, hoặc tạm ẩn câu nghe); Major 1, 2, 3; Minor về thông tin sai cho học viên (271, 855, 857) và gloss 아이. Rất nên sửa: nguyên âm y, "dẹt", ㄹ/miền Bắc, bàn phím Windows, regex `speak`, chốt manifest Hangul trước H2.
