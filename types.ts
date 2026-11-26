export interface DifferentiatedTasks {
  level1: string[]; // Pradedantysis
  level2: string[]; // Vidutinis
  level3: string[]; // Pažengęs
}

export interface FutureProfession {
  title: string;
  roleDescription: string;
  skillsNeeded: string;
}

export interface TeacherAnswerKey {
  consolidationAnswers: DifferentiatedTasks;
  practicalSolutions: DifferentiatedTasks;
  controlAnswers: string[];
}

export interface GlobalPracticeItem {
  framework: string;
  application: string;
}

export interface TeacherResource {
  name: string;
  type: 'link' | 'file';
  url?: string;
}

export interface LessonPlan {
  topic: string;
  grade: string;
  duration: string;
  lessonType?: string;
  introduction: string;
  goal: string;
  theoryContent: string;
  consolidationTasks: DifferentiatedTasks;
  practicalTasks: DifferentiatedTasks;
  controlQuestions: string[];
  careerIntegration: string;
  modernApplications?: string[];
  futureProfessions?: FutureProfession[];
  globalPracticeAlignment?: GlobalPracticeItem[];
  answerKey?: TeacherAnswerKey;
  teacherResources?: TeacherResource[];
}

export interface SavedLessonPlan extends LessonPlan {
  id: string;
  createdAt: number;
}

export interface GeneratorParams {
  topic: string;
  grade: string;
  duration?: string;
  lessonType?: string;
  globalMethodology?: string;
  context?: string;
  additionalLinks?: string[];
  uploadedFiles?: { name: string, data: string, mimeType: string }[];
}