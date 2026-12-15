import { analyzeItems, firstAttempts, summarizeAttempts, type ItemAnswer, type ItemQuestion } from './item-analysis.js';

const single: ItemQuestion = { id: 'q', options: [{ id: 'A' }, { id: 'B' }, { id: 'C' }, { id: 'D' }] };
const att = (picked: string[], isCorrect: boolean): ItemAnswer[] => [
  { questionId: 'q', selectedOptionIds: picked, isCorrect, pointsAwarded: isCorrect ? 1 : 0 },
  { questionId: 'z', selectedOptionIds: [], isCorrect: true, pointsAwarded: 1 },
];

describe('analyzeItems', () => {
  it('tỉ lệ chọn từng phương án và tỉ lệ đúng; câu nhiều đáp án cộng mỗi phương án được chọn', () => {
    const rows = [att(['A'], true), att(['A'], true), att(['B'], false), att(['A', 'C'], false)];
    const [s] = analyzeItems([single], rows);
    expect(s.n).toBe(4);
    expect(s.p).toBeCloseTo(0.5);
    expect(s.options.map((o) => o.pickedCount)).toEqual([3, 1, 1, 0]);
    expect(s.options[0].pickedRate).toBeCloseTo(0.75);
  });
  it('câu chưa có lượt nào → p null, tỉ lệ 0', () => {
    const [s] = analyzeItems([single], [[{ questionId: 'z', selectedOptionIds: [], isCorrect: true, pointsAwarded: 1 }]]);
    expect(s).toMatchObject({ n: 0, p: null });
    expect(s.options.every((o) => o.pickedRate === 0)).toBe(true);
  });
});

describe('summarizeAttempts', () => {
  it('lượt đầu cho điểm TB/trung vị/% đạt ngay; % đạt sau cùng và số lượt đến khi đạt', () => {
    const s = summarizeAttempts([
      { userId: 'u1', attemptNo: 2, scorePct: 80, passed: true },
      { userId: 'u1', attemptNo: 1, scorePct: 40, passed: false },
      { userId: 'u2', attemptNo: 1, scorePct: 100, passed: true },
      { userId: 'u3', attemptNo: 1, scorePct: 20, passed: false },
    ]);
    expect(s).toMatchObject({ n: 3, meanPct: 160 / 3, medianPct: 40, avgAttemptsToPass: 1.5 });
    expect(s.passRateFirstPct).toBeCloseTo(100 / 3);
    expect(s.passRateFinalPct).toBeCloseTo(200 / 3);
    expect(s.histogram.map((b) => b.count)).toEqual([0, 0, 1, 0, 1, 0, 0, 0, 0, 1]); // 100% vào khoảng cuối
  });
  it('chưa ai làm → số liệu null', () => {
    expect(summarizeAttempts([])).toMatchObject({ n: 0, meanPct: null, medianPct: null, passRateFirstPct: null, avgAttemptsToPass: null });
  });
  it('firstAttempts lấy attemptNo nhỏ nhất của mỗi người', () => {
    const f = firstAttempts([
      { userId: 'a', attemptNo: 2 },
      { userId: 'a', attemptNo: 1 },
      { userId: 'b', attemptNo: 3 },
    ]);
    expect(f).toEqual([
      { userId: 'a', attemptNo: 1 },
      { userId: 'b', attemptNo: 3 },
    ]);
  });
});
