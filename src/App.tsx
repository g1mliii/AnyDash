import { useState } from 'react';
import { invoke } from '@tauri-apps/api/core';
import { BACKEND_URL } from './config';

function App() {
  const [greeting, setGreeting] = useState('');
  const [healthStatus, setHealthStatus] = useState('');

  async function testIpc() {
    try {
      const result = await invoke<string>('greet', { name: 'AnyDash' });
      setGreeting(result);
    } catch (e) {
      setGreeting(`IPC error: ${String(e)}`);
    }
  }

  async function testBackend() {
    try {
      const response = await fetch(`${BACKEND_URL}/health`);
      const data = (await response.json()) as { status: string };
      setHealthStatus(`Backend: ${data.status}`);
    } catch {
      setHealthStatus('Backend: not reachable');
    }
  }

  return (
    <main
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        height: '100vh',
        gap: 'var(--space-md)',
      }}
    >
      <h1>AnyDash</h1>
      <p style={{ color: 'var(--color-text-dim)' }}>Foundation pipeline working.</p>

      <div style={{ display: 'flex', gap: 'var(--space-sm)' }}>
        <button onClick={testIpc}>Test IPC</button>
        <button onClick={testBackend}>Test Backend</button>
      </div>

      {greeting && <p>{greeting}</p>}
      {healthStatus && <p>{healthStatus}</p>}
    </main>
  );
}

export default App;
