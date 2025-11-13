import { query } from '@/lib/db';
import { NextResponse } from 'next/server';

// READ ALL GAMES
export async function GET(request) {
  try {
    const results = await query('SELECT * FROM game', []);
    return NextResponse.json(results, { status: 200 });
  } catch (e) {
    return NextResponse.json({ message: e.message }, { status: 500 });
  }
}

// CREATE A NEW GAME
export async function POST(request) {
  try {
    const { G_ID, CONSOLE, SIZE } = await request.json();

    // Basic validation
    if (!G_ID || !CONSOLE || !SIZE) {
      return NextResponse.json({ message: 'Missing required fields' }, { status: 400 });
    }

    const sql = 'INSERT INTO game (G_ID, CONSOLE, SIZE) VALUES (?, ?, ?)';
    const params = [G_ID, CONSOLE, SIZE];
    
    const result = await query(sql, params);

    if (result.affectedRows === 1) {
      return NextResponse.json({ message: 'Game created', g_id: G_ID }, { status: 201 });
    } else {
      throw new Error('Failed to create game');
    }

  } catch (e) {
    return NextResponse.json({ message: e.message }, { status: 500 });
  }
}