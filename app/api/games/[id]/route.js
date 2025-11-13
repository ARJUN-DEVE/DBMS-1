import { query } from '@/lib/db';
import { NextResponse } from 'next/server';

// READ A SINGLE GAME
export async function GET(request, { params }) {
  const { id } = params; // 'id' comes from the folder name [id]

  try {
    const sql = 'SELECT * FROM game WHERE G_ID = ?';
    const results = await query(sql, [id]);

    if (results.length === 0) {
      return NextResponse.json({ message: 'Game not found' }, { status: 404 });
    }
    
    return NextResponse.json(results[0], { status: 200 });
  } catch (e) {
    return NextResponse.json({ message: e.message }, { status: 500 });
  }
}

// UPDATE A GAME
export async function PUT(request, { params }) {
  const { id } = params;
  
  try {
    const { CONSOLE, SIZE } = await request.json();

    if (!CONSOLE || !SIZE) {
      return NextResponse.json({ message: 'Missing required fields' }, { status: 400 });
    }

    const sql = 'UPDATE game SET CONSOLE = ?, SIZE = ? WHERE G_ID = ?';
    const updateParams = [CONSOLE, SIZE, id];
    
    const result = await query(sql, updateParams);

    if (result.affectedRows === 0) {
      return NextResponse.json({ message: 'Game not found or no changes made' }, { status: 404 });
    }
    
    return NextResponse.json({ message: 'Game updated', g_id: id }, { status: 200 });

  } catch (e) {
    return NextResponse.json({ message: e.message }, { status: 500 });
  }
}

// DELETE A GAME
export async function DELETE(request, { params }) {
  const { id } = params;

  try {
    const sql = 'DELETE FROM game WHERE G_ID = ?';
    const result = await query(sql, [id]);

    if (result.affectedRows === 0) {
      return NextResponse.json({ message: 'Game not found' }, { status: 404 });
    }
    
    return NextResponse.json({ message: 'Game deleted' }, { status: 200 });

  } catch (e) {
    return NextResponse.json({ message: e.message }, { status: 500 });
  }
}