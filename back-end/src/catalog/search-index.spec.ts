import type MiniSearch from 'minisearch';
import { type CourseDoc, courseIndex, fold, searchAll, tokenize, topicIndex } from './search-index.js';

const course = (id: string, title: string, subtitle = '', topics = '', category = ''): CourseDoc => ({
  id,
  title,
  subtitle,
  topics,
  category,
});

const COURSES = [
  course('react', 'React từ cơ bản đến thực chiến với Hooks', 'Dựng ứng dụng quản lý công việc', 'React JS · JavaScript'),
  course('rn', 'React Native: từ ý tưởng đến App Store', 'Ứng dụng di động bằng Expo', 'React Native'),
  course('ts', 'TypeScript for JavaScript Developers', 'Types that reach every corner of your app', 'TypeScript'),
  course('js', 'JavaScript nền tảng cho người mới', 'Biến, hàm, mảng và bất đồng bộ', 'JavaScript'),
  course('docker', 'Docker từ zero đến production', 'Đóng gói ứng dụng, chạy cả hệ thống với Compose', 'Docker · DevOps'),
  course('mlops', 'MLOps: Deploying ML Models', 'Container hoá mô hình', 'Docker · Học máy'),
  course('ds', 'Khoa học dữ liệu nhập môn với Python', 'Quy trình khoa học dữ liệu', 'Học máy · Python'),
  course('ml', 'Machine Learning A–Z in Python', 'Regression and classification', 'Python'),
  course('node', 'Node.js & Express: xây REST API', 'Định tuyến và middleware', 'Node.js'),
  course('unreal', 'Unreal Engine 5: Blueprints & C++', 'Gameplay bằng C++', 'C++'),
  course('unity', 'Unity Game Development', 'Script bằng C#', 'C#'),
  course('k8s', 'Kubernetes cho DevOps Engineer', 'Triển khai và tự phục hồi', 'Kubernetes'),
  course('pg', 'PostgreSQL cho Backend Developer', 'Kiểu dữ liệu và chỉ mục', 'PostgreSQL', 'Thiết kế & Phát triển cơ sở dữ liệu · Phát triển'),
  course('dsa', 'Cấu trúc dữ liệu & Giải thuật', 'Tự cài đặt danh sách liên kết, cây, đồ thị', 'Thuật toán'),
  course('pytest', 'Kiểm thử Python với pytest', 'Fixture và mock', 'pytest'),
  course('who', 'Ai cũng học được Git', 'Nhánh, commit, pull request', 'Git'),
  course('scatter', 'Năng suất nhóm', 'Lý thuyết quản trị công ty, dữ liệu cơ bản cho cơ sở kinh doanh và việc nhóm'),
];

let courses: MiniSearch<CourseDoc>;
beforeAll(async () => {
  courses = await courseIndex(COURSES);
});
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

  it('cặp từ liền nhau bỏ qua hư từ, không nối qua dấu câu', () => {
    expect(tokenize('Cấu trúc dữ liệu & Giải thuật', 'pairs')).toEqual(['cau_truc', 'truc_du', 'du_lieu', 'lieu_giai', 'giai_thuat']);
    expect(tokenize('dữ liệu và giải thuật', 'pairs')).toEqual(['du_lieu', 'lieu_giai', 'giai_thuat']);
    expect(tokenize('React JS: Hooks', 'pairs')).toEqual(['react_js']);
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

  it('các từ đứng liền nhau được xếp trên các từ nằm rải rác', () => {
    expect(ids('quản lý công việc')[0]).toBe('react');
    expect(ids('quản lý công việc')).toContain('scatter');
  });

  it('có kết quả đúng thì không kéo theo kết quả sửa lỗi', () => {
    expect(ids('react')).not.toContain('ts'); // "reach" cách "react" 1 ký tự
  });

  it('không có kết quả đúng thì sửa lỗi chính tả, kể cả gõ đảo chữ', () => {
    expect(ids('dokcer')).toEqual(expect.arrayContaining(['docker', 'mlops']));
    expect(ids('reakt hoks')).toEqual(['react']);
    expect(ids('jvs')).toEqual([]); // từ ngắn không sửa lỗi, nếu không "jvs" sẽ khớp "js"
  });

  it('từ có trong từ điển là gõ đúng, không sửa lỗi', () => {
    expect(ids('pentest')).toEqual([]); // sửa lỗi 2 ký tự thì ra "pytest"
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

  it('viết tắt và tên tiếng Anh/Việt của cùng khái niệm tìm ra nhau', () => {
    expect(ids('k8s')).toEqual(['k8s']);
    expect(ids('ML')).toEqual(expect.arrayContaining(['ml', 'mlops', 'ds']));
    expect(ids('machine learning')).toEqual(expect.arrayContaining(['ml', 'mlops', 'ds']));
    expect(ids('c sharp')).toEqual(['unity']);
    expect(ids('dsa')).toEqual(['dsa']);
    expect(ids('cấu trúc dữ liệu và giải thuật')).toEqual(['dsa']);
  });

  it('cách gọi nhiều từ trong từ điển phải đứng liền nhau', () => {
    expect(ids('csdl')).toEqual(['pg']); // "scatter" có cơ, sở, dữ liệu nhưng không liền nhau
  });

  it('viết tắt trùng chữ thường chỉ mở rộng một chiều', () => {
    expect(ids('trí tuệ nhân tạo')).not.toContain('who'); // "Ai cũng học được" không phải AI
  });

  it('không có từ nào → rỗng', () => {
    expect(ids('%_')).toEqual([]);
    expect(ids('vue')).toEqual([]);
  });

  it('lọc kết quả (topic có khoá)', async () => {
    const topics = await topicIndex([
      { id: '1', slug: 'python', name: 'Python', courseCount: 3 },
      { id: '2', slug: 'pytorch', name: 'PyTorch', courseCount: 0 },
    ]);
    expect(searchAll(topics, 'py').map((h) => h.id)).toEqual(['1', '2']);
    expect(searchAll(topics, 'py', (h) => (h.courseCount as number) > 0).map((h) => h.id)).toEqual(['1']);
  });

  it('topic khớp ngang nhau thì topic nhiều khoá lên trước', async () => {
    const topics = await topicIndex([
      { id: 'pytest', slug: 'pytest', name: 'pytest', courseCount: 1 },
      { id: 'python', slug: 'python', name: 'Python', courseCount: 8 },
    ]);
    expect(searchAll(topics, 'pyt').map((h) => h.id)).toEqual(['python', 'pytest']);
  });
});
