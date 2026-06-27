import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/db';
import { DocumentModel } from '@/models/Document';
import { getAuthUser } from '@/lib/auth';
import { generateQuiz } from '@/lib/gemini';
import { randomUUID } from 'crypto';

export async function POST(req: NextRequest) {
  try {
    const userId = await getAuthUser();
    if (!userId) {
      return NextResponse.json({ success: false, error: 'Not authenticated' }, { status: 401 });
    }

    const { documentId } = await req.json();
    if (!documentId) {
      return NextResponse.json({ success: false, error: 'Document ID is required' }, { status: 400 });
    }

    await connectDB();

    const document = await DocumentModel.findOne({ _id: documentId, userId });
    if (!document) {
      return NextResponse.json({ success: false, error: 'Document not found' }, { status: 404 });
    }

    if (document.quiz?.questions && document.quiz.questions.length > 0) {
      return NextResponse.json({ success: true, data: { quiz: document.quiz } }, { status: 200 });
    }

    const rawQuiz = await generateQuiz(document.extractedText);
    const quiz = {
      questions: rawQuiz.map((q) => ({
        id: randomUUID(),
        question: q.question,
        options: q.options,
        correctAnswer: q.correctAnswer,
        explanation: q.explanation,
      })),
    };

    document.quiz = quiz;
    await document.save();

    return NextResponse.json({ success: true, data: { quiz } }, { status: 200 });
  } catch (error) {
    console.error('Quiz generation error:', error);
    return NextResponse.json({ success: false, error: 'Failed to generate quiz' }, { status: 500 });
  }
}
