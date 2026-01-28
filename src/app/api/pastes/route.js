import { NextResponse } from 'next/server';
import dbConnect from '@/lib/db';
import Paste from '@/lib/models/Paste';

export async function POST(request) {
  try {
    await dbConnect();
    
    const body = await request.json();
    const { content, ttl_seconds, max_views } = body;

    // Validation
    if (!content || typeof content !== 'string' || content.trim() === '') {
      return NextResponse.json(
        { error: 'content is required and must be a non-empty string' },
        { status: 400 }
      );
    }

    if (ttl_seconds !== undefined && (typeof ttl_seconds !== 'number' || ttl_seconds < 1)) {
      return NextResponse.json(
        { error: 'ttl_seconds must be an integer >= 1' },
        { status: 400 }
      );
    }

    if (max_views !== undefined && (typeof max_views !== 'number' || max_views < 1)) {
      return NextResponse.json(
        { error: 'max_views must be an integer >= 1' },
        { status: 400 }
      );
    }

    // Calculate expires_at
    let expires_at = null;
    if (ttl_seconds) {
      const now = new Date();
      expires_at = new Date(now.getTime() + ttl_seconds * 1000);
    }

    const paste = new Paste({
      content,
      ttl_seconds: ttl_seconds || null,
      max_views: max_views || null,
      expires_at,
    });

    await paste.save();

    const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000';
    const url = `${baseUrl}/p/${paste._id}`;

    return NextResponse.json({ id: paste._id.toString(), url }, { status: 201 });
  } catch (error) {
    console.error('Error creating paste:', error);
    return NextResponse.json({ error: 'Failed to create paste' }, { status: 500 });
  }
}
