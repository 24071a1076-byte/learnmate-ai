import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/db';
import { DocumentModel } from '@/models/Document';
import { getAuthUser } from '@/lib/auth';

export async function GET(req: NextRequest) {
  try {
    const userId = await getAuthUser();
    if (!userId) {
      return NextResponse.json({ success: false, error: 'Not authenticated' }, { status: 401 });
    }

    await connectDB();

    const documents = await DocumentModel.find({ userId })
      .select('title fileName fileType fileSize createdAt')
      .sort({ createdAt: -1 });

    return NextResponse.json({ success: true, data: documents }, { status: 200 });
  } catch (error) {
    console.error('List documents error:', error);
    return NextResponse.json({ success: false, error: 'Internal server error' }, { status: 500 });
  }
}
