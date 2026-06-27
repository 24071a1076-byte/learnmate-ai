import mongoose, { Schema, Document as MongoDocument } from 'mongoose';

export interface IDocument extends MongoDocument {
  userId: mongoose.Types.ObjectId;
  title: string;
  fileName: string;
  fileType: 'pdf' | 'docx' | 'pptx';
  fileSize: number;
  extractedText: string;
  summary: string;
  flashcards: { id: string; question: string; answer: string }[];
  quiz: {
    questions: {
      id: string;
      question: string;
      options: string[];
      correctAnswer: number;
      explanation: string;
    }[];
  };
  createdAt: Date;
  updatedAt: Date;
}

const DocumentSchema = new Schema<IDocument>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    title: { type: String, required: true, trim: true },
    fileName: { type: String, required: true },
    fileType: { type: String, enum: ['pdf', 'docx', 'pptx'], required: true },
    fileSize: { type: Number, required: true },
    extractedText: { type: String, default: '' },
    summary: { type: String, default: '' },
    flashcards: [
      {
        id: String,
        question: String,
        answer: String,
      },
    ],
    quiz: {
      questions: [
        {
          id: String,
          question: String,
          options: [String],
          correctAnswer: Number,
          explanation: String,
        },
      ],
    },
  },
  { timestamps: true }
);

export const DocumentModel =
  mongoose.models.Document || mongoose.model<IDocument>('Document', DocumentSchema);
