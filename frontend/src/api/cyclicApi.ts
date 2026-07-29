export interface CyclicEntryResponse {
  id: number
  data: number[]
  period_ms: number
  running: boolean
}

export async function fetchCyclicList(): Promise<CyclicEntryResponse[]> {
  const res = await fetch('/api/can/cyclic')
  if (!res.ok) throw new Error(await res.text())
  return res.json()
}
