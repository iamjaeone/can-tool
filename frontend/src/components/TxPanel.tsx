import { useCyclicMessages } from '../hooks/useCyclicMessages'
import { SingleShotForm } from './SingleShotForm'
import { CyclicList } from './CyclicList'

interface Props {
  sendControl: (msg: object) => void
}

const sectionLabel = 'text-[11px] font-bold tracking-[0.05em] uppercase text-[var(--tx3)] mb-[9px]'

export function TxPanel({ sendControl }: Props) {
  const { messages, add, remove, start, stop } = useCyclicMessages(sendControl)

  return (
    <div className="flex gap-4 items-stretch min-h-full px-5 py-4">
      {/* Single Shot */}
      <div className="flex-[1_1_0] flex flex-col min-w-0">
        <div className={sectionLabel}>Single Shot</div>
        <SingleShotForm />
      </div>
      {/* Cyclic */}
      <div className="flex-[1.5_1_0] flex flex-col min-w-0">
        <div className={sectionLabel}>Cyclic</div>
        <CyclicList messages={messages} onAdd={add} onRemove={remove} onStart={start} onStop={stop} />
      </div>
    </div>
  )
}
