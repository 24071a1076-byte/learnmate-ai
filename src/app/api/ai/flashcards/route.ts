import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/db';
import { DocumentModel } from '@/models/Document';
import { getAuthUser } from '@/lib/auth';
import { generateFlashcards } from '@/lib/gemini';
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

    if (document.flashcards && document.flashcards.length > 0) {
      return NextResponse.json({ success: true, data: { flashcards: document.flashcards } }, { status: 200 });
    }

    const rawFlashcards = await generateFlashcards(document.extractedText);
    const flashcards = rawFlashcards.map((fc) => ({
      id: randomUUID(),
      question: fc.question,
      answer: fc.answer,
    }));

    document.flashcards = flashcards;
    await document.save();

    return NextResponse.json({ success: true, data: { flashcards } }, { status: 200 });
  } catch (error) {
    console.error('Flashcard generation error:', error);
    return NextResponse.json({ success: false, error: 'Failed to generate flashcards' }, { status: 500 });
  }
}
