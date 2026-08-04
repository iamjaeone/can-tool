export interface CyclicEntryResponse {
  id: number
  data: number[]
  period_ms: number
  running: boolean
}

export async function fetchCyclicList(): Promise<CyclicEntryResponse[]> {
  return []
}
