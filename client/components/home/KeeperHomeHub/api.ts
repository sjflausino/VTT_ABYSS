export const API_URL =
  typeof window !== 'undefined' && (window.location.protocol === 'file:' || window.location.port === '5173')
    ? 'http://localhost:3000'
    : '';

export async function exportWorldBackup(worldId: string): Promise<boolean> {
  const res = await fetch(`${API_URL}/api/worlds/${worldId}/export`);
  if (!res.ok) return false;
  const data = await res.json();
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${worldId}-backup.json`;
  a.click();
  URL.revokeObjectURL(url);
  return true;
}

export async function postAuthPassword(payload: Record<string, unknown>) {
  const res = await fetch(`${API_URL}/api/auth/password`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  const data = await res.json().catch(() => ({}));
  return {
    ok: res.ok,
    data: data as { error?: string; users?: any[] },
  };
}
