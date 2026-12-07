import pack from '../src/content/index.ts';
import { auditCurriculum } from '../src/content/curriculum-audit.ts';

const args = new Set(process.argv.slice(2));
const allowed = new Set(['--json', '--release']);
if ([...args].some((arg) => !allowed.has(arg))) {
  console.error('Usage: npm run curriculum:audit -w @solo/lang-ko -- [--json] [--release]');
  process.exitCode = 2;
} else {
  const report = auditCurriculum(pack);
  if (args.has('--json')) console.log(JSON.stringify(report, null, 2));
  else {
    console.log('Kiểm kê nội dung tiếng Hàn');
    console.log('Chỉ tiêu dưới đây là kế hoạch soạn nội bộ, không phải định mức chính thức của TOPIK.');
    for (const stage of report.stages) {
      const count = (actual, target) => `${actual}${target === null ? ' (chưa có chỉ tiêu)' : `/${target}`}`;
      console.log(`${stage.label}: ${count(stage.authoredUnits, stage.plannedUnits)} unit; ${count(stage.days, stage.plannedDays)} ngày; ${count(stage.lessons, stage.plannedLessons)} bài; ${stage.vocab} từ; ${stage.approvedLessons} bài được duyệt.`);
      if (stage.missingUnitIds.length) console.log(`  Thiếu: ${stage.missingUnitIds.join(', ')}`);
    }
    console.log(`Tổng: ${report.totals.lessons} bài / ${report.totals.days} ngày / ${report.totals.vocab} từ.`);
    console.log(`${report.beginner.label}: ${report.beginner.lessons} bài / ${report.beginner.days} ngày / ${report.beginner.vocab} từ; đủ nội dung: ${report.beginner.countCoverageComplete ? 'có' : 'chưa'}; sẵn sàng phát hành: ${report.beginner.readyForRelease ? 'có' : 'chưa'}.`);
    console.log(`Lỗi kiểm tra tự động: ${report.technicalIssueCount}. Kiểm tra hiện cho phép lịch còn soạn dở: ${report.unfinishedScheduleAllowed ? 'có' : 'không'}.`);
    console.log(`Đủ nội dung và duyệt để phát hành toàn khóa: ${report.fullCourseReady ? 'có' : 'chưa'}.`);
    if (report.technicalIssueCount) console.error(JSON.stringify(report.technicalChecks, null, 2));
  }
  if (report.technicalIssueCount || (args.has('--release') && !report.fullCourseReady)) process.exitCode = 1;
}
