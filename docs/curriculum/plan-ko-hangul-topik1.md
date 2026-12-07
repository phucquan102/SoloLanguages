# Kế hoạch nội dung tiếng Hàn: Nền tảng Hangul + TOPIK 1

Kế hoạch ban đầu do Planner (Claude Opus) soạn ngày 2026-11-07; **chủ dự án đã đồng ý 12 quyết định ở cuối tài liệu**. Đây là kế hoạch biên soạn, không phải xác nhận đã có đủ bài hoặc đã được duyệt chuyên môn. Trạng thái hiện tại: chạy `npm run curriculum:audit -w @solo/lang-ko`.
Nhãn: [Unverified] = chưa đối chiếu được với văn bản gốc; [Inference] = suy luận của Planner, cần giáo viên/người bản ngữ xác nhận.

Cập nhật triển khai2026-12-03 ưu tiên hơn các đề xuất lịch sử bên dưới: gợi đọc cho người Việt và mode `vietnamese-reading` theo yêu cầu chủ dự án, RR giữ làm dữ liệu tham chiếu; không ép gõ RR ở bài đã chuyển. Audio hiện tạo file TTS Linh/Yuna trên macOS, có fallback khi thiếu file; đây chưa phải thu âm người thật hoặc chấm phát âm. Đã có canvas tự luyện viết và lưu lượt tập, chưa chấm đúng nét. Lịch ôn yêu cầu đủ hai lượt sau giới thiệu (`truncateAtScheduleEnd=false`). Các bảng hiện trạng ban đầu và12 quyết định cuối tài liệu giữ làm lịch sử; số liệu hiện tại xem audit/STATUS.

Phạm vi: khóa `topik`, stage `ko:stage:hangul` (Nền tảng Hangul) và `ko:stage:topik1` (TOPIK cấp 1).
Tài liệu này không gồm `topik2`…`topik6`; cấp2 đã bắt đầu triển khai theo [lộ trình riêng](plan-ko-topik2.md). Chuẩn bài học, lịch, XP, Daily Test: như `plan-foundation-level1.md` §2–§3, §7 và `authoring-guide.md` mục A.

## 1. Hiện trạng module tại thời điểm lập kế hoạch (lịch sử)

| Thành phần | Tình trạng |
|---|---|
| Stage | `ko:stage:hangul` (order 0, không levelCode) + `ko:stage:topik1..6` |
| Unit | Mỗi stage một stub rỗng (`hangul/u1.ts`, `topik1/u1.ts`…); `canDo: []` |
| Kỹ năng | `vocabulary`, `grammar`, `reading`, `listening`, `speaking`, `writing`, `ko:hangul`, `ko:pronunciation` |
| Chế độ chấm (`ko:answer-mode`) | `hangul` (mặc định, bỏ qua khoảng trắng), `hangul-strict-spacing`, `romanization` (chỉ RR), `jamo` (đúng một chữ cái) |
| Chuẩn hóa | `normalize` ghép jamo thành khối: gõ `ㅎㅏㄴ` = `한` ở chế độ `hangul` |
| Romanization | `romanizeSyllable` chỉ đúng cho **một khối đứng riêng**; không áp biến âm giữa các âm tiết |
| Giọng đọc | `speech.tags = ['ko-KR']`; chưa có extension nghe (zh dùng `zh:listening`) |
| Từ vựng | `vocab: []`, chưa có manifest |
| Kiểm tra | `koCurriculumOptions`: testNovelty, forbiddenPhrases, optionParity, `answerKey` theo mode; `truncateAtScheduleEnd: true` (tạm) |
| Provenance | `authored()` gắn license độc quyền + `review.status: 'ai-draft'` |

Rủi ro đã biết: câu tự gõ có đề hiển thị jamo (`ㄱ + ㅗ = ?`) cho phép chép lại đề vì chuẩn hóa tự ghép (vi phạm A3). Xử lý ở §5, rule D3.

## 2. Mục tiêu can-do

### 2a. Nền tảng Hangul (14 ngày)

Sau stage này người học:
1. Đọc thành tiếng (chậm) mọi khối âm tiết hiện đại, gồm nguyên âm ghép và patchim đơn.
2. Phân biệt khi nghe và khi đọc: ㅓ/ㅗ, ㅡ/ㅜ, bộ ba thường/bật hơi/căng (가/카/까, 다/타/따, 바/파/빠, 자/차/짜, 사/싸).
3. Tách một khối thành chữ cái và ghép chữ cái thành khối; biết vị trí phụ âm theo hướng nguyên âm.
4. Đọc đúng 7 âm patchim đại diện (ㄱ ㄴ ㄷ ㄹ ㅁ ㅂ ㅇ).
5. Áp dụng nối âm (연음), ㅎ yếu/câm trước nguyên âm, và đọc cụm `-ㅂ니다` là [-ㅁ니다].
6. Gõ Hangul bằng bàn phím 2-beolsik (두벌식) hoặc bàn phím Hàn trên điện thoại.
7. Đọc và hiểu ~45 từ cụ thể + 6 câu chào cố định (안녕하세요, 감사합니다…).

### 2b. TOPIK 1 (64 ngày gốc + 4 ngày củng cố)

