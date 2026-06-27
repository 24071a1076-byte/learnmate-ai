import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/db';
import { ChatSession } from '@/models/ChatSession';
import { getAuthUser } from '@/lib/auth';

export async function GET(req: NextRequest) {
  try {
    const userId = await getAuthUser();
    if (!userId) {
      return NextResponse.json({ success: false, error: 'Not authenticated' }, { status: 401 });
    }

    await connectDB();

    const sessions = await ChatSession.find({ userId })
      .select('title documentTitle createdAt updatedAt')
      .sort({ updatedAt: -1 });

    return NextResponse.json({ success: true, data: sessions }, { status: 200 });
  } catch (error) {
    console.error('Chat history error:', error);
    return NextResponse.json({ success: false, error: 'Internal server error' }, { status: 500 });
  }
}
