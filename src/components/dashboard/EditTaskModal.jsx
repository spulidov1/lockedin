import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { useUIStore } from '@/stores/useUIStore'
import { TIERS, TIER_LABELS, FREQUENCIES, FREQUENCY_LABELS, MAX_TASK_NAME_LENGTH, MAX_TASK_NOTE_LENGTH } from '@/lib/constants'

const schema = z.object({
  name:      z.string().min(1, 'Task name is required').max(MAX_TASK_NAME_LENGTH),
  note:      z.string().max(MAX_TASK_NOTE_LENGTH).optional(),
  tier:      z.enum(['critical','high','medium','low']),
  frequency: z.enum(['daily','weekly','monthly']),
})

const TIER_STYLES = {
  critical: 'border-critical text-critical bg-critical/10',
  high:     'border-high text-high bg-high/10',
  medium:   'border-medium text-medium bg-medium/10',
  low:      'border-low text-low bg-low/10',
}

export function EditTaskModal({ onSave, onDelete }) {
  const { closeEditModal, editingTask, showToast } = useUIStore()

  const { register, handleSubmit, watch, setValue, formState: { errors, isSubmitting } } = useForm({
    resolver: zodResolver(schema),
    defaultValues: {
      name:      editingTask?.name      ?? '',
      note:      editingTask?.note      ?? '',
      tier:      editingTask?.tier      ?? 'medium',
      frequency: editingTask?.frequency ?? 'daily',
    },
  })

  const selectedTier = watch('tier')
  const selectedFreq = watch('frequency')

  async function onSubmit(data) {
    const { error } = await onSave(editingTask.id, data)
    if (error) {
      showToast(error, 'error')
    } else {
      showToast('Task updated', 'success')
      closeEditModal()
    }
  }

  async function handleDelete() {
    if (!confirm('Delete this task? This cannot be undone.')) return
    const { error } = await onDelete(editingTask.id)
    if (error) {
      showToast(error, 'error')
    } else {
      showToast('Task deleted', 'info')
      closeEditModal()
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
      onClick={(e) => { if (e.target === e.currentTarget) closeEditModal() }}>
      <div className="w-full max-w-md bg-[var(--surface)] border border-[var(--border2)] rounded-2xl shadow-2xl">
        <div className="flex items-center justify-between px-6 pt-6 pb-4 border-b border-[var(--border)]">
          <h2 className="font-display font-bold text-[15px] text-[var(--text)]">Edit Task</h2>
          <button onClick={closeEditModal} className="w-7 h-7 flex items-center justify-center rounded-lg hover:bg-[var(--surface2)] text-[var(--text-2)] hover:text-[var(--text)] transition-colors">
            <svg viewBox="0 0 24 24" className="w-4 h-4 stroke-current fill-none stroke-2"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
          </button>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="px-6 py-5 space-y-5">
          <div>
            <label className="block text-[9px] font-display font-bold uppercase tracking-[2px] text-[var(--text-3)] mb-2">Task Name</label>
            <input {...register('name')} autoFocus
              className="w-full px-4 py-3 rounded-lg bg-[var(--bg)] border border-[var(--border2)] text-[var(--text)] text-sm placeholder-[var(--text-3)] focus:outline-none focus:border-critical transition-colors" />
            {errors.name && <p className="text-critical text-xs mt-1">{errors.name.message}</p>}
          </div>

          <div>
            <label className="block text-[9px] font-display font-bold uppercase tracking-[2px] text-[var(--text-3)] mb-2">
              Note <span className="text-[var(--text-3)] normal-case tracking-normal font-normal">optional</span>
            </label>
            <input {...register('note')}
              className="w-full px-4 py-3 rounded-lg bg-[var(--bg)] border border-[var(--border2)] text-[var(--text)] text-sm placeholder-[var(--text-3)] focus:outline-none focus:border-[var(--border2)] transition-colors" />
          </div>

          <div>
            <label className="block text-[9px] font-display font-bold uppercase tracking-[2px] text-[var(--text-3)] mb-2">Importance Tier</label>
            <div className="flex gap-2 flex-wrap">
              {TIERS.map(t => (
                <button key={t} type="button" onClick={() => setValue('tier', t)}
                  className={`px-3.5 py-2 rounded-lg border text-[11px] font-display font-bold transition-all ${
                    selectedTier === t ? TIER_STYLES[t] : 'border-[var(--border2)] text-[var(--text-2)] hover:border-[var(--text-3)]'
                  }`}>
                  {TIER_LABELS[t]}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-[9px] font-display font-bold uppercase tracking-[2px] text-[var(--text-3)] mb-2">Frequency</label>
            <div className="flex gap-2">
              {FREQUENCIES.map(f => (
                <button key={f} type="button" onClick={() => setValue('frequency', f)}
                  className={`px-3.5 py-2 rounded-lg border text-[11px] font-display font-bold transition-all ${
                    selectedFreq === f
                      ? 'border-[var(--text-2)] text-[var(--text)] bg-[var(--surface2)]'
                      : 'border-[var(--border2)] text-[var(--text-2)] hover:border-[var(--text-3)]'
                  }`}>
                  {FREQUENCY_LABELS[f]}
                </button>
              ))}
            </div>
          </div>

          <div className="flex gap-3 pt-2">
            <button type="button" onClick={handleDelete}
              className="px-4 py-3 rounded-lg border border-critical/30 text-critical font-display font-bold text-sm hover:bg-red-900/20 transition-colors">
              Delete
            </button>
            <button type="button" onClick={closeEditModal}
              className="flex-1 py-3 rounded-lg border border-[var(--border2)] text-[var(--text-2)] font-display font-bold text-sm hover:bg-[var(--surface2)] transition-colors">
              Cancel
            </button>
            <button type="submit" disabled={isSubmitting}
              className="flex-1 py-3 rounded-lg bg-critical hover:bg-red-600 text-white font-display font-bold text-sm transition-all disabled:opacity-50 flex items-center justify-center gap-2">
              {isSubmitting ? <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : 'Save Changes'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
