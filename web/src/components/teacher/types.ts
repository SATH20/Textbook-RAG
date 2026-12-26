export interface StatCardsData {
  totalStudents: number;
  totalQuestions: number;
  answeredCount: number;
  answeredPercent: number;
  notCoveredCount: number;
}

export interface DayCount {
  date: string;
  fullDate: string;
  questions: number;
  answered: number;
  refused: number;
}

export interface MostAskedChapter {
  chapterId: string;
  chapterNumber: number;
  chapterTitle: string;
  bookTitle: string;
  bookPart: string | null;
  subjectName: string;
  count: number;
  percentage: number;
  questions: Array<{ query: string; answered: boolean; createdAt: string; studentName?: string }>;
}

export interface UncoveredQuestion {
  query: string;
  count: number;
  createdAt: string;
}

export interface StudentStat {
  id: string;
  name: string;
  groups: string[];
  questionCount: number;
  lastActive: string;
  topChapters: string[];
  recentQuestions: Array<{ id: string; query: string; answered: boolean; chapterTitle: string; createdAt: string }>;
}

export interface DashboardData {
  statCards: StatCardsData;
  questionsPerDay: DayCount[];
  questionsPerSubject: Array<{ subject: string; count: number }>;
  mostAskedChapters: MostAskedChapter[];
  notCoveredQuestions: UncoveredQuestion[];
  students: StudentStat[];
  allSubjects: Array<{ id: string; name: string }>;
}

export interface TeacherGroup {
  id: string;
  name: string;
  subjectId: string;
  subjectName: string;
  members: Array<{ id: string; name: string }>;
  memberCount: number;
}
