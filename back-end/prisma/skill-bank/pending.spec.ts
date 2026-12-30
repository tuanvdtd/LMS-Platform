import { SKILL_BANK } from './data/index.ts';
import { missingDomains, pendingQuestions } from './pending.ts';
import { validateBank } from './validate.ts';

describe('nạp bổ sung ngân hàng kỹ năng', () => {
  const questions = SKILL_BANK.html;
  const original = questions.filter((q) => !q.seedId).map((q, i) => ({ id: String(i), stem: q.stem }));
  const additions = questions.filter((q) => q.seedId);
  const seeded = additions.map((q) => ({ id: q.seedId!, stem: q.stem }));

  it('nạp đủ topic trống, thêm 20 câu vào topic cũ và chạy lại không trùng', () => {
    expect(pendingQuestions(questions, [])).toHaveLength(60);
    expect(pendingQuestions(questions, original)).toHaveLength(20);
    expect(pendingQuestions(questions, [...original, ...seeded])).toEqual([]);
  });

  it('giữ đề đã sửa ở cả hai đợt và bỏ qua câu đã nhập thủ công', () => {
    const edited = [...original, seeded[0]].map((q) => ({ ...q, stem: 'Đề đã sửa' }));
    const imported = { id: 'admin', stem: '  ' + seeded[1].stem.toUpperCase() };
    expect(pendingQuestions(questions, [...edited, imported])).toEqual(additions.slice(2));
  });

  it('kiểm riêng một topic, phát hiện mã trùng và thiếu mã', () => {
    const check = (html: typeof questions) => validateBank({ html }, { strict: true, topics: ['html'] });
    expect(check(questions)).toEqual([]);
    expect(check([...questions, additions[0]]).join()).toContain('seedId trùng');
    expect(check([...questions, questions[0]]).join()).toContain('thiếu seedId');
  });

  it('gắn domain theo mã hoặc theo đề, không đụng câu đã gắn, đếm câu không nhận ra', () => {
    const rows = [
      { ...original[0], domainId: null, archivedAt: null },
      { id: seeded[0].id, stem: 'Đề đã sửa', domainId: null, archivedAt: null },
      { ...original[1], domainId: 'admin-chon', archivedAt: null },
      { id: 'la', stem: 'Câu admin tự thêm', domainId: null, archivedAt: null },
      { id: 'an', stem: 'Câu đã ẩn', domainId: null, archivedAt: new Date() },
    ];
    const { ids, unknown } = missingDomains(questions, rows);
    expect([...ids.values()].flat().sort()).toEqual([original[0].id, seeded[0].id].sort());
    expect(ids.get(questions[0].domain!)).toContain(original[0].id);
    expect(unknown).toBe(1);
  });
});
