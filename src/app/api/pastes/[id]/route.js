import { NextResponse } from 'next/server';
import dbConnect from '@/lib/db';
import Paste from '@/lib/models/Paste';

function getTestNow(request) {
  if (process.env.TEST_MODE === '1') {
    const testNowMs = request.headers.get('x-test-now-ms');
    if (testNowMs) {
      return new Date(parseInt(testNowMs));
    }
  }
  return new Date();
}

function isExpired(expires_at, now) {
  if (!expires_at) return false;
  return new Date(expires_at) <= now;
}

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

export async function GET(request, { params }) {
  try {
    await dbConnect();

    const { id } = params;
    const paste = await Paste.findById(id);

    if (!paste) {
      return NextResponse.json({ error: 'Paste not found' }, { status: 404 });
    }

    const now = getTestNow(request);

    // Check if expired
    if (isExpired(paste.expires_at, now)) {
      return NextResponse.json({ error: 'Paste not found' }, { status: 404 });
    }

    // Check if view limit exceeded
    if (paste.max_views && paste.view_count >= paste.max_views) {
      return NextResponse.json({ error: 'Paste not found' }, { status: 404 });
    }

    // Increment view count
    paste.view_count += 1;
    await paste.save();

    const remaining_views = paste.max_views ? paste.max_views - paste.view_count : null;
    const expires_at = paste.expires_at ? paste.expires_at.toISOString() : null;

    return NextResponse.json({
      content: paste.content,
      remaining_views,
      expires_at,
    });
  } catch (error) {
    console.error('Error fetching paste:', error);
    return NextResponse.json({ error: 'Failed to fetch paste' }, { status: 500 });
  }
}

export async function PUT(request, { params }) {
  try {
    await dbConnect();

    const { id } = params;
    const body = await request.json();
    const { content } = body;

    // Validation
    if (!content || typeof content !== 'string' || content.trim() === '') {
      return NextResponse.json(
        { error: 'content is required and must be a non-empty string' },
        { status: 400 }
      );
    }

    const paste = await Paste.findById(id);

    if (!paste) {
      return NextResponse.json({ error: 'Paste not found' }, { status: 404 });
    }

    const now = getTestNow(request);

    // Check if expired
    if (isExpired(paste.expires_at, now)) {
      return NextResponse.json({ error: 'Paste not found' }, { status: 404 });
    }

    // Update content and timestamp
    paste.content = content;
    paste.updated_at = new Date();
    await paste.save();

    return NextResponse.json({ message: 'Paste updated successfully' }, { status: 200 });
  } catch (error) {
    console.error('Error updating paste:', error);
    return NextResponse.json({ error: 'Failed to update paste' }, { status: 500 });
  }
}

export async function DELETE(request, { params }) {
  try {
    await dbConnect();

    const { id } = params;
    const paste = await Paste.findById(id);

    if (!paste) {
      return NextResponse.json({ error: 'Paste not found' }, { status: 404 });
    }

    const now = getTestNow(request);

    // Check if expired
    if (isExpired(paste.expires_at, now)) {
      return NextResponse.json({ error: 'Paste not found' }, { status: 404 });
    }

    await Paste.findByIdAndDelete(id);

    return NextResponse.json({ message: 'Paste deleted successfully' }, { status: 200 });
  } catch (error) {
    console.error('Error deleting paste:', error);
    return NextResponse.json({ error: 'Failed to delete paste' }, { status: 500 });
  }
}
