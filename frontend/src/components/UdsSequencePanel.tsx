import { useUDSSequence } from '../hooks/useUDSSequence'
import { UdsSequenceStepForm } from './UdsSequenceStepForm'
import { UdsSequenceStepList } from './UdsSequenceStepList'

const configInputCls = 'w-[96px] font-mono text-[12px] text-[var(--tx)] bg-[var(--card)] border border-[var(--border2)] rounded-[7px] px-[9px] py-[7px] outline-none'
const sectionHeaderCls = 'h-[30px] flex items-center mb-[9px]'
const sectionLabel = 'text-[11px] font-bold tracking-[0.05em] uppercase text-[var(--tx3)]'

export function UdsSequencePanel() {
  const { steps, config, autoRunning, currentAutoIndex, addStep, removeStep, moveStep, updateConfig, updateStepDelay, sendStep, runAll, stopAll, resetAll } = useUDSSequence()

  return (
    <div className="flex flex-col gap-[14px] px-5 py-4 min-h-full box-border">
      {/* Config bar */}
      <div data-testid="sequence-config-bar" className="flex items-end gap-[10px] px-[12px] py-2 bg-[var(--card3)] border border-[var(--border)] rounded-xl">
        <label className="flex flex-col gap-[4px]">
          <span className="text-[10.5px] text-[var(--tx3)] font-bold tracking-[0.04em] uppercase">Req ID</span>
          <input
            value={config.request_id.toString(16).toUpperCase()}
            onChange={(e) => { const v = parseInt(e.target.value, 16); if (!isNaN(v)) updateConfig({ request_id: v }) }}
            disabled={autoRunning}
            className={`${configInputCls} ${autoRunning ? 'opacity-40' : ''}`}
          />
        </label>
        <label className="flex flex-col gap-[4px]">
          <span className="text-[10.5px] text-[var(--tx3)] font-bold tracking-[0.04em] uppercase">Res ID</span>
          <input
            value={config.response_id.toString(16).toUpperCase()}
            onChange={(e) => { const v = parseInt(e.target.value, 16); if (!isNaN(v)) updateConfig({ response_id: v }) }}
            disabled={autoRunning}
            className={`${configInputCls} ${autoRunning ? 'opacity-40' : ''}`}
          />
        </label>
        <label className="flex flex-col gap-[4px]">
          <span className="text-[10.5px] text-[var(--tx3)] font-bold tracking-[0.04em] uppercase">Timeout (ms)</span>
          <input
            type="number"
            value={config.timeout}
            onChange={(e) => { const v = parseInt(e.target.value, 10); if (!isNaN(v)) updateConfig({ timeout: v }) }}
            disabled={autoRunning}
            className={`${configInputCls} ${autoRunning ? 'opacity-40' : ''}`}
          />
        </label>
      </div>

      <div className="flex gap-4 items-stretch flex-1">
        {/* Add Step */}
        <div className="flex-[1_1_0] flex flex-col min-w-0">
          <div data-testid="add-step-header" className={sectionHeaderCls}>
            <span className={sectionLabel}>Add Step</span>
          </div>
          <UdsSequenceStepForm onAdd={addStep} />
        </div>

        {/* Steps */}
        <div className="flex-[1.4_1_0] flex flex-col min-w-0">
          <div data-testid="steps-header" className={`${sectionHeaderCls} justify-between`}>
            <span className={sectionLabel}>
              Steps <span className="font-medium opacity-75 normal-case tracking-normal">({steps.length})</span>
            </span>
            <div className="flex gap-[6px]">
              {autoRunning ? (
                <button
                  onClick={stopAll}
                  className="px-3 py-[6px] rounded-[7px] border border-[var(--amber)] bg-[var(--amberbg)] text-[var(--amber)] text-[12px] font-semibold cursor-pointer"
                >
                  ■ Stop
                </button>
              ) : (
                <button
                  onClick={runAll}
                  disabled={steps.length === 0}
                  className={`px-3 py-[6px] rounded-[7px] border-none text-[12px] font-semibold ${steps.length === 0 ? 'bg-[var(--card2)] text-[var(--tx3)] cursor-not-allowed' : 'bg-[var(--accent)] text-white cursor-pointer'}`}
                >
                  ▶ Run All
                </button>
              )}
              <button
                onClick={resetAll}
                className="px-3 py-[6px] rounded-[7px] border border-[var(--border2)] bg-[var(--card)] text-[var(--tx2)] text-[12px] font-semibold cursor-pointer"
              >
                ↺ Reset
              </button>
            </div>
          </div>
          <div data-testid="steps-card" className="flex-1 bg-[var(--card3)] border border-[var(--border)] rounded-xl overflow-hidden">
            <UdsSequenceStepList
              steps={steps}
              currentAutoIndex={currentAutoIndex}
              autoRunning={autoRunning}
              onSendStep={sendStep}
              onRemoveStep={removeStep}
              onMoveStep={moveStep}
              onUpdateStepDelay={updateStepDelay}
            />
          </div>
        </div>
      </div>
    </div>
  )
}
