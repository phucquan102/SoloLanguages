# Trạng thái dự án — 2026-12-08

## Yêu cầu và giới hạn

- Tập trung tiếng Hàn; người dùng cho phép2 agent soạn/review độc lập, AI tự đối chiếu nguồn, không bắt buộc người bản ngữ. Tiết kiệm token: đọc file này rồi đúng file cần sửa; tránh dump toàn HANDOFF/manifest/unit cũ.
- Giữ BE/FE, ID và tiến độ cũ; không reset dữ liệu/dừng server. Người dùng hiện đã yêu cầu deploy Free cho1–2 người, cho phép dùng repo phucquan102/SoloLanguages. Giữ main, dùng nhánh codex/render-free; không tạo gói trả phí. Repo còn nhiều thay đổi từ trước, phải giữ nguyên.
- Gợi đọc Việt thay RR; có gõ Hangul, canvas viết và audio. Chưa tự chấm phát âm/nét viết. Nội dung ai-draft/releasefalse; test xanh không chứng minh được duyệt hoặc đạt điểm thi thật.

## Ưu tiên hiện tại: deploy miễn phí

- User chọn Render Free + Neon Free và muốn kết nối hai tài khoản để agent triển khai. GitHub xác thực qua credential helper của máy đã kiểm được quyền push; origin=https://github.com/phucquan102/SoloLanguages.git, public. Đã đẩy snapshot f51fa403d547 lên codex/render-free, giữ main và branch/index gốc feat/language-sdk. Lịch sử local khác main, snapshot dùng tree hiện tại với parent origin/main; không merge/rewrite main.
- Dockerfile.web + render.yaml (planfree, Singapore, health/health không truy vấnDB), WEB_ROOT phục vụFE+/api cùngorigin, cookie antoàn. start:render migration trướcserver chỉcho1instance. CORS tựlấyRENDER_EXTERNAL_URL; khôngnớiSameSite. KhôngcopyDB/tài khoảnlocallêncloud.
- deploy/audio.json thamchiếu release audio-32410e5ba85a/speech.tar,4907 file/193849856byte, SHA256 đầyđủtrongmanifest. Archiveởartifacts/deploy/(ignored). Nodeuploadđầu bịtimeout240s; đangdùngcurlupload cótiếnđộvàgiữlocalcopy. Chỉxóaincompleteasset0bytecủachínhlầnuploadnày nếu cần. Build kiểmSHA,size,count/path/link trướcrestore; thiếuasset thìdừng. Chờassetuploadedxong rồi pushworkflowRenderimage đểverifyLinux, tạo dịchvụRender sau.
- Kết nốiRender/Neon chưa đượcxácnhận; đã gửiđềnghịlạitheoyêucầukếtnốicủauser. KhôngdùngAPIkeys trongchat. [Hướngdẫndeploy](deploy-render-free.md) cólinkRender vàbướcNeon. Fullcheck4640 test/173file gồm9PGqua; API37test vàaudio6testqua, buildFEcóaudioqua, smokeproduction-shapedmigrations/SPA/cookie/audio206/origin guard qua (DBtest, accountQAđãdọn). RenderYAMLquaofficialJSONschema. Dockerdaemonlocaltắt; Linuximagechưaxácminhởmốcnày. Logs/private/tmp/solo-render-*.

## Nội dung hiện có

- **Hàn287 bài/143 buổi/948 mục từ.** Hangul H1–H5:29/14/77; cấp1 T1–T22:170/85/737; cấp2:11/16 chặng,88 bài/44 buổi/134 mục mới. Sơ cấp cấp1–2:258/129/871. Cấp3–6 chưa có bài; còn5 chặng cấp2.
- Cấp2 thuộc TOPIK I, không phải TOPIK II. [Plan cấp2](curriculum/plan-ko-topik2.md) tổng hợp SNU/Sejong/NIKL/KRdict, dự kiến16 chặng/128 bài/64 buổi; không coi số bài là chứng chỉ. Mỗi chặng8 bài/4 buổi/80 luyện/50 kiểm tra; từ mới ngày đầu phải dùng thật cả hai ngày cuối. Daily10 câu4/3/3, checkpoint20 câu4/4/12, đạt85% chính sách app. Không buộc đợi ngày lịch mới để học tiếp.
- Chặng11 ngày41–44: V/A-(으)ㄹ 때, V-는 동안/N 동안; lúc/tình huống không mặc định tương lai, khoảng không tự nghĩa mọi hành động liên tục. Tuyến/thời lượng giả định: đi qua trường nhưng không dừng; chờ10 phút khác vận hành dự kiến30 phút. Minsu dự kiến đến10h50 nhưng thực tế11h từ10h20; Jieun còn chưa lên xe, Sujin có việc trong khoảng chờ. Giữ kế hoạch/cam kết khác đã làm.
- [Review cấp1](curriculum/review-ko-level1-20261202.md): T20 đề tự soạn30 nghe/40 đọc,40/60 phút,200 điểm, BE chấm/lưu DB. Chưa có đề70 câu độc lập thứhai hoặc pilot người học (0/unmeasured). PDF Sơ cấp1 của người dùng378 trang chỉ đối chiếu chọn lọc trang đã ghi, chưa đọc toàn sách/CD; giữ ngoài repo, không dùng như toàn giáo trình cấp2.

