export async function sendSingleShot(id: number, data: number[]): Promise<void> {
  const res = await fetch('/api/can/send', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ arbitration_id: id, data }),
  })
  if (!res.ok) {
    const detail = await res.json().then((j) => j.detail).catch(() => res.statusText)
    throw new Error(detail)
  }
}
