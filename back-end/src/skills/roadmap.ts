import type { Occupation } from '@prisma/client';
import { ancestors } from '../recommendations/recommend-rules.js';

type Stage<T> = { required: T[]; optional: T[] };
type Frame = {
  key: string;
  label: string | null; // null = nghề không chia nhánh
  follow: string[]; // theo dõi một trong các topic này là chọn nhánh; phần tử đầu là topic được lưu khi bấm theo dõi nhánh
  stages: Stage<string>[]; // Nền tảng, Cốt lõi, Chuyên sâu
};

const list = (s: string) => s.split(' ').filter(Boolean);
const branch = (key: string, label: string | null, follow: string, ...stages: [required: string, optional?: string][]): Frame => ({
  key, label, follow: list(follow),
  stages: stages.map(([required, optional = '']) => ({ required: list(required), optional: list(optional) })),
});

const backend = (key: string, label: string, follow: string, language: string, core: string, coreOptional = 'mysql postman') =>
  branch(key, label, follow,
    [`linux git ${language} sql`],
    [core, coreOptional],
    ['docker system-design-interview', 'apache-kafka kubernetes amazon-aws data-structures algorithms']);

const mobile = (key: string, label: string, follow: string, language: string, core: string, languageOptional = '') =>
  branch(key, label, follow,
    [`git ${language}`, languageOptional],
    [core, 'user-interface'],
    ['software-architecture', 'sql automation-testing']);

const ml = (framework: string, label: string) =>
  branch(framework, label, framework,
    ['python git data-analysis', 'pandas sql'],
    [`machine-learning deep-learning ${framework} linux`],
    ['docker mlops large-language-models retrieval-augmented-generation', 'langchain amazon-aws']);

const qa = (language: string, label: string, follow: string, tools: string, toolsOptional = '') =>
  branch(language, label, follow,
    [`istqb-certified-tester-foundation-level-ctfl html git ${language}`],
    [`sql postman automation-testing ${tools}`, toolsOptional],
    ['devops', 'linux docker']);

const architect = (language: string, label: string) =>
  branch(language, label, language,
    [`${language} git data-structures sql linux`],
    ['software-architecture docker system-design-interview', 'algorithms postgresql'],
    ['amazon-aws', 'kubernetes apache-kafka']);

const game = (engine: string, label: string, language: string) =>
  branch(engine, label, engine,
    [`git ${language}`],
    [`${engine} game-development`, '3d-modeling blender'],
    ['data-structures algorithms']);

// Trong mỗi chặng, thứ tự viết là thứ tự học. Nhánh đầu tiên là nhánh mặc định.
export const FRAMES: Record<Exclude<Occupation, 'other'>, Frame[]> = {
  frontend_developer: [
    branch('react', 'React', 'react nextjs', ['html css git javascript'], ['react typescript web-accessibility', 'user-interface'], ['nextjs playwright']),
    branch('angular', 'Angular', 'angular', ['html css git javascript'], ['typescript angular web-accessibility', 'user-interface'], ['playwright']),
  ],
  backend_developer: [
    backend('nodejs', 'Node.js', 'nodejs javascript', 'javascript', 'nodejs postgresql', 'typescript mysql postman'),
    backend('java', 'Java', 'java spring-framework', 'java', 'spring-framework postgresql'),
    backend('python', 'Python', 'python fastapi', 'python', 'fastapi postgresql pytest'),
    backend('c-sharp', 'C#', 'c-sharp aspnet-core', 'c-sharp', 'aspnet-core postgresql'),
  ],
  fullstack_developer: [
    branch('fullstack', null, '',
      ['html css git javascript'],
      ['react sql nodejs postgresql typescript', 'mysql web-accessibility'],
      ['nextjs linux docker', 'playwright system-design-interview amazon-aws']),
  ],
  mobile_developer: [
    mobile('react-native', 'React Native', 'react-native react javascript', 'javascript', 'react typescript react-native', 'html css'),
    mobile('flutter', 'Flutter', 'google-flutter dart-programming-language', 'dart-programming-language', 'google-flutter'),
    mobile('android', 'Android', 'android-development kotlin', 'kotlin', 'android-development'),
    mobile('ios', 'iOS', 'ios-development swift swiftui', 'swift', 'swiftui ios-development'),
  ],
  devops_engineer: [
    branch('devops', null, '',
      ['linux git shell-scripting it-networking-fundamentals'],
      ['docker devops amazon-aws', 'python system-administration'],
      ['kubernetes']),
  ],
  data_engineer: [
    branch('data-engineer', null, '',
      ['python sql git linux', 'shell-scripting'],
      ['pandas postgresql data-engineering docker', 'mysql'],
      ['amazon-aws apache-kafka']),
  ],
  data_analyst: [
    branch('data-analyst', null, '',
      ['sql python', 'git'],
      ['pandas data-analysis', 'postgresql mysql'],
      ['data-science', 'machine-learning']),
  ],
  ml_engineer: [ml('pytorch', 'PyTorch'), ml('tensorflow', 'TensorFlow')],
  qa_engineer: [
    qa('javascript', 'JavaScript', 'javascript', 'playwright', 'selenium-webdriver'),
    qa('python', 'Python', 'python pytest', 'pytest selenium-webdriver'),
  ],
  software_architect: [architect('python', 'Python'), architect('java', 'Java'), architect('c-sharp', 'C#')],
  game_developer: [game('unity', 'Unity', 'c-sharp'), game('godot', 'Godot', 'c-sharp'), game('unreal-engine', 'Unreal', 'c-plus-plus')],
};

export const frameSlugs = (occupation: Occupation | null): string[] =>
  occupation && occupation !== 'other'
    ? [...new Set(FRAMES[occupation].flatMap((f) => [...f.follow, ...f.stages.flatMap((s) => [...s.required, ...s.optional])]))]
    : [];

export type Roadmap = {
  followedKey: string | null;
  branches: { key: string; label: string | null; followTopicId: string | null; stages: Stage<string>[] }[];
};

export function buildRoadmap({ occupation, followed, ids, prereqs }: {
  occupation: Occupation | null;
  followed: string[]; // id, theo thứ tự theo dõi
  ids: ReadonlyMap<string, string>; // slug → id
  prereqs: ReadonlyMap<string, readonly string[]>;
}): Roadmap | null {
  if (!occupation || occupation === 'other') {
    if (!followed.length) return null;
    const depth = (id: string, path: string[] = []): number =>
      1 + Math.max(-1, ...(prereqs.get(id) ?? []).filter((p) => !path.includes(p)).map((p) => depth(p, [...path, id])));
    const all = [...new Set([...followed, ...followed.flatMap((id) => ancestors(id, prereqs))])]
      .map((id) => ({ id, depth: depth(id) }))
      .sort((a, b) => a.depth - b.depth);
    const stages = [0, 1, 2].map((i) => ({ required: all.filter((t) => Math.min(t.depth, 2) === i).map((t) => t.id), optional: [] }));
    return { followedKey: null, branches: [{ key: 'followed', label: null, followTopicId: null, stages }] };
  }
  const frames = FRAMES[occupation];
  const toIds = (slugs: string[]) => slugs.flatMap((s) => ids.get(s) ?? []);
  const followedKey = followed.flatMap((id) => frames.find((f) => toIds(f.follow).includes(id))?.key ?? [])[0] ?? null;
  return {
    followedKey,
    branches: frames.map((f) => ({
      key: f.key,
      label: f.label,
      followTopicId: toIds(f.follow)[0] ?? null,
      stages: f.stages.map((s) => ({ required: toIds(s.required), optional: toIds(s.optional) })),
    })),
  };
}