Đối chiếu ngày 2026-11-27: [NIIED — Test Format and Level](https://www.niied.go.kr/web/NIIED/contents/niiedEng/eng_topikOverview) xác nhận TOPIK I gồm cấp 1–2 với nghe/đọc; TOPIK II gồm cấp 3–6 với nghe/đọc/viết. PBT và IBT có cấu trúc khác nhau. “TOPIK 1” trong kế hoạch này là **cấp 1**, chưa bao trọn TOPIK I. Mốc 64 ngày, 128 bài và lượng từ ở đây là chỉ tiêu nội bộ, không phải định mức chính thức.


Kỳ vọng cấp1: tự giới thiệu, mua sắm, gọi món và hiểu chủ đề quen thuộc. [NIIED2021](https://www.niied.go.kr/convert/preview/1764495560593/index.html) mô tả vốn khoảng800 từ; đây là mô tả năng lực trong tài liệu cũ, không phải danh sách bắt buộc của đề2026. Định dạng đối chiếu ngày2026-12-02 trên [trang NIIED hiện hành](https://www.niied.go.kr/web/NIIED/contents/niiedEng/eng_topikOverview): TOPIK I PBT nghe30/đọc40,100 phút,200 điểm; IBT nghe26/đọc26,70 phút,400 điểm. Cấp1 PBT80–139,IBT121–235. Phần gõ trong app là luyện bổ trợ. Xem [bản rà soát](review-ko-level1-20261202.md) để biết nguồn, giới hạn và khoảng trống. Không quy điểm checkpoint thành điểm TOPIK.

Can-do của stage (tự soạn, không chép descriptor chính thức):
1. Tự giới thiệu: tên, quốc tịch, nghề, tuổi; hỏi lại người khác.
2. Dùng số Hán-Hàn (giá tiền, số điện thoại, ngày tháng, phút) và số thuần Hàn (giờ, tuổi, đếm với lượng từ).
3. Hỏi/nói giờ, thứ, ngày; nói lịch trong ngày.
4. Hỏi đường và vị trí đơn giản; nói đi đâu, ở đâu, làm gì ở đâu.
5. Mua hàng, hỏi giá, gọi món bằng `주세요`.
6. Kể việc đã làm hôm qua (quá khứ `았/었`), nói điều muốn làm (`고 싶다`), phủ định (`안`, `지 않다`).
7. Đọc một đoạn 3–5 câu (tin nhắn, thông báo, bảng giá) và trả lời câu hỏi nội dung.
8. Nghe câu ngắn bằng giọng đọc trình duyệt và chọn thông tin (số, giờ, nơi, món).

Văn phong dạy: **해요체** là chính; `합니다체` dạy dưới dạng cụm cố định (입니다, 감사합니다, 반갑습니다) rồi một bài nhận diện ở T12. Không dạy 반말 trong stage này.

## 3. Nền tảng Hangul — 5 unit, 14 ngày, 29 bài chính

Mỗi bài: Học → Luyện → Hoàn thành; mục tiêu, giải thích Việt, 4–6 ví dụ có `translations.vi` và `transcription` (cách đọc dạng [Hangul] + RR), ≥1 khối lỗi, 6–10 câu (≥2 choice, ≥2 typed). Ngày luyện âm có thể 3 bài (A11).

| Unit · ngày | Bài chính (slug · nội dung) | Từ mới (mẫu) |
|---|---|---|
| **H1 Nguyên âm & khối** · D1 | `h1-vowels-basic` ㅏ ㅓ ㅗ ㅜ ㅡ ㅣ, ㅇ câm ở đầu khối · `h1-block-layout` nguyên âm đứng (아) → phụ âm bên trái; nguyên âm nằm (오) → phụ âm phía trên | – |
| D2 | `h1-vowels-y` ㅑ ㅕ ㅛ ㅠ · `h1-vowel-pairs` nghe/đọc phân biệt ㅓ/ㅗ, ㅡ/ㅜ, ㅕ/ㅛ | 아이, 오이, 우유, 여우, 이유 |
| D3 · checkpoint | `h1-consonants-nasal` ㄴ ㅁ ㄹ (ㄹ đầu ≈ r vỗ) · `h1-consonants-plain` ㄱ ㄷ ㅂ ㅅ ㅈ ㅎ (thường, không bật hơi) | 나무, 어머니, 아버지, 바다, 모자, 고기, 지도, 소리 |
| **H2 Bật hơi & căng** · D4 | `h2-cv-reading` đọc khối CV với 14 phụ âm cơ bản · `h2-first-words` đọc từ, ghép nghĩa | 가수, 두부, 비누, 호수, 라디오, 다리 |
| D5 (3 bài) | `h2-aspirated` ㅋ ㅌ ㅍ ㅊ · `h2-tense` ㄲ ㄸ ㅃ ㅆ ㅉ · `h2-triplets` nghe chọn 가/카/까… | 커피, 코, 토마토, 포도, 차, 기차, 표 |
| D6 · checkpoint | `h2-words` · `h2-review-reading` đọc nhanh dãy khối trộn | 아빠, 오빠, 토끼, 아저씨, 꼬리, 까치 |
| **H3 Nguyên âm ghép** · D7 | `h3-ae-e` ㅐ ㅔ ㅒ ㅖ (ㅐ/ㅔ gần như trùng âm, khác chính tả) · `h3-w-vowels` ㅘ ㅝ ㅙ ㅞ ㅚ ㅟ | 개, 노래, 시계, 세계, 사과, 과자, 뭐, 왜 |
| D8 · checkpoint | `h3-ui` ㅢ: đầu từ [의], sau phụ âm [ㅣ] (희 [히]), sở hữu 의 có thể [에] [Unverified chi tiết] · `h3-words` | 의자, 의사, 회사, 돼지, 가위, 귀, 위 |
| **H4 Patchim** · D9 | `h4-batchim-intro` khối 3 tầng; ㄴ ㅁ ㅇ cuối · `h4-batchim-stops` ㄱ ㄷ ㅂ cuối: chặn, không bật | 산, 방, 밤, 책, 밥, 집 |
| D10 | `h4-batchim-l` ㄹ cuối (lưỡi giữ ở lợi) · `h4-seven-sounds` 7 âm đại diện: ㄲㅋ→[ㄱ], ㅅㅆㅈㅊㅌㅎ→[ㄷ], ㅍ→[ㅂ] | 물, 말, 발, 옷, 꽃, 밖, 앞, 낮, 부엌 |
| D11 · checkpoint | `h4-batchim-words` · `h4-double-batchim` chỉ **nhận diện** 겹받침 qua 없다, 읽다, 앉다, 많다 (choice) | 없다, 많다 (đọc, chưa chia) |
| **H5 Biến âm & đọc câu** · D12 | `h5-liaison` 연음: 한국어 [한구거], 음악 [으막], 옷이 [오시], 꽃이 [꼬치]; ㅇ cuối không nối (고양이) · `h5-h-weak` ㅎ câm trước nguyên âm: 좋아요 [조아요], 괜찮아요 [괜차나요], 많이 [마니] | 음악, 고양이, 한국어 |
| D13 | `h5-nasal-chunks` `-ㅂ니다` → [ㅁ니다]: 합니다 [함니다], 입니다 [임니다] (chỉ cụm này) · `h5-greetings` 안녕하세요, 감사합니다, 죄송합니다, 안녕히 가세요/계세요, 네/아니요 | 6 cụm chào, 네, 아니요 |
| D14 · stage test | `h5-sentence-reading` đọc câu chào/giới thiệu · `h5-dictation` nghe-viết từ đã học | – |

Tổng: 29 bài, ~45 từ + 8 cụm (Hangul sở hữu các id này; TOPIK 1 chỉ ôn lại).

**Biến âm để sau (không kiểm tra ở Hangul):** 경음화 (학교 [학꾜], 식당 [식땅]), 비음화 tổng quát (한국말 [한궁말]), 유음화 (연락 [열락]), 구개음화 (같이 [가치]), 격음화 (축하 [추카], 좋다 [조타]), nối âm với 겹받침 (읽어요 [일거요]). Mỗi biến âm được dạy bằng khối `tip` lần đầu một từ TOPIK 1 cần đến nó; manifest ghi cách đọc chuẩn của từ đó.

**Nhiệm vụ phụ Hangul** (tùy chọn, 10 XP, không chặn Daily Test):

| Slug | Nội dung | Cách hoàn thành |
|---|---|---|
| `side-keyboard-setup` | Thêm bàn phím Hàn trên điện thoại/máy tính (Windows/macOS/iOS/Android) | Tự xác nhận + gõ thử `한` |
| `side-typing-vowels` / `side-typing-consonants` | Bố cục 2-beolsik: phụ âm tay trái, nguyên âm tay phải | Gõ lại từ đã học (chế độ `hangul`) |
| `side-typing-shift` | Shift cho ㄲ ㄸ ㅃ ㅆ ㅉ ㅒ ㅖ | Gõ 아빠, 토끼, 얘기… |
| `side-letter-names` | Tên chữ: 기역, 니은, 디귿, 리을… | Choice |
| `side-stroke-order` | Thứ tự nét viết tay | Tự đối chiếu mẫu, **không chấm** (như C9) |

Lưu ý: bài chính có câu tự gõ Hangul từ D1, nên `h1-vowels-basic` có một khối hướng dẫn ngắn bật bàn phím Hàn; side quest chỉ đào sâu. Xem quyết định 6.

### Mẹo cho người Việt (đưa vào khối `tip`/`mistake`, mọi so sánh âm là [Inference], cần giáo viên xác nhận)

| Điểm | So sánh / lỗi dự kiến |
|---|---|
| ㅓ vs ㅗ | ㅓ gần "ơ" (môi không tròn, miệng mở hơn); ㅗ gần "ô" (môi tròn). RR viết `eo`/`o` dễ gây nhầm → dạy bằng âm và khẩu hình, không bằng RR. |
| ㅡ vs ㅜ | ㅡ gần "ư"; ㅜ gần "u". Lỗi: đọc 으 thành "ư" có thanh, đọc 그 thành "gu". |
| ㅐ/ㅔ | Gần "e"/"ê"; giọng Seoul hiện nay gần như không phân biệt [Unverified] → bài nghe không bắt phân biệt, bài chính tả thì có. |
| ㅘ ㅝ ㅟ ㅚ | ≈ "oa", "uơ", "uy"; ㅚ thường đọc gần "uê" [Unverified]. |
| ㄱ ㄷ ㅂ ㅈ thường | Đầu từ: không bật hơi, nhẹ; giữa hai nguyên âm nghe gần hữu thanh (아기 ≈ "a-ghi"). ㄷ **không** phải "đ" tiếng Việt. |
| Bật hơi ㅋ ㅌ ㅍ ㅊ | ㅌ gần "th" tiếng Việt. ㅋ **không** là "kh", ㅍ **không** là "ph" (kh, ph tiếng Việt là âm xát) → dạy là "k/p + luồng hơi". |
| Căng ㄲ ㄸ ㅃ ㅉ ㅆ | Gần "c/k", "t", "p" đầu từ tiếng Việt (không bật hơi, căng cổ) — mẹo đặt tờ giấy trước miệng: không lay. |
| ㅅ trước ㅣ/ㅑ/ㅕ… | Đọc gần "sh" (시 ≈ "shi"). |
| ㄹ | Đầu/giữa: r vỗ một lần; cuối: "l" giữ lưỡi; ㄹㄹ = l dài (빨리). Lỗi: bỏ ㄹ cuối hoặc đọc thành "n". |
| Patchim | ㄱ ㄷ ㅂ cuối ≈ "-c, -t, -p" tiếng Việt (không bật) — lợi thế; lỗi là bật hơi thêm hoặc thêm nguyên âm ("책" thành "chéc-cư"). |
| Thanh điệu | Tiếng Hàn không có thanh từ vựng; người Việt có xu hướng gán dấu → giữ cao độ phẳng. |
| Đọc từng âm tiết | Không nối âm (한국어 đọc "han-guk-eo") → bài `h5-liaison` và nghe-chọn. |

## 4. TOPIK 1 — 16 unit gốc + T17 củng cố, 68 ngày, 136 bài

Nhịp: mỗi unit 4 ngày × 2 bài = 8 bài; hàng ngày 4 có checkpoint 20 câu thay Daily Test (A11, A13). ~6 từ mới/bài. Mức cấp của từng điểm ngữ pháp là [Inference], đối chiếu khi có nguồn hợp lệ.

| Unit | Chủ đề | Ngữ pháp (theo thứ tự dạy) | Từ mẫu | Từ mới |
|---|---|---|---|---|
| T1 | Chào hỏi, giới thiệu | N이에요/예요 (theo patchim); 저는 + 은/는; 이름이 뭐예요?; 어느 나라 사람이에요? | 저, 이름, 사람, 베트남, 한국, 학생, 선생님, 회사원, 반갑습니다 | 44 |
| T2 | Đồ vật, đây là gì | 이것/그것/저것; 이/가 아니에요; N의; 이/가 + 있어요/없어요 | 책, 가방, 연필, 휴대폰, 우산, 시계(ôn), 누구 | 46 |
| T3 | Số Hán-Hàn | 일…십, 백, 천, 만; 전화번호; 원; 년/월/일 (유월, 시월) | 공, 번, 몇, 생일, 오늘(→T5) | 46 |
| T4 | Số thuần Hàn & lượng từ | 하나…열, 스물…; 한/두/세/네/스무 + 개, 명, 살, 병, 잔, 권 | 개, 명, 살, 몇 개, 사과(ôn) | 48 |
| T5 | Giờ & lịch | 시 (thuần Hàn) + 분 (Hán-Hàn), 반; 요일; N에 (thời gian) | 지금, 오늘, 내일, 어제, 아침, 점심, 저녁, 월요일… | 48 |
| T6 | Nơi chốn & vị trí | N에 가요/와요; N에 있어요; 위/아래/앞/뒤/옆/안; 어디 | 학교, 집(ôn), 은행, 병원, 식당, 화장실, 편의점 | 50 |
| T7 | Động từ hiện tại | V-아요/어요/해요 (해요체); N을/를; N에서 (nơi hành động); bài 띄어쓰기 | 먹다, 마시다, 보다, 공부하다, 일하다, 만나다 | 52 |
| T8 | Mua sắm | 얼마예요?; N 주세요; N하고/와/과; lượng từ trong giá | 시장, 옷, 신발, 비싸다, 싸다, 사다, 팔다 | 50 |
| T9 | Ăn uống | V-고 싶다; 안 V / V-지 않다; 맛있다/맛없다; gọi món | 김치찌개, 비빔밥, 물(ôn), 주스, 메뉴, 맵다(nhận diện) | 52 |
| T10 | Một ngày của tôi | V-고 (rồi); N부터 N까지; tần suất 매일, 자주, 가끔 | 일어나다, 자다, 씻다, 출근하다, 운동하다 | 50 |
| T11 | Hôm qua & cuối tuần | V-았/었/했어요; 지난주, 주말; 도 | 주말, 친구, 영화, 쇼핑하다, 청소하다 | 50 |
| T12 | Gia đình | 가족 từ; 은/는 đối lập vs 이/가; nhận diện kính ngữ (계세요, 드세요) và 합니다체 | 가족, 할머니, 형, 누나, 언니, 동생, 부모님 | 52 |
| T13 | Thời tiết & mùa | bất quy tắc ㅂ (춥다 → 추워요), ㅡ (바쁘다 → 바빠요); V-지만 | 날씨, 봄, 여름, 덥다, 춥다, 비, 눈 | 52 |
| T14 | Sở thích & hẹn | N을/를 좋아하다; V-(으)러 가다; V-(으)ㄹ까요? | 취미, 노래(ôn), 수영, 등산, 같이, 시간 | 52 |
| T15 | Đi lại & đường | N(으)로 (phương tiện/hướng); 에서…까지; V-(으)세요 (đề nghị lịch sự); 걸리다 | 버스, 지하철, 택시, 역, 오른쪽, 왼쪽, 걸어서 | 50 |
| T16 | Ôn nghe hiểu & đọc dữ kiện | Ôn toàn stage; nghe chọn phản hồi/chi tiết, đọc thông báo/lịch/đường/tin nhắn; bài gõ bổ trợ, chưa là đề mô phỏng đầy đủ | ôn từ đã có (kế hoạch ban đầu18 từ) | 18 |
| T17 | Củng cố sinh hoạt và nhờ giúp | Mở/đóng, bật/tắt, dễ/khó; V-(으)ㄹ 수 있다/없다; V-아/어 주세요 | 열다, 닫다, 켜다, 끄다, 쉽다, 어렵다, 방법… | 14 |
| T18 | Lý do và dự định | -아/어서, 그래서, -(으)ㄹ 거예요; giữ kế hoạch khác quá khứ | 피곤하다, 배고프다, 내년, 보내다, 돌려주다… | 24 |
| T19 | Đọc thông tin sinh hoạt | Thông báo, địa chỉ/liên hệ, mô tả, yêu cầu bài tập, N이/가 필요해요 | 안내, 공지, 연락처, 무겁다, 정답… | 36 |
| T20 | Chuẩn bị và đề luyện tổng hợp | Hai bài chuẩn bị; đề tự soạn 30 nghe/40 đọc, 40/60 phút | Ôn, không thêm từ | 0 |
| T21 | Người nhận, ý định, lời rủ, bất khả | 에게/한테/께; -(으)려고 하다; -(으)ㅂ시다; 못 / -지 못하다 | Ôn từ cũ, không thêm từ | 0 |
| T22 | Điện thoại, tin nhắn và mở rộng sơ cấp | -(으)ㄹ래요; -겠- ý chí; V-기 / V-는 것 | 여보세요, 통화, 메시지, 남기다, 끊다… | 12 |

Cập nhật biên soạn 2026-12-02: T12 đã có 8 bài/4 buổi, 46 từ mới riêng biệt; tái sử dụng 아버지, 어머니, 오빠, 아이 từ Hangul, không tạo ID trùng hoặc tính lại thành từ mới. Các số trong bảng là mục tiêu kế hoạch, không phải kiểm kê bản đang chạy.
Cập nhật T13 cùng ngày: 8 bài/4 buổi, 48 từ mới; tái dùng 꽃, 우산, 장갑, 목도리 từ các bài trước. 도 chỉ đơn vị nhiệt độ được dạy như mẫu đếm, tách khỏi tiểu từ 도 nghĩa cũng, không tạo thêm ID từ vựng đồng hình.
Cập nhật T14 cùng ngày: 8 bài/4 buổi, 40 từ mới; tái dùng 12 từ đã có thay vì tạo ID trùng. Mẫu sở thích, mục đích di chuyển, lời rủ và đọc lịch hẹn đã có; bài tự viết nhận các thứ tự câu tương đương được soạn tường minh, bài nghe giữ đúng câu phát.
Cập nhật T15 cùng ngày: 8 bài/4 buổi, 43 từ mới và 9 từ đã có trong nhóm 52 từ chủ đề. Có phương tiện/hướng, điểm đầu–cuối, thời lượng, ga/lối ra, yêu cầu, sang đường, đổi tuyến và đọc sơ đồ. Lời yêu cầu được gắn speech act riêng: 타십시오 được nhận thay 타세요 khi tự viết, còn 타십니다 là mô tả và không được nhận thay lời yêu cầu. Bài nghe giữ đúng câu phát. Tại thời điểm hoàn tấtT15, cấp1 có120/128 bài,60/64 buổi và651 từ.

Cập nhật T16 cùng ngày: 8 bài/4 buổi ngày61–64, không thêm từ mới để tập trung ôn truy hồi thay cho mục tiêu18 từ ban đầu. Có80 câu luyện/50 câu kiểm tra,11 câu nghe hiểu chọn phản hồi hoặc chi tiết bên cạnh8 câu nghe gõ. Cấp1 đạt128/128 bài,64/64 buổi,651 từ; H1–H5 cộng T1–T16 là157 bài/78 buổi/728 mục. Đủ số bài chưa đủ từ vựng/can-do hoặc toàn sơ cấp. Chính sách kiểm kê yêu cầu đủ hai lượt tái dùng cho mọi từ, không cắt ở cuối lịch.

Cập nhật T17 cùng ngày: mở rộng kế hoạch bằng chặng củng cố8 bài/4 buổi ngày65–68, sau128 bài gốc. Chỉ bốn bài đầu giới thiệu14 từ mới; bốn bài sau ôn, mỗi từ có lượt dùng thật ở cả ngày67 và68. Có80 câu luyện/50 câu kiểm tra,6 câu nghe hiểu và8 nghe gõ. Cấp1 có136 bài/68 buổi/665 mục; toàn tiếngHàn165 bài/82 buổi/742 mục. Không đổi ID hoặc nội dung sở hữu của các từ ở bài cũ.

Cập nhật T18–T20 ngày2026-12-02: thêm18 bài/9 buổi sauT17. T18/T19 mỗi chặng8 bài/4 buổi; chỉ bốn bài đầu giới thiệu từ và tất cả từ được dùng lại ở hai ngày sau. T20 có hai bài chuẩn bị ở ngày77, sau đó đề tự luyện100 phút; buổi này dài hơn buổi học thường và cần chủ động sắp thời gian. Hiện cấp1 có154 bài/77 buổi/725 mục; cả Hangul là183 bài/91 buổi/802 mục. Đây là số mục nội bộ, không khẳng định đủ vốn từ/can-do để thi. Đề T20 có bốn phương án, giữ đáp án trong phiên, khóa phần khi chuyển/hết giờ, chấm trọng số quaBE; mốc ôn80/200. Từ2026-12-03 đã có chọn tranh và ma trận kỹ năng; chưa kiểm định độ khó bằng dữ liệu học viên hoặc mô phỏng IBT. Trọng số từng câu tự phân bổ, không phải sao chép đề chính thức. Đồng hồ không đượcBE giám sát; tải lại/quay lại trong cùng tab khôi phục đáp án và thời hạn gốc, đóng tab/xóa dữ liệu có thể mất nháp. Kết quả online chỉ hiện sau xác nhậnBE, lỗi lưu yêu cầu tải lại tiến độ và không tự gửi lại mutation. Progress lưu số đúng/tổng/đạt cùng điểm có trọng số gần nhất/tốt nhất, không lưu toàn bộ bản bài làm; giữ version1 và tương thích dữ liệu cũ.

Cập nhật T21–T22 ngày2026-12-03: thêm16 bài ở ngày78–85; cấp1 hiện170 bài/85 buổi/737 mục, cả Hangul199 bài/99 buổi/814 mục. T21 ôn từ đã có; T22 chỉ giới thiệu12 từ ở ngày82, mỗi từ được dùng lại thật ở cả ngày84 và85. Mỗi chặng80 câu luyện/50 câu kiểm tra; hai câu tập khoảng cách giữ nguyên tiêu chuẩn strict. Phân biệt 께 với 께서, lời rủ với câu trần thuật, 못 với 안, nghe gõ với tự viết có biến thể. Lựa chọn/cam kết/danh từ hóa là phần mở rộng sơ cấp, không đồng nhất “Sơ cấp1” trong sách với danh mục thi cấp1. ĐềT20 ở ngày77 vẫn ôn phần đã học trước đó; checkpointT22 kiểm các mẫu mới. `curriculum:standards` kiểm tám điểm đối chiếu và các kiểu câu đề, chưa đo năng lực học viên.

Đích vốn từ ban đầu khoảng760 mục riêng cấp1 là tham khảo biên soạn, không phải kiểm kê hiện tại hoặc định mức chính thức. Các chặng củng cố bổ sung theo khoảng trống thực tế, không thêm từ chỉ để đủ tổng (quyết định4).

### Quyền sở hữu từ (frozen manifest như EN/ZH)

- **Bước 0**: tạo `languages/ko/src/content/manifest/topik.ts` trước khi soạn unit. Mỗi dòng: `id`, `hangul`, `romanization` (RR của cả từ, tự soạn theo quy tắc RR, có biến âm), `pronunciation` (cách đọc chuẩn dạng [Hangul], chỉ khi khác chữ viết), `pos`, `gloss.vi`, `origin` (`sino` / `native` / `loan` / `mixed`), `hanViet?` (chỉ cho từ Hán-Hàn, ví dụ 학생 → "học sinh"), `unitId`, `lessonSlug`.
- Id: `ko:vocab:<rr-slug>`, đồng âm thêm hậu tố nghĩa (`ko:vocab:bae-pear`, `ko:vocab:cha-tea` / `cha-car`). Mỗi id chỉ có **một** unit sở hữu; unit sau chỉ ôn qua `reviewVocabIds`.
- Động/tính từ lưu dạng từ điển (먹다); dạng chia (먹어요) ánh xạ về id đó. Tiểu từ và đuôi câu là điểm ngữ pháp (mục tiêu bài), không phải id từ vựng.
- Manifest đóng băng sau khi duyệt; sửa chỉ qua quyết định của Planner/chủ dự án (bài học từ F2: không đổi manifest để vá unit).
- Test manifest: id duy nhất; mọi `hangul` là khối hợp lệ; `romanization` khớp `romanization` mode; từ có `pronunciation` phải có tip ở bài sở hữu; tổng số từ/unit khớp bảng trên ±10%.

## 5. Dạng câu hỏi, chế độ chấm và nghe

### 5a. Theo stage

| Dạng | Stage | Mode | Ví dụ |
|---|---|---|---|
| Nhận diện chữ | Hangul | choice | "Chữ nào đọc gần 'ư'?" → ㅡ / ㅜ / ㅓ |
| Ghép khối (có jamo trong đề) | Hangul | **choice** | "ㄱ + ㅗ tạo thành khối nào?" → 고 / 거 / 구 |
| Tách khối | Hangul | `jamo` | "Patchim của 밥 là chữ nào?" → ㅂ |
| Từ cách đọc → chữ | Hangul H1–H2 | `hangul` | "Gõ bằng Hangul khối đọc là `kka`" → 까 (đề chỉ có RR, không có jamo) |
| Chữ → RR (kiểm tra đọc) | Hangul H1–H2 | `romanization` | "Gõ RR của 나무" → `namu` |
| Cách đọc khi biến âm | Hangul H5, TOPIK | choice | "한국어 đọc là?" → [한구거] / [한국어] / [항구거] |
| Nghe → gõ | cả hai | `hangul` | [TTS: 바다] "Nghe và gõ bằng Hangul" → 바다 |
| Nghe → chọn | cả hai | choice | [TTS: 오천 원이에요] → 5.000 won / 500 won / 50.000 won |
| Chọn tiểu từ | TOPIK | choice | "저___ 학생이에요." → 는 / 은 / 가 |
| Chia động từ | TOPIK | `hangul` | "먹다 → 해요체 hiện tại" → 먹어요 |
| Dịch Việt → Hàn | TOPIK | `hangul` | "Tôi là người Việt Nam." → 저는 베트남 사람이에요 (nhận thêm `저는 베트남 사람입니다` nếu đề không yêu cầu 해요체) |
| Số ra chữ | TOPIK T3–T5 | `hangul` | "Viết bằng chữ: 3:30" → 세 시 삼십 분 / 세 시 반 |
| Khoảng cách từ | TOPIK T7 (1 bài) + checkpoint | `hangul-strict-spacing` | "Gõ đúng khoảng cách: Tôi đi đến trường." → 학교에 가요 (từ chối `학교 에 가요`) |
| Đọc hiểu đoạn ngắn | TOPIK | choice | Tin nhắn 3 câu → "Mấy giờ họ gặp nhau?" |

### 5b. Nghe bằng giọng đọc trình duyệt (ko-KR) — fallback bắt buộc

- Mỗi câu nghe có stimulus chỉ phát qua TTS, transcript ẩn đến khi nộp (A10). Đề xuất extension `ko:listening` {`speak`: chuỗi Hangul, `voice: 'browser-tts'`, `fallback`: câu thay thế} — hoặc trường `stimulus` cấp schema nếu đã làm theo review N1 Major 5. **Thay đổi module**: schema + validator + test.
- **Fallback bắt buộc**: nếu thiết bị không có giọng ko-KR (có hay không trên máy học viên: [Unverified]), UI dùng câu fallback cùng mục tiêu, không phụ thuộc âm thanh: Hangul stage dùng RR làm kích thích ("Gõ Hangul cho `bada`"); TOPIK dùng câu đọc hiểu cùng dữ kiện. Fallback cũng phải mới so với phần luyện (A13). Test chặn câu nghe thiếu fallback.
- Không phát jamo đứng riêng: TTS có thể đọc ㄱ thành tên chữ "기역" thay vì âm [Inference, dựa trên hành vi thường gặp của TTS] → luôn phát khối âm tiết (가, 아).
- Daily Test: ≤3/10 câu nghe; checkpoint ≤6/20.

### 5c. Không đánh giá

Nói/phát âm (không có ASR; shadowing chỉ là side quest tự đánh giá), viết tay/thứ tự nét (tự đối chiếu, không chấm), viết đoạn văn, dự đoán điểm TOPIK chính thức.

## 6. Đề xuất mục D cho `authoring-guide.md` (tiếng Hàn)

Áp dụng toàn bộ A1–A16. Nhấn mạnh: A3 (không chép jamo từ đề), A4 (tiểu từ/đuôi chưa dạy không xuất hiện trong option), A10 (TTS), A11 (ngày 3 bài ở D5 Hangul), A13 (`answerKey` của ko đã theo mode), A16 (bỏ `truncateAtScheduleEnd` khi stage topik1 hoàn chỉnh).

- **D1 — Mode lưu trong `extensions['ko:answer-mode']`.** Mọi câu typed ghi mode tường minh. `romanization` chỉ ở Hangul H1–H2 và chỉ khi mục tiêu là đọc chữ; không bao giờ là đáp án thay thế cho câu cần Hangul. `jamo` chỉ cho đáp án một chữ cái.
- **D2 — 띄어쓰기.** Mặc định bỏ qua khoảng trắng (`hangul`). `hangul-strict-spacing` chỉ dùng khi mục tiêu bài là khoảng cách (tiểu từ dính danh từ, 하다 dính danh từ Hán-Hàn…) và đề phải nói rõ "gõ đúng khoảng cách". Đáp án mẫu luôn viết đúng chuẩn 띄어쓰기.
- **D3 — Jamo vs khối.** Câu typed **không** được hiển thị chuỗi jamo mà khi ghép lại ra đáp án (vì `normalize` tự ghép). Ghép khối → choice, nghe → gõ, hoặc RR → gõ. Tách khối → `jamo` (một chữ) hoặc choice. Thêm authoring check `noJamoCopy`: với mọi câu typed Hangul, `composeJamo(jamo trong prompt)` không chứa đáp án. Nếu cần câu "tách 한 thành ㅎㅏㄴ", phải thêm mode mới `jamo-sequence` (không ghép) — thay đổi module, xem quyết định 7.
- **D4 — Romanization chỉ là nạng.** Chỉ RR (Revised Romanization). Hiện dưới từ mới ở H1–H2; từ H3 ẩn mặc định, bấm để xem; TOPIK 1 không hiện trong đề. Không dùng `romanizeSyllables` để sinh RR của từ (không có biến âm); RR từ lấy từ manifest. Lời giải chỉ rõ RR ≠ cách đọc tiếng Việt (`eo` là ㅓ, không phải "e-o").
- **D5 — Chính tả vs cách đọc.** Đáp án typed luôn là chính tả chuẩn (한국어), không phải cách đọc [한구거]. Cách đọc ghi trong ngoặc vuông bằng Hangul; câu hỏi về cách đọc dùng choice. Chỉ kiểm tra biến âm đã dạy; biến âm chưa dạy chỉ xuất hiện trong ví dụ có `transcription`.
- **D6 — Nghe.** Như §5b: TTS ko-KR, transcript ẩn, fallback bắt buộc, chỉ phát khối/câu, kiểm tra thủ công giọng đọc cho số và biến âm.
- **D7 — Văn phong.** Câu mẫu dùng 해요체; 합니다체 chỉ ở cụm đã dạy. Câu dịch Việt → Hàn nêu rõ văn phong nếu chỉ nhận một dạng; nếu không, khai báo cả hai.
- **D8 — Tiểu từ theo patchim.** 은/는, 이/가, 을/를, 이에요/예요, (으)로 phải đúng biến thể; không nhận biến thể sai. Distractor dùng biến thể sai chỉ khi mục tiêu là quy tắc chọn biến thể.
- **D9 — Số.** Đề nêu rõ hệ số cần dùng. Câu đo đọc số yêu cầu chữ Hàn; câu khác có thể nhận chữ số + lượng từ (`3시`) nếu khai báo. Khai báo dạng rút gọn (한/두/세/네/스무) và bất quy tắc (유월, 시월).
- **D10 — Hán-Việt là gợi nhớ, cần kiểm chứng.** Như C10: chỉ ghi `hanViet` khi người duyệt xác nhận; không suy nghĩa tiếng Hàn từ âm Hán-Việt; không dạy Hanja.
- **D11 — Dấu câu.** Dấu cuối `. ? ! ~` và dấu phẩy tùy chọn (đã có trong `hangulKey`); `。` gộp thành `.`.
- **D12 — Viết tay, gõ phím là side quest.** Như C9.

## 7. Lịch và thời lượng (ước tính, chưa đo)

| Phần | Unit | Ngày | Bài chính | Phút/ngày [ước tính] |
|---|---|---|---|---|
| Hangul H1 | 1 | 3 | 6 | 2×10 bài + 6 test ≈ 26 |
| Hangul H2 | 1 | 3 | 7 | D5: 3×8 + 6 ≈ 30 |
| Hangul H3 | 1 | 2 | 4 | ≈ 26 |
| Hangul H4 | 1 | 3 | 6 | ≈ 26 |
| Hangul H5 | 1 | 3 | 6 | ≈ 26–28 (D14 stage test 20 câu ≈ 10) |
| **Tổng Hangul** | 5 | **14** | 29 | |
| TOPIK 1 T1–T16 gốc | 16 | 4/unit = **64** | 128 | 2×11 + 6 ≈ 28; ngày checkpoint ≈ 32 |
| Củng cố T17 | 1 | **4** | 8 | Hai buổi giới thiệu + hai buổi ôn |
| Củng cố T18–T19 | 2 | **8** | 16 | Mỗi chặng hai buổi giới thiệu + hai buổi ôn |
| T20 chuẩn bị + đề | 1 | **1** | 2 | ≈20 phút chuẩn bị +100 phút đề, có thể học chuẩn bị trước |
| Củng cố T21–T22 | 2 | **8** | 16 | T21 ôn; T22 giới thiệu ngày đầu rồi luyện/ôn |
| **Tổng** | 27 | **99 buổi** | 199 | |

Daily Test: ngày 2 bài 4/3/3 (10 câu, ≥3 typed). Ngày 3 bài (H2 D5): 3/3/2 cho ba bài + 2 câu ôn. Checkpoint 20 câu: 80% unit hiện tại + 20% unit trước (H1 dùng 100% nội dung đã học). Stage test Hangul (D14) phủ cả 5 unit. Ôn D-1/D-3/D-7; ngày 1 là warm-up. XP 10/20/10/30, lặp 0; Daily Test đạt 85%.

## 8. Nguồn và giấy phép

- Toàn bộ bài, ví dụ, câu hỏi, gloss Việt, mẹo: **tự soạn**, `LicenseRef-SoloLanguages-Proprietary`, `© SoloLanguages. All rights reserved.` (HANDOFF, quyết định O1; đã có trong `provenance.ts`).
- Không chép giáo trình (Sejong, Seoul National Univ., Yonsei…), không chép đề TOPIK đã công bố; đề mẫu T16 tự soạn theo định dạng.
- Danh sách từ: tự chọn. Có thể **đối chiếu** với 국립국어원 "한국어 학습용 어휘 목록" (공공누리 제1유형, yêu cầu ghi nguồn; xem `learning-data-sources.md` §1.5, §2.3). Nếu chỉ dùng để kiểm tra độ phủ: ghi trong comment manifest. Nếu nhập bất kỳ trường nào: ghi nguồn theo KOGL và lưu tách. Ba cấp A/B/C của danh sách này không tương ứng TOPIK [Inference].
- **Tránh**: danh sách "TOPIK word list" không chính thức trên mạng (không có danh sách chính thức — [Unverified]); krdict (license chưa thống nhất, file âm thanh không được phân phối lại theo nguồn 2019); dữ liệu Wiktionary/Kaikki (CC BY-SA) trừ khi lưu tách.
- Âm thanh hiện tại: file TTS tạo bằng giọng Linh/Yuna trên macOS qua `npm run audio -w @solo/lang-ko`, được Git ignore; cần tạo trước build có audio. Không gọi đây là thu âm người bản ngữ đã duyệt. Nguồn Common Voice là phương án chưa triển khai, không đưa file nguồn ngoài vào repo.
- Mọi nguồn ngoài mới phải được thêm vào `learning-data-sources.md` kèm license trước khi dùng.

## 9. Quy trình soạn và duyệt

**Bước 0 (một luồng):** (a) manifest `topik.ts` cho Hangul + T1–T4, duyệt riêng; (b) thay đổi module: extension `ko:listening` có fallback, check `noJamoCopy`, (tùy quyết định 7) mode `jamo-sequence`, khung `schedule` hỗ trợ ngày 3 bài, `koCurriculumOptions` có `taughtVocabulary` + `optionVocabIds`; (c) thêm mục D vào `authoring-guide.md`.

**Pilot trước:** soạn **H1** (3 ngày, 6 bài) làm khuôn mẫu → test xanh → review độc lập (model khác, có probe `gradeAnswer` trên input thật: `ㅎㅏㄴ`, `한`, `han`, ㅓ/ㅗ, spacing) → sửa → chủ dự án xem → native review. Sau khi H1 đạt, soạn H2–H5. TOPIK 1 có pilot riêng: **T1** (nặng từ vựng + ngữ pháp, khác Hangul) qua cùng vòng duyệt rồi mới soạn T2–T16, mỗi unit một file, mỗi luồng một file.

**Cập nhật chính sách theo chủ dự án 2026-11-27:** không bắt buộc giáo viên/người bản ngữ duyệt. Soạn → kiểm thử → AI kiểm tra tiếng Hàn/tiếng Việt và đối chiếu nguồn chính thống → sửa → ghi kết quả duyệt. Dùng model mạnh cho các điểm ngữ pháp/chấm đáp án khó, tránh gọi lại cho phần đã kiểm tra. `reviewerRoles` phải ghi đúng AI hoặc nguồn đã dùng; không gán nhãn người thật hay `native-reviewed` khi chưa có. Giữ `ai-draft` cho đến khi có kết quả duyệt cụ thể của bản ghi. Phát hành toàn khóa vẫn cần đủ nội dung và mọi bản ghi trong phạm vi phát hành được duyệt. Các yêu cầu native review ở bản kế hoạch cũ dưới đây đã được thay thế bởi chính sách này.

**Rủi ro AI soạn tiếng Hàn và cách chặn:**

| Rủi ro | Cách xử lý |
|---|---|
| Sai cách đọc biến âm, sai RR của từ | `pronunciation`/`romanization` trong manifest; native review; test khớp mode |
| Chọn sai biến thể tiểu từ | Test tự động: patchim của từ trước ↔ biến thể (은/는, 이/가, 을/를, 이에요/예요) |
| Chép jamo từ đề | Check `noJamoCopy` (D3) |
| Câu không tự nhiên, sai văn phong | Native review; D7 |
| So sánh âm Việt–Hàn sai | Gắn [Inference] trong comment tác giả (không lộ cho học viên, A15) đến khi giáo viên xác nhận |
| Hán-Việt sai | D10 |
| Sai thông tin kỳ thi TOPIK | Đối chiếu `topik.go.kr` trước T16 |

## 10. Quyết định cần chủ dự án chốt

**Đã chốt (2026-11-07):** chủ dự án đồng ý cả 12 đề xuất dưới đây. Riêng mục 6: dùng bàn phím Hàn của thiết bị. Riêng mục 11: cho phép chủ dự án học trước nội dung `ai-draft`, có nhãn "Bản nháp" trong app.

1. **Romanization hiển thị?** Đề xuất: hiện dưới từ mới ở H1–H2; ẩn mặc định (bấm để xem) từ H3; không hiện trong đề TOPIK 1; chỉ RR.
2. **Chính sách khoảng cách (띄어쓰기)?** Đề xuất: mặc định bỏ qua; chấm chặt chỉ ở một bài T7 và câu checkpoint gắn với bài đó.
3. **Văn phong dạy trước?** Đề xuất: 해요체; 합니다체 chỉ dạng cụm cố định, nhận diện ở T12; không dạy 반말 trong TOPIK 1.
4. **Mục tiêu từ vựng TOPIK 1 ~800 mục (≈760 + ~50 Hangul)?** Đề xuất: đồng ý, chia hai đợt: đợt A T1–T8 (~390 từ, 32 ngày) soạn và duyệt trước; đợt B T9–T16 sau.
5. **Độ dài Hangul 14 ngày, có một ngày 3 bài (H2 D5)?** Đề xuất: đồng ý; nếu đo thực tế > 30 phút thì tách thành 15 ngày.
6. **Bàn phím:** bắt buộc bàn phím Hàn của thiết bị từ ngày 1 (hướng dẫn trong bài đầu + side quest), hay làm bàn phím Hangul trên màn hình trong app? Đề xuất: bàn phím thiết bị trước; bàn phím trên màn hình là việc UI sau (chuẩn hóa ghép jamo đã sẵn sàng cho nó).
7. **Chấm câu ghép/tách khối:** Đề xuất: ghép khối dùng choice/nghe/RR + check `noJamoCopy`; **chưa** thêm mode `jamo-sequence`, chỉ thêm nếu pilot H1 cho thấy cần câu gõ tách cả khối.
8. **Fallback nghe khi thiếu giọng ko-KR:** Đề xuất: câu thay thế cùng mục tiêu (RR ở Hangul, đọc hiểu ở TOPIK), bắt buộc cho mọi câu nghe; ≤3/10 câu nghe trong Daily Test.
9. **Gợi ý Hán-Việt cho từ Hán-Hàn?** Đề xuất: có, dạng `tip`/ghi chú từ, không kiểm tra, chỉ hiện sau khi người duyệt xác nhận.
10. **Người duyệt bản ngữ Hàn và biên tập Việt là ai, thời gian?** Đến lúc có: mọi bản ghi giữ `ai-draft`.
11. **Chủ dự án muốn học ngay:** cho phép chế độ xem trước nội bộ (chỉ tài khoản chủ dự án) với nội dung `ai-draft` đã qua test + review AI, không phát hành? Đề xuất: có, kèm ghi chú lỗi để đưa vào vòng native review.
12. **Đối chiếu danh sách 국립국어원 (KOGL Type 1)?** Đề xuất: chỉ dùng để kiểm tra độ phủ, không nhập dữ liệu; nếu nhập thì ghi nguồn và lưu tách.
