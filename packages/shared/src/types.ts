export interface ApiErrorBody {
  error: {
    code: string;
    message: string;
    fields?: Record<string, string>;
  };
  requestId: string;
}

export interface Paginated<T> {
  items: T[];
  page: number;
  pageSize: number;
  total: number;
  totalPages: number;
}

export interface SessionUser {
  id: string;
  email: string;
  username: string | null;
  name: string;
  role: "admin" | "student";
  status: "pending" | "active" | "rejected" | "suspended";
  showInLeaderboard: boolean;
  avatarUrl: string | null;
  school: string | null;
  grade: string | null;
  targetCampus: string | null;
  targetMajor: string | null;
  phone: string | null;
  xp: number;
}

export interface PublicPackage {
  id: string;
  slug: string;
  name: string;
  mode: "online" | "offline";
  sessionsPerMonth: number;
  minutesPerSession: number;
  priceIdr: number;
  description: string;
  features: string[];
  sortOrder: number;
}

export interface PublicTestimonial {
  id: string;
  name: string;
  campus: string;
  program: string;
  quote: string;
  imageUrl: string | null;
  year: number;
}

export interface PublicClass {
  id: string;
  title: string;
  mode: "online" | "offline";
  startsAt: string;
  durationMinutes: number;
  location: string | null;
  meetingUrl?: string | null;
}

export interface LandingPayload {
  packages: PublicPackage[];
  testimonials: PublicTestimonial[];
  classes: PublicClass[];
  stats: {
    questions: number;
    chapters: number;
    packages: number;
    students: number;
  };
}

export interface QuestionOption {
  label: string;
  html: string;
}

export interface DrillItem {
  itemId: string;
  position: number;
  questionId: string;
  type: "multiple_choice" | "short_answer";
  promptHtml: string;
  stimulusHtml: string | null;
  options: QuestionOption[];
  difficulty: "easy" | "medium" | "hard";
  answerUnit: string | null;
}

export interface DrillAttempt {
  id: string;
  chapterId: string | null;
  mode: string;
  status: "in_progress" | "submitted" | "expired";
  totalQuestions: number;
  correctCount: number | null;
  score: number | null;
  xpAwarded: number | null;
  startedAt: string;
  expiresAt: string;
  submittedAt: string | null;
  durationSeconds: number | null;
}

export interface DrillPayload {
  attempt: DrillAttempt;
  items: DrillItem[];
}

export interface ReviewItem extends DrillItem {
  selectedIndex: number | null;
  selectedText: string | null;
  isCorrect: boolean | null;
  answerIndex: number | null;
  answerText: string | null;
  explanationHtml: string | null;
}

export interface ReviewPayload {
  attempt: DrillAttempt;
  items: ReviewItem[];
}

export interface LeaderboardRow {
  rank: number;
  name: string;
  xp: number;
  accuracy: number;
  streak: number;
  isMe: boolean;
}

export interface StudentOverview {
  user: SessionUser;
  stats: {
    xp: number;
    streak: number;
    accuracy: number;
    rank: number | null;
    attempts: number;
    correct: number;
  };
  perSubtest: Array<{ subtest: "PK" | "PM" | "PU"; accuracy: number; answered: number }>;
  heatmap: Array<{ date: string; count: number }>;
  nextClass: PublicClass | null;
  package: {
    name: string;
    sessionsPerMonth: number;
    minutesPerSession: number;
    sessionsUsed: number;
    expiresAt: string | null;
  } | null;
  recentAttempts: DrillAttempt[];
  leaderboard: LeaderboardRow[];
  announcements: Array<{ id: string; title: string; body: string; publishedAt: string | null }>;
  recommended: { chapterId: string; title: string; subtest: "PK" | "PM" | "PU" } | null;
}

export interface AdminOverview {
  counts: {
    pending: number;
    activeStudents: number;
    questions: number;
    attemptsToday: number;
    averageAccuracy: number;
  };
  chart: Array<{ date: string; count: number }>;
  pendingUsers: Array<{ id: string; name: string; email: string; createdAt: string }>;
  recentUsers: Array<{ id: string; name: string; email: string; status: string; createdAt: string }>;
}

export interface AdminStudentRow {
  id: string;
  name: string;
  email: string;
  status: string;
  packageName: string | null;
  lastActiveAt: string | null;
  streak: number;
  attempts: number;
  accuracy: number;
  accuracyPk: number;
  accuracyPm: number;
  accuracyPu: number;
  xp: number;
}

export interface ChatSource {
  title: string;
  source: string;
}

export interface ChatReply {
  reply: string;
  sources: ChatSource[];
  mode: "model" | "retrieval";
}
