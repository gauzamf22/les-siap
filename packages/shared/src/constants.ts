export const BRAND = {
  name: "Les SIAP UTBK",
  shortName: "SIAP",
  tagline: "Belajar yang nyantol, bukan cuma numpuk.",
  year: "2027",
  questionCount: 629,
  chapterCount: 33,
  packageCount: 53,
  sessionCount: 24,
} as const;

export type SubtestCode = "PK" | "PM" | "PU";

export interface SubtestMeta {
  code: SubtestCode;
  name: string;
  short: string;
  utbkQuestions: number;
  utbkMinutes: number;
  secondsPerQuestion: number;
  chapterCount: number;
  tint: string;
  description: string;
}

export const SUBTESTS: Record<SubtestCode, SubtestMeta> = {
  PK: {
    code: "PK",
    name: "Pengetahuan Kuantitatif",
    short: "Kuantitatif",
    utbkQuestions: 20,
    utbkMinutes: 20,
    secondsPerQuestion: 60,
    chapterCount: 20,
    tint: "brand",
    description: "Hitung cepat, aljabar, geometri, statistika. Kunci ada di ketelitian dan strategi hitung.",
  },
  PM: {
    code: "PM",
    name: "Penalaran Matematika",
    short: "Penalaran Matematika",
    utbkQuestions: 20,
    utbkMinutes: 42.5,
    secondsPerQuestion: 127.5,
    chapterCount: 4,
    tint: "lime",
    description: "Matematika yang dibungkus konteks. Latih pemodelan, membaca data, dan memilih informasi relevan.",
  },
  PU: {
    code: "PU",
    name: "Penalaran Umum",
    short: "Penalaran Umum",
    utbkQuestions: 30,
    utbkMinutes: 30,
    secondsPerQuestion: 60,
    chapterCount: 9,
    tint: "amber",
    description: "Deduktif, induktif, dan kuantitatif. Latih cara menyimpulkan tanpa terjebak asumsi.",
  },
};

export const SUBTEST_LIST = [SUBTESTS.PK, SUBTESTS.PM, SUBTESTS.PU];

export const DRILL_SIZE = 12;

export const XP_PER_CORRECT = 10;
export const XP_COMPLETION_BONUS = 20;

export const SESSION_COOKIE = "lessiap_session";
export const SESSION_COOKIE_PROD = "__Host-lessiap_session";
export const SESSION_DAYS = 7;
export const SESSION_ABSOLUTE_DAYS = 30;
export const MAX_SESSIONS_PER_USER = 5;
export const TRIAL_TTL_MINUTES = 20;
export const TRIAL_QUESTION_COUNT = 10;
