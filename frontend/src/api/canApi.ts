export async function startRecording(): Promise<void> {
  await fetch('/api/can/record/start', { method: 'POST' })
}

export async function stopRecording(): Promise<void> {
  const res = await fetch('/api/can/record/stop', { method: 'POST' })
  const blob = await res.blob()
  const disposition = res.headers.get('content-disposition') ?? ''
  const match = disposition.match(/filename="(.+)"/)
  const filename = match ? match[1] : 'can_log.csv'

  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  a.click()
  URL.revokeObjectURL(url)
}
