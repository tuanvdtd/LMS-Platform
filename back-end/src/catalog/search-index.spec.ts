import { courseIndex, fold, searchAll, tokenize, topicIndex } from './search-index.js';

const COURSES = [
  { id: 'react', title: 'React từ cơ bản đến thực chiến với Hooks', subtitle: 'Dựng ứng dụng quản lý công việc', topics: 'React JS · JavaScript' },
  { id: 'rn', title: 'React Native: từ ý tưởng đến App Store', subtitle: 'Ứng dụng di động bằng Expo', topics: 'React Native' },
  { id: 'ts', title: 'TypeScript for JavaScript Developers', subtitle: 'Types that reach every corner of your app', topics: 'TypeScript' },
  { id: 'js', title: 'JavaScript nền tảng cho người mới', subtitle: 'Biến, hàm, mảng và bất đồng bộ', topics: 'JavaScript' },
  { id: 'docker', title: 'Docker từ zero đến production', subtitle: 'Đóng gói ứng dụng, chạy cả hệ thống với Compose', topics: 'Docker · DevOps' },
  { id: 'mlops', title: 'MLOps: Deploying ML Models', subtitle: 'Container hoá mô hình', topics: 'Docker · Học máy' },
  { id: 'ds', title: 'Khoa học dữ liệu nhập môn với Python', subtitle: 'Quy trình khoa học dữ liệu', topics: 'Học máy · Python' },
  { id: 'node', title: 'Node.js & Express: xây REST API', subtitle: 'Định tuyến và middleware', topics: 'Node.js' },
  { id: 'unreal', title: 'Unreal Engine 5: Blueprints & C++', subtitle: 'Gameplay bằng C++', topics: 'C++' },
  { id: 'unity', title: 'Unity Game Development', subtitle: 'Script bằng C#', topics: 'C#' },
];
const courses = courseIndex(COURSES);
const ids = (q: string) => searchAll(courses, q).map((h) => h.id);

describe('tokenize', () => {
  it('gộp dấu, kể cả chữ dạng tổ hợp (NFD) và Đ', () => {
    expect(fold('Đồ hoạ')).toBe('do hoa');
    expect(tokenize('Học máy'.normalize('NFD'))).toEqual(['hoc', 'may']);
  });

  it('giữ c++ / c#, tách và nối từ có dấu chấm', () => {
    expect(tokenize('Node.js & C++ / C#, ASP.NET.')).toEqual(['node', 'js', 'nodejs', 'c++', 'c#', 'asp', 'net', 'aspnet']);
    expect(tokenize(' + — . ')).toEqual([]);
  });
});

describe('searchAll', () => {
  it('khớp theo tiền tố: gõ dở vẫn ra', () => {
    expect(ids('rea')).toEqual(expect.arrayContaining(['react', 'rn']));
    expect(ids('dock')).toContain('docker');
  });

  it('không dấu khớp có dấu và ngược lại', () => {
    expect(ids('hoc may')).toEqual(ids('học máy'));
    expect(ids('hoc may')).toEqual(expect.arrayContaining(['mlops', 'ds']));
  });

  it('mọi từ chính phải khớp, không cần liền nhau', () => {
    expect(ids('react hooks')).toEqual(['react']);
  });

  it('có kết quả đúng thì không kéo theo kết quả sửa lỗi', () => {
    expect(ids('react')).not.toContain('ts'); // "reach" cách "react" 1 ký tự
  });

  it('không có kết quả đúng thì sửa lỗi chính tả, kể cả gõ đảo chữ', () => {
    expect(ids('dokcer')).toEqual(expect.arrayContaining(['docker', 'mlops']));
    expect(ids('reakt hoks')).toEqual(['react']);
    expect(ids('jvs')).toEqual([]); // từ ngắn không sửa lỗi, nếu không "jvs" sẽ khớp "js"
  });

  it('từ đệm không bắt buộc khớp nhưng được cộng điểm', () => {
    expect(ids('khoá học react')).toEqual(expect.arrayContaining(['react', 'rn']));
    expect(ids('học docker')[0]).toBe('docker');
    expect(ids('javascript cho người mới')[0]).toBe('js');
  });

  it('câu chỉ toàn từ đệm thì vẫn bắt buộc khớp hết', () => {
    expect(ids('cho người mới')).toEqual(['js']);
  });

  it('tên công nghệ có ký tự đặc biệt', () => {
    expect(ids('c++')).toEqual(['unreal']);
    expect(ids('c#')).toEqual(['unity']);
    expect(ids('nodejs')).toEqual(['node']);
    expect(ids('node.js')).toEqual(['node']);
  });

  it('không có từ nào → rỗng', () => {
    expect(ids('%_')).toEqual([]);
    expect(ids('vue')).toEqual([]);
  });

  it('lọc kết quả (topic có khoá)', () => {
    const topics = topicIndex([
      { id: '1', slug: 'python', name: 'Python', courseCount: 3 },
      { id: '2', slug: 'pytorch', name: 'PyTorch', courseCount: 0 },
    ]);
    expect(searchAll(topics, 'py').map((h) => h.id)).toEqual(['1', '2']);
    expect(searchAll(topics, 'py', (h) => (h.courseCount as number) > 0).map((h) => h.id)).toEqual(['1']);
  });

  it('topic khớp ngang nhau thì topic nhiều khoá lên trước', () => {
    const topics = topicIndex([
      { id: 'pytest', slug: 'pytest', name: 'pytest', courseCount: 1 },
      { id: 'python', slug: 'python', name: 'Python', courseCount: 8 },
    ]);
    expect(searchAll(topics, 'pyt').map((h) => h.id)).toEqual(['python', 'pytest']);
  });
});
