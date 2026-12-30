import {
  DIFFICULTY_RATING, expected, isCorrectAnswer, kQuestion, kUser, pickNext, QUESTIONS_PER_ATTEMPT, rate, START_RATING, visibleRating, weakDomains,
} from './skill-elo.js';

describe('skill-elo', () => {
  it('expected: bằng nhau = 0.5, chênh 400 ≈ 0.909', () => {
    expect(expected(1200, 1200)).toBe(0.5);
    expect(expected(1600, 1200)).toBeCloseTo(0.909, 3);
    expect(expected(1200, 1600)).toBeCloseTo(0.091, 3);
  });

  it('visibleRating: làm tròn; chưa trả lời câu nào thì chưa có điểm', () => {
    expect(visibleRating({ rating: 1399.6, answerCount: 20 })).toBe(1400);
    expect(visibleRating({ rating: 1200, answerCount: 0 })).toBeNull();
  });

  it('visibleRating: đang làm dở thì giữ điểm trước lượt đó', () => {
    expect(visibleRating({ rating: 1450, answerCount: 25 }, { ratingBefore: 1380.2, _count: { answers: 5 } })).toBe(1380);
    expect(visibleRating({ rating: 1240, answerCount: 1 }, { ratingBefore: 1200, _count: { answers: 1 } })).toBeNull();
  });

  it('học viên mới đứng đúng mốc câu vừa', () => {
    expect(DIFFICULTY_RATING.medium).toBe(START_RATING);
  });

  it('K giảm dần theo số câu đã trả lời', () => {
    expect(kUser(0)).toBe(80);
    expect(kUser(20)).toBe(40);
    expect(kQuestion(0)).toBe(40);
    expect(kQuestion(20)).toBe(20);
  });

  it('rate: đúng thì học viên lên, câu xuống; sai thì ngược lại', () => {
    expect(rate(1200, 1200, true, 0, 0)).toEqual({ user: 1240, question: 1180 });
    expect(rate(1200, 1200, false, 0, 0)).toEqual({ user: 1160, question: 1220 });
  });

  it('rate: làm đúng câu khó được cộng nhiều hơn câu dễ', () => {
    const easy = rate(1200, DIFFICULTY_RATING.easy, true, 0, 0).user - 1200;
    const hard = rate(1200, DIFFICULTY_RATING.hard, true, 0, 0).user - 1200;
    expect(hard).toBeGreaterThan(easy);
  });

  describe('isCorrectAnswer', () => {
    const opts = [{ id: 'a', isCorrect: true }, { id: 'b', isCorrect: true }, { id: 'c', isCorrect: false }];
    it.each([
      [['a', 'b'], true],
      [['b', 'a'], true],
      [['a', 'a', 'b'], true],
      [['a'], false],
      [['a', 'b', 'c'], false],
      [[], false],
      [['a', 'b', 'x'], false],
    ])('%j → %s', (sel, ok) => expect(isCorrectAnswer(opts, sel as string[])).toBe(ok));
  });

  describe('pickNext', () => {
    const q = (id: string, rating: number, lastSeenAt: number | null = null, domainId: string | null = null) => ({ id, rating, lastSeenAt, domainId });

    it('ưu tiên câu chưa gặp dù xa mức hơn', () => {
      expect(pickNext(1200, [q('seen', 1200, 1), q('new', 1400)], [], () => 0)).toBe('new');
    });

    it('chọn ngẫu nhiên trong 3 câu gần mức nhất', () => {
      const cs = [q('a', 1000), q('b', 1190), q('c', 1215), q('d', 1230), q('e', 1500)];
      expect(pickNext(1200, cs, [], () => 0)).toBe('b');
      expect(pickNext(1200, cs, [], () => 0.99)).toBe('d');
    });

    it('hết câu mới → chỉ lấy trong nhóm câu gặp lâu nhất', () => {
      const old = Array.from({ length: QUESTIONS_PER_ATTEMPT }, (_, i) => q(`old${i}`, 1300, i));
      const recent = [q('r1', 1200, 100), q('r2', 1200, 101)];
      expect(pickNext(1200, [...recent, ...old], [], () => 0)).toMatch(/^old/);
    });

    it('domain đang ít câu nhất được chọn trước, kể cả khi chỉ còn câu đã gặp', () => {
      const cs = [q('near', 1200, null, 'A'), q('far', 1500, 1, 'B')];
      expect(pickNext(1200, cs, ['A'], () => 0)).toBe('far');
      expect(pickNext(1200, cs, ['A', 'B'], () => 0)).toBe('near');
    });

    it('một lượt chia đều cho 5 domain dù ngân hàng lệch', () => {
      const bank = Array.from({ length: 60 }, (_, i) => q(`q${i}`, 1050 + (i % 3) * 150, null, `D${i < 24 ? 0 : 1 + (i % 4)}`));
      const used: typeof bank = [];
      for (let i = 0; i < QUESTIONS_PER_ATTEMPT; i++) {
        const id = pickNext(1200, bank.filter((c) => !used.includes(c)), used.map((c) => c.domainId), () => 0.5);
        used.push(bank.find((c) => c.id === id)!);
      }
      for (const d of ['D0', 'D1', 'D2', 'D3', 'D4']) expect(used.filter((c) => c.domainId === d)).toHaveLength(4);
    });

    it('không còn câu → null', () => {
      expect(pickNext(1200, [], [], () => 0)).toBeNull();
    });
  });

  describe('weakDomains', () => {
    const a = (domainId: string | null, correct: boolean, questionRating = 1200) => ({ domainId, correct, userRating: 1200, questionRating });

    it('kém nhất trước, tối đa 2, bỏ domain làm tốt hơn dự đoán', () => {
      const r = weakDomains([
        ...[true, true, true, false].map((c) => a('tot', c)),
        ...[false, false, false, false].map((c) => a('kem', c)),
        ...[false, false, false, true].map((c) => a('hoi-kem', c)),
        ...[false, true, false, false].map((c) => a('kho', c, 1600)),
      ]);
      expect(r).toEqual([
        { domainId: 'kem', correct: 0, answered: 4 },
        { domainId: 'hoi-kem', correct: 1, answered: 4 },
      ]);
    });

    it('sai câu dễ nặng hơn sai câu khó', () => {
      expect(weakDomains([a('kho', false, 1500), a('de', false, 1000)]).map((d) => d.domainId)).toEqual(['de', 'kho']);
    });

    it('đúng hết hoặc câu chưa gắn domain → không có phần nào', () => {
      expect(weakDomains([a('A', true), a(null, false)])).toEqual([]);
    });
  });
});
