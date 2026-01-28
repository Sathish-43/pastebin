import { NextResponse } from 'next/server';

let pastes = [];

export async function POST(request) {
    const { text, expiry } = await request.json();
    const id = pastes.length + 1;
    pastes.push({ id, text, expiry });
    return NextResponse.json({ id });
}

export async function GET(request, { params }) {
    const paste = pastes.find(p => p.id === parseInt(params.id));
    if (!paste) return NextResponse.json({ error: 'Paste not found' }, { status: 404 });
    return NextResponse.json(paste);
}