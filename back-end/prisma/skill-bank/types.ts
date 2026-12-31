// Câu seed của ngân hàng kỹ năng. Đáp án đúng đánh dấu correct: true.
export type SkillSeedQuestion = {
  seedId?: string; // UUID cố định (câu mới v7, câu cũ v4), kể cả khi admin đổi đề hoặc ẩn câu. Chỉ 40 câu gốc của topic cũ không có.
  domain?: string; // tên trong SKILL_DOMAINS của topic; seed đổi sang skill_domains.id
  difficulty: 'easy' | 'medium' | 'hard';
  type: 'single_choice' | 'multiple_choice';
  stem: string; // Markdown, code để trong ```lang
  options: { content: string; correct?: true }[];
};

export const SKILL_BANK_TOPICS = [
  'html', 'css', 'javascript', 'typescript', 'react', 'nextjs', 'nodejs', 'sql', 'python', 'docker', 'git',
  'postgresql', 'java', 'kubernetes',
  'linux', 'data-structures', 'machine-learning',
  'amazon-aws', 'pandas', 'software-architecture',
  'automation-testing', 'data-analysis',
  'devops', 'data-engineering', 'large-language-models',
  'algorithms', 'c-plus-plus', 'deep-learning',
  'react-native', 'kotlin', 'playwright',
  'spring-framework', 'system-design-interview', 'pytest',
  'pytorch', 'fastapi', 'dart-programming-language',
  'google-flutter', 'apache-kafka', 'retrieval-augmented-generation',
  'c-sharp', 'unity', 'it-networking-fundamentals',
] as const;
export const PER_TOPIC = 60;
// Ba kho nhỏ giữ 40 câu gốc và bổ sung đủ ba câu mỗi mức trong từng domain.
export const SMALL_BANK_SIZES: Partial<Record<string, number>> = {
  'data-engineering': 45,
  'large-language-models': 45,
  'retrieval-augmented-generation': 46,
};

