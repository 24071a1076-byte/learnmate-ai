import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/db';
import { DocumentModel } from '@/models/Document';
import { getAuthUser } from '@/lib/auth';
import { generateSummary } from '@/lib/gemini';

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

    if (document.summary) {
      return NextResponse.json({ success: true, data: { summary: document.summary } }, { status: 200 });
    }

    const summary = await generateSummary(document.extractedText);

    document.summary = summary;
    await document.save();

    return NextResponse.json({ success: true, data: { summary } }, { status: 200 });
  } catch (error) {
    console.error('Summary generation error:', error);
    return NextResponse.json({ success: false, error: 'Failed to generate summary' }, { status: 500 });
  }
}
