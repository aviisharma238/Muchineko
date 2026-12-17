import { NextResponse } from 'next/server';
import {
  addLeaderboardEntry,
  readLeaderboard,
  validateLeaderboardEntry,
} from '@/lib/game/leaderboard';

export const dynamic = 'force-dynamic';

export async function GET() {
  const data = await readLeaderboard();
  return NextResponse.json(data, {
    headers: { 'Cache-Control': 'no-store' },
  });
}

export async function POST(request) {
  let body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { ok: false, error: 'Invalid JSON payload' },
      { status: 400 },
    );
  }

  const check = validateLeaderboardEntry(body);
  if (!check.valid) {
    return NextResponse.json(
      { ok: false, error: check.error },
      { status: 400 },
    );
  }

  const { leaderboard, rank } = await addLeaderboardEntry(
    check.board,
    check.entry,
  );

  return NextResponse.json(
    {
      ok: true,
      entry: check.entry,
      rank,
      leaderboard,
    },
    { status: 201 },
  );
}
