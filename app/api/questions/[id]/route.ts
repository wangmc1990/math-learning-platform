import { NextRequest, NextResponse } from 'next/server';
import { loadBank } from '@/lib/bank.server';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

export async function GET(_req: NextRequest, { params }: { params: { id: string } }) {
  const q = loadBank().find((x) => x.id === params.id);
  if (!q) return NextResponse.json({ error: 'not_found' }, { status: 404 });
  return NextResponse.json(q);
}