// Domain = phần kiến thức nhỏ trong topic, tiếng Anh theo cách tài liệu chính thức chia chương. Thứ tự là thứ tự hiển thị.
// Đổi tên ở đây sẽ tạo domain mới khi seed, không đổi tên domain đang có trong DB.
export const SKILL_DOMAINS: Partial<Record<string, readonly string[]>> = {
  html: ['Semantic content & accessibility', 'Links & media', 'Forms', 'Document structure & parsing'],
  css: ['Selectors & cascade', 'Box model & sizing', 'Flexbox & Grid', 'Positioning & stacking', 'Responsive, variables & motion'],
  javascript: ['Types & operators', 'Functions, scope & modules', 'Objects, classes & this', 'Arrays & collections', 'Async & error handling'],
  typescript: [
    'Types, functions & inference', 'Unions & narrowing', 'Object types & compatibility', 'Generics & conditional types', 'Utility & mapped types',
  ],
  react: ['Components, JSX & lists', 'Events & state', 'Managing state & context', 'Effects, refs & custom hooks', 'Performance & Suspense'],
  nextjs: [
    'Routing & navigation', 'Server & Client Components', 'Data fetching & caching', 'Server Actions & Route Handlers', 'Errors, metadata & optimization',
  ],
  nodejs: ['Event loop & async', 'Modules & npm', 'Files, paths & process', 'Streams & buffers', 'HTTP servers & fetch'],
  sql: [
    'Filtering & NULL', 'Joins & set operations', 'Aggregation', 'Subqueries, CTEs & window functions',
    'Data modification & constraints', 'Transactions & indexes',
  ],
  python: [
    'Data types & collections', 'Functions & scope', 'OOP',
    'Error handling & context managers', 'Iterators & generators', 'Modules & environment',
  ],
  docker: ['Images & Dockerfile', 'Containers & lifecycle', 'Networking', 'Volumes & storage', 'Docker Compose'],
  git: ['Staging & commits', 'Branching & merging', 'Rebase & history', 'Remotes & collaboration', 'Undo & recovery'],
  // Đợt 2. PostgreSQL chỉ phần riêng của PG — SQL chung (JOIN, GROUP BY, NULL, window cơ bản) đã có ở topic `sql`.
  postgresql: [
    'Data types & JSONB', 'Indexes & query planning', 'Transactions & concurrency', 'PostgreSQL-specific SQL', 'Administration & maintenance',
  ],
  java: ['Language basics & types', 'OOP & interfaces', 'Collections & generics', 'Exceptions', 'Streams & lambdas', 'Concurrency'],
  kubernetes: [
    'Pods & workloads', 'Services & networking', 'Configuration & storage', 'Scheduling & resources', 'Health, debugging & operations',
  ],
  // Đợt 3.
  linux: [
    'Filesystem & links', 'Permissions & ownership', 'Processes & signals', 'Shell scripting', 'Text processing & redirection', 'System administration',
  ],
  'data-structures': ['Complexity analysis', 'Linear structures', 'Hash tables', 'Trees & heaps', 'Graphs', 'Sorting & searching'],
  'machine-learning': [
    'Fundamentals & generalization', 'Data preparation & features', 'Supervised algorithms', 'Model evaluation', 'Unsupervised learning',
  ],
  'amazon-aws': ['IAM & security', 'Compute & scaling', 'Storage', 'VPC & networking', 'Databases & messaging'],
  pandas: [
    'Selection & indexing', 'Missing data & dtypes', 'Alignment & transformation', 'GroupBy & aggregation', 'Merging & reshaping', 'Time series',
  ],
  'software-architecture': [
    'Coupling & design principles', 'Architectural styles', 'Data & consistency', 'Communication & integration', 'Quality attributes & trade-offs',
  ],
  'automation-testing': ['Test strategy & levels', 'Test design techniques', 'Isolation & test doubles', 'UI & API automation', 'Reliability & CI'],
  'data-analysis': [
    'Descriptive statistics', 'Data quality & preparation', 'Metrics & segmentation', 'Experiments & inference', 'Visualization & communication',
  ],
  devops: ['CI/CD pipelines', 'Deployment & release strategies', 'Infrastructure as code & configuration', 'Monitoring & observability', 'Reliability & security'],
  'data-engineering': ['Data modeling & warehousing', 'Batch pipelines & orchestration', 'Streaming & CDC', 'Storage formats & performance', 'Data quality & governance'],
  'large-language-models': ['Tokens & transformer basics', 'Inference & sampling', 'Prompting & tool use', 'RAG & embeddings', 'Evaluation, fine-tuning & safety'],
  algorithms: ['Divide & conquer', 'Greedy', 'Dynamic programming', 'Graph algorithms', 'Backtracking & intractability'],
  'c-plus-plus': [
    'Types & references', 'Memory & undefined behavior', 'Classes & polymorphism',
    'RAII & smart pointers', 'Move semantics & value categories', 'Templates & standard library',
  ],
  'deep-learning': [
    'Neural networks & backpropagation', 'Optimization & initialization', 'Regularization & normalization',
    'Convolutional networks', 'Sequence models & transfer learning',
  ],
  'react-native': [
    'Core components & styling', 'Flexbox layout', 'Lists & rendering performance', 'Navigation & app lifecycle', 'Platform, storage & release',
  ],
  kotlin: [
    'Null safety & types', 'Functions & lambdas', 'Classes & objects', 'Collections & sequences', 'Generics & delegation', 'Coroutines & Flow',
  ],
  playwright: [
    'Locators & strictness', 'Actions & auto-waiting', 'Assertions',
    'Fixtures, hooks & isolation', 'Network & authentication', 'Configuration, parallelism & debugging',
  ],
  'spring-framework': [
    'IoC container & beans', 'Configuration & profiles', 'Spring MVC & REST',
    'Data access & transactions', 'AOP & proxies', 'Testing',
  ],
  'system-design-interview': [
    'Requirements & estimation', 'Load balancing & caching', 'Data partitioning & replication',
    'Async processing & real-time delivery', 'Common designs',
  ],
  pytest: [
    'Discovery & running', 'Assertions & exceptions', 'Fixtures', 'Parametrization',
    'Markers & configuration', 'Monkeypatching & built-in fixtures',
  ],
  pytorch: [
    'Tensors & broadcasting', 'Autograd', 'nn.Module & layers',
    'Training loop & optimizers', 'Data loading', 'Saving, devices & inference',
  ],
  fastapi: [
    'Path operations & parameters', 'Request bodies & validation', 'Responses & errors',
    'Dependencies', 'Async & background work', 'Security, middleware & testing',
  ],
  'dart-programming-language': [
    'Null safety & types', 'Functions & collections', 'Classes & constructors',
    'Mixins, generics & extensions', 'Records, patterns & enums', 'Async & streams',
  ],
  'google-flutter': [
    'Widgets & composition', 'Layout & constraints', 'State & lifecycle',
    'Lists, navigation & input', 'Async UI', 'Testing & performance',
  ],
  'apache-kafka': [
    'Topics, partitions & logs', 'Producers', 'Consumers & groups',
    'Replication & durability', 'Delivery semantics & operations',
  ],
  'retrieval-augmented-generation': [
    'Ingestion & chunking', 'Embeddings & vector search', 'Hybrid search & reranking',
    'Prompting & grounding', 'Evaluation & operations',
  ],
  'c-sharp': [
    'Types & null safety', 'Methods & delegates', 'Classes, records & interfaces',
    'Collections & LINQ', 'Exceptions & resource management', 'Async & concurrency',
  ],
  unity: [
    'GameObjects & components', 'Script lifecycle & timing', 'Physics & collisions',
    'Transforms, input & coordinates', 'Coroutines, assets & performance',
  ],
  'it-networking-fundamentals': [
    'Network layers & LANs', 'IP addressing & routing', 'Transport protocols',
    'DNS, HTTP & TLS', 'Network troubleshooting',
  ],
};
// Strict: mỗi domain đủ câu để chỉ ra phần yếu qua vài lượt làm bài mà không lặp câu.
export const DOMAIN_MIN = { total: 10, perDifficulty: 3 } as const;
