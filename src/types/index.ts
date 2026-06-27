export interface User {
  _id: string;
  name: string;
  email: string;
  password: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface Document {
  _id: string;
  userId: string;
  title: string;
  fileName: string;
  fileType: 'pdf' | 'docx' | 'pptx';
  fileSize: number;
  extractedText: string;
  summary?: string;
  flashcards?: Flashcard[];
  quiz?: Quiz;
  createdAt: Date;
  updatedAt: Date;
}

export interface Flashcard {
  id: string;
  question: string;
  answer: string;
}

export interface Quiz {
  questions: QuizQuestion[];
}

export interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctAnswer: number;
  explanation: string;
}

export interface QuizResult {
  totalQuestions: number;
  correctAnswers: number;
  percentage: number;
  answers: { questionId: string; selected: number; correct: boolean }[];
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
}

export interface ChatSession {
  _id: string;
  userId: string;
  documentId: string;
  documentTitle: string;
  title: string;
  messages: ChatMessage[];
  createdAt: Date;
  updatedAt: Date;
}

export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  error?: string;
}
