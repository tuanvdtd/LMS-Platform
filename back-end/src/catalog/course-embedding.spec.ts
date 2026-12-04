// back-end/src/catalog/course-embedding.spec.ts
import {
  courseEmbeddingText,
  EMBED_DIM,
  embeddingHash,
  embedRequestBody,
  MAX_CHARS,
  parseEmbeddings,
  type EmbedSource,
} from './course-embedding.js';

const src = (o: Partial<EmbedSource> = {}): EmbedSource => ({
  title: 'React từ cơ bản',
  subtitle: 'Hooks và state',
  description: 'Mô tả dài',
  learningObjectives: ['Dùng useState', 'Dùng useEffect'],
  topics: [{ name: 'React JS' }, { name: 'JavaScript' }],
  sections: [{ title: 'Giới thiệu' }, { title: 'Hooks' }],
  ...o,
});

describe('courseEmbeddingText', () => {
  it('ghép đúng thứ tự, mỗi phần một dòng', () => {
    expect(courseEmbeddingText(src())).toBe(
      ['React từ cơ bản', 'Hooks và state', 'React JS, JavaScript', 'Dùng useState; Dùng useEffect', 'Giới thiệu; Hooks', 'Mô tả dài'].join('\n'),
    );
  });

  it('bỏ phần rỗng hoặc chỉ có khoảng trắng', () => {
    expect(courseEmbeddingText(src({ subtitle: null, description: '  ', learningObjectives: [], sections: [] }))).toBe(
      'React từ cơ bản\nReact JS, JavaScript',
    );
  });

  it('cắt ở MAX_CHARS, phần cuối (mô tả) bị cắt trước', () => {
    const text = courseEmbeddingText(src({ description: 'x'.repeat(MAX_CHARS * 2) }));
    expect(text).toHaveLength(MAX_CHARS);
    expect(text.startsWith('React từ cơ bản\n')).toBe(true);
  });
});

describe('embeddingHash', () => {
  it('ổn định với cùng nội dung, đổi khi nội dung đổi', () => {
    expect(embeddingHash('a')).toBe(embeddingHash('a'));
    expect(embeddingHash('a')).not.toBe(embeddingHash('b'));
    expect(embeddingHash('a')).toMatch(/^[0-9a-f]{64}$/);
  });
});

describe('embedRequestBody', () => {
  it('mỗi chuỗi một request đủ model, taskType, số chiều', () => {
    expect(embedRequestBody(['t1'])).toEqual({
      requests: [
        {
          model: 'models/gemini-embedding-001',
          content: { parts: [{ text: 't1' }] },
          taskType: 'SEMANTIC_SIMILARITY',
          outputDimensionality: EMBED_DIM,
        },
      ],
    });
  });
});

describe('parseEmbeddings', () => {
  const vec = (n = EMBED_DIM) => Array.from({ length: n }, (_, i) => i / n);

  it('trả mảng vector theo đúng thứ tự', () => {
    const a = vec();
    const b = vec().reverse();
    expect(parseEmbeddings({ embeddings: [{ values: a }, { values: b }] }, 2)).toEqual([a, b]);
  });

  it('sai số phần tử → lỗi', () => {
    expect(() => parseEmbeddings({ embeddings: [{ values: vec() }] }, 2)).toThrow();
    expect(() => parseEmbeddings({}, 1)).toThrow();
  });

  it('sai số chiều hoặc có giá trị không phải số → lỗi', () => {
    expect(() => parseEmbeddings({ embeddings: [{ values: vec(768) }] }, 1)).toThrow();
    expect(() => parseEmbeddings({ embeddings: [{ values: [...vec(EMBED_DIM - 1), 'x'] }] }, 1)).toThrow();
  });
});
