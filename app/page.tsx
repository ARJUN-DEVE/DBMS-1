"use client";

import { useState, useEffect, ChangeEvent, FormEvent } from 'react';

// Define the shape of a Game object
interface Game {
  G_ID: string;
  CONSOLE: string;
  SIZE: number;
}

export default function Home() {
  // Typed state for the list of games
  const [games, setGames] = useState<Game[]>([]);
  
  // Typed state for the form inputs
  const [formData, setFormData] = useState<Game>({ G_ID: '', CONSOLE: '', SIZE: 0 });

  // (R)EAD - Fetch all games on component mount
  useEffect(() => {
    fetchGames();
  }, []);

  const fetchGames = async () => {
    try {
      const res = await fetch('/api/games');
      if (!res.ok) throw new Error('Failed to fetch games');
      const data: Game[] = await res.json();
      setGames(data);
    } catch (error) {
      console.error(error);
    }
  };

  // Handle form input changes with TypeScript event types
  const handleInputChange = (e: ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    
    // For the SIZE field, ensure we store it as a number
    const val = name === 'SIZE' ? parseInt(value, 10) || 0 : value;
    
    setFormData((prev) => ({ ...prev, [name]: val }));
  };

  // (C)REATE - Handle form submission
  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/games', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });

      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.message || 'Failed to create game');
      }
      
      // Clear form and refresh list
      setFormData({ G_ID: '', CONSOLE: '', SIZE: 0 });
      fetchGames(); 
    } catch (error) {
      console.error(error);
      alert('Error adding game');
    }
  };

  // (D)ELETE - Handle game deletion
  const handleDelete = async (g_id: string) => {
    if (!confirm('Are you sure you want to delete this game?')) return;
    
    try {
      const res = await fetch(`/api/games/${g_id}`, {
        method: 'DELETE',
      });

      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.message || 'Failed to delete game');
      }

      fetchGames();
    } catch (error) {
      console.error(error);
    }
  };

  // (U)PDATE - Simple prompt-based update
  const handleUpdate = async (g_id: string) => {
    const newConsole = prompt('Enter new console name:', 'PC');
    const sizeInput = prompt('Enter new size (GB):', '50');
    
    if (!newConsole || !sizeInput) return;

    const newSize = parseInt(sizeInput, 10);
    if (isNaN(newSize)) return;

    try {
      const res = await fetch(`/api/games/${g_id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ CONSOLE: newConsole, SIZE: newSize }),
      });

      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.message || 'Failed to update game');
      }

      fetchGames();
    } catch (error) {
      console.error(error);
    }
  };


  return (
    <main style={{ padding: '2rem', fontFamily: 'Arial' }}>
      <h1 style={{ marginBottom: '1rem' }}>Game Manager</h1>

      {/* CREATE Form */}
      <div style={{ marginBottom: '2rem', padding: '1rem', border: '1px solid #ccc', borderRadius: '8px' }}>
        <h2 style={{ marginTop: 0 }}>Add New Game</h2>
        <form onSubmit={handleSubmit} style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
          <input
            type="text"
            name="G_ID"
            placeholder="Game ID (e.g., g12)"
            value={formData.G_ID}
            onChange={handleInputChange}
            required
            style={{ padding: '8px' }}
          />
          <input
            type="text"
            name="CONSOLE"
            placeholder="Console (e.g., mobile)"
            value={formData.CONSOLE}
            onChange={handleInputChange}
            required
            style={{ padding: '8px' }}
          />
          <input
            type="number"
            name="SIZE"
            placeholder="Size (GB)"
            value={formData.SIZE || ''}
            onChange={handleInputChange}
            required
            style={{ padding: '8px' }}
          />
          <button type="submit" style={{ padding: '8px 16px', cursor: 'pointer', backgroundColor: '#0070f3', color: 'white', border: 'none', borderRadius: '4px' }}>
            Add Game
          </button>
        </form>
      </div>

      {/* READ List */}
      <h2>Games List</h2>
      <table style={{ width: '100%', borderCollapse: 'collapse', marginTop: '10px' }} border={1}>
        <thead>
          <tr style={{ backgroundColor: '#f0f0f0', textAlign: 'left' }}>
            <th style={{ padding: '10px' }}>ID</th>
            <th style={{ padding: '10px' }}>Console</th>
            <th style={{ padding: '10px' }}>Size (GB)</th>
            <th style={{ padding: '10px' }}>Actions</th>
          </tr>
        </thead>
        <tbody>
          {games.length > 0 ? (
            games.map((game) => (
              <tr key={game.G_ID}>
                <td style={{ padding: '10px' }}>{game.G_ID}</td>
                <td style={{ padding: '10px' }}>{game.CONSOLE}</td>
                <td style={{ padding: '10px' }}>{game.SIZE}</td>
                <td style={{ padding: '10px', display: 'flex', gap: '10px' }}>
                  <button 
                    onClick={() => handleUpdate(game.G_ID)}
                    style={{ padding: '5px 10px', cursor: 'pointer' }}
                  >
                    Update
                  </button>
                  <button 
                    onClick={() => handleDelete(game.G_ID)}
                    style={{ padding: '5px 10px', cursor: 'pointer', backgroundColor: '#e00', color: '#fff', border: 'none' }}
                  >
                    Delete
                  </button>
                </td>
              </tr>
            ))
          ) : (
            <tr>
              <td colSpan={4} style={{ padding: '20px', textAlign: 'center' }}>No games found in database.</td>
            </tr>
          )}
        </tbody>
      </table>
    </main>
  );
}