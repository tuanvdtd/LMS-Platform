import type { SkillSeedQuestion } from '../types.ts';
import { ALGORITHMS } from './algorithms.ts';
import { AMAZON_AWS } from './amazon-aws.ts';
import { APACHE_KAFKA } from './apache-kafka.ts';
import { AUTOMATION_TESTING } from './automation-testing.ts';
import { C_PLUS_PLUS } from './c-plus-plus.ts';
import { C_SHARP } from './c-sharp.ts';
import { CSS } from './css.ts';
import { DART_PROGRAMMING_LANGUAGE } from './dart-programming-language.ts';
import { DATA_ANALYSIS } from './data-analysis.ts';
import { DATA_ENGINEERING } from './data-engineering.ts';
import { DATA_STRUCTURES } from './data-structures.ts';
import { DEEP_LEARNING } from './deep-learning.ts';
import { DEVOPS } from './devops.ts';
import { DOCKER } from './docker.ts';
import { FASTAPI } from './fastapi.ts';
import { GIT } from './git.ts';
import { GOOGLE_FLUTTER } from './google-flutter.ts';
import { HTML } from './html.ts';
import { JAVA } from './java.ts';
import { JAVASCRIPT } from './javascript.ts';
import { KOTLIN } from './kotlin.ts';
import { KUBERNETES } from './kubernetes.ts';
import { LARGE_LANGUAGE_MODELS } from './large-language-models.ts';
import { LINUX } from './linux.ts';
import { MACHINE_LEARNING } from './machine-learning.ts';
import { NEXTJS } from './nextjs.ts';
import { NODEJS } from './nodejs.ts';
import { PANDAS } from './pandas.ts';
import { PLAYWRIGHT } from './playwright.ts';
import { POSTGRESQL } from './postgresql.ts';
import { PYTEST } from './pytest.ts';
import { PYTHON } from './python.ts';
import { PYTORCH } from './pytorch.ts';
import { REACT } from './react.ts';
import { REACT_NATIVE } from './react-native.ts';
import { RETRIEVAL_AUGMENTED_GENERATION } from './retrieval-augmented-generation.ts';
import { SOFTWARE_ARCHITECTURE } from './software-architecture.ts';
import { SPRING_FRAMEWORK } from './spring-framework.ts';
import { SQL } from './sql.ts';
import { SYSTEM_DESIGN_INTERVIEW } from './system-design-interview.ts';
import { TYPESCRIPT } from './typescript.ts';
import { UNITY } from './unity.ts';
import { IT_NETWORKING_FUNDAMENTALS } from './it-networking-fundamentals.ts';

export const SKILL_BANK: Record<string, SkillSeedQuestion[]> = {
  html: HTML,
  css: CSS,
  javascript: JAVASCRIPT,
  typescript: TYPESCRIPT,
  react: REACT,
  nextjs: NEXTJS,
  nodejs: NODEJS,
  sql: SQL,
  python: PYTHON,
  docker: DOCKER,
  git: GIT,
  postgresql: POSTGRESQL,
  java: JAVA,
  kubernetes: KUBERNETES,
  linux: LINUX,
  'data-structures': DATA_STRUCTURES,
  'machine-learning': MACHINE_LEARNING,
  'amazon-aws': AMAZON_AWS,
  pandas: PANDAS,
  'software-architecture': SOFTWARE_ARCHITECTURE,
  'automation-testing': AUTOMATION_TESTING,
  'data-analysis': DATA_ANALYSIS,
  devops: DEVOPS,
  'data-engineering': DATA_ENGINEERING,
  'large-language-models': LARGE_LANGUAGE_MODELS,
  algorithms: ALGORITHMS,
  'c-plus-plus': C_PLUS_PLUS,
  'deep-learning': DEEP_LEARNING,
  'react-native': REACT_NATIVE,
  kotlin: KOTLIN,
  playwright: PLAYWRIGHT,
  'spring-framework': SPRING_FRAMEWORK,
  'system-design-interview': SYSTEM_DESIGN_INTERVIEW,
  pytest: PYTEST,
  pytorch: PYTORCH,
  fastapi: FASTAPI,
  'dart-programming-language': DART_PROGRAMMING_LANGUAGE,
  'google-flutter': GOOGLE_FLUTTER,
  'apache-kafka': APACHE_KAFKA,
  'retrieval-augmented-generation': RETRIEVAL_AUGMENTED_GENERATION,
  'c-sharp': C_SHARP,
  unity: UNITY,
  'it-networking-fundamentals': IT_NETWORKING_FUNDAMENTALS,
};