## Quy tắc biên soạn

- Builder cấp2 chung cấu trúc cấp1; prefix s2u1–s2u11, ngày theo stage. Khai từ/dạng chia đúng unit/lesson trước khi dùng; không đổi ngược ownership/whitelist từ lạ. Narration Việt chia theo câu60–150s; fallback nghe VI-only, dictation giữ lời phát. Chỉ chấm spacing nghiêm khi đề yêu cầu.
- `sentenceVocabulary` chỉ nhận ID Hangul/cấp1; cấp2 truyền ID đã dạy. Giữ 길+이 khác 길이; N보다 có ID chuẩn so sánh từunit6. Source mới authoredAt12-07 chounit11, giữ mốc cũ (1–6:12-03,7:12-04,8:12-05,9–10:12-06). 으 trong notation -(으)ㄹ 때 khai như mảnh ngữ pháp từindex2, không là từ mới.
- `prepareReleaseGate` dùng một snapshot cho nhiều stage, không cache qua lượt sửa. Hygiene memo locale-key chỉ trong cùng audit; hồi quy mixed-map/markup vẫn qua. Timeout5s/workers3 giữ nguyên.

## Nháp và bộ gõ

- Bài thường và Daily Test lưu localStorage theo account/local,language/course vàquest/lesson hoặctest. Giữ input/câu/seed; dựng đúng-sai qua grader hiện tại, fingerprint đổi thì bỏ nháp cũ có báo. Bài thường giữ mistakes/scroll; xem lại lý thuyết rồi luyện tiếp không về câu1. Daily giữ câu2 khi reload, feedback chờ không đếm hai lần; online marker pending trướcPOST, không tự gửi lại, bỏ nháp cần xác nhận. Chưa sync nháp nhiều thiết bị; xóa dữ liệu trình duyệt có thể mất.
- Đề70 câu dùng sessionStorage cùng tab, giữ deadline, pending không replay. Chưa có BE session/idempotency/timer; completion lỗi mạng của bài thường chưa có pending recovery. DB progress chưa lưu đủ từng đáp án/lượt để xuất pilot đầy đủ.
- QuestionView dùng native editable value để tránh mất dấu IME (uw→ư); vẫn chặn Enter khi composing. Có7 nút chữ Việt ở bài yêu cầu gợi đọc Việt. Browser QA ngày1 đã giữ câu2/câu3/ư sau reload; chưa thử Telex OS của người dùng trực tiếp. Chi tiết/hồi quy ở [HANDOFF§50](HANDOFF.md#50-daily-test-khôi-phục-đúng-câu-và-bộ-gõ-việt--2026-12-06).

## Kiểm chứng mới nhất

- Chặng11 review đủ8+50/12 từ, sửa nguồn thiếu liên kết actor/2 đáp án có thể đúng. Sửa2 fallback,1 parity,1 novelty sau targeted;364 test KO liên quan qua. Fullcheck **4626 test/171 file qua, gồm9 PostgreSQL thật**, typecheck/literal qua. Hygiene mẫu unit10 đo742→336ms/0 lỗi; không thay gate.
- Audit11 nhóm0 lỗi; standards0 lỗi/pilot0/unmeasured. Audio4884 văn bản,103 mới/4781 giữ/0 lỗi. Build qua; chunk Hàn1887.33kB raw/454.87kB gzip, còn cảnh báo>500kB. FE proxy ready200, catalog287 bài/143 ngày/cấp2 có44 ngày. Lịch sử HANDOFF§51. Logs `/private/tmp/solo-topik2-u11-*`; hồi quy hygiene `/private/tmp/solo-u11-hygiene-*`. Chưa browser QA riêng nội dung4–11/điện thoại thật/canvas toàn app.

## Tiếp theo và vận hành

- Unit12: trình tự học/công việc, -고 나서/-거나/마다; rồi13–16, đề độc lập và dữ liệu người học thật. Production còn bundle/tải/backup-restore/giám sát/TLS và BE session/idempotency/timer nếu cần nhiều thiết bị.
- Node24 theo.nvmrc; FE apps/web 127.0.0.1:5173, BE apps/api 127.0.0.1:8787, DB packages/db. [Backend](architecture/backend.md) có cách chạy/lưu dữ liệu.
- PostgreSQL17 bền vững `~/Library/Application Support/SoloLanguages/postgres-17`, TCP55440/solo_learning; không tự chạy sau reboot. Test DB riêng solo_backend_test, env `~/Library/Application Support/SoloLanguages/test.env`; không in secrets/dùng DB app cho test. Không chạy audio cùng fulltests.
- DB cũ trong tmp mất file; người dùng chọn DB mới. Phần cũ giữ `~/Library/Application Support/SoloLanguages/recovery-20261202`, không phải backup đầy đủ; tài khoản online cũ chưa khôi phục. Không reset localStorage.
