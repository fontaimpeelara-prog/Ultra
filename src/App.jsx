import React, { useState, useEffect, useCallback } from "react"
import { doc, getDoc, setDoc, onSnapshot, collection, getDocs } from 'firebase/firestore'
import { db } from './firebase.js'
import { DEFAULT_PLAN, PHASE_INFO, TLBL, TCLR, TCLRL, GEAR_CATS, FEEL, getPlan, weekStats, fmt } from './data/plan.js'

// ── Design tokens ──────────────────────────────────────────────────
const C = {
  pink: '#CC2D8F', pinkD: '#991172', pinkL: '#FCE8F5',
  bg: '#f4f2ee', sur: '#ffffff', bdr: '#e2e0d9', bdrl: '#eeece6',
  tx: '#17160f', mt: '#888680', sub: '#b9b7b0',
}

// ── localStorage helpers ───────────────────────────────────────────
const lg = k => { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : null } catch { return null } }
const ls = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)) } catch { } }

// ── Firebase helpers ───────────────────────────────────────────────
async function fbGet(path, id) {
  try { const d = await getDoc(doc(db, path, id)); return d.exists() ? d.data() : null } catch { return null }
}
async function fbSet(path, id, data) {
  try { await setDoc(doc(db, path, id), data, { merge: true }) } catch (e) { console.error('fbSet', e) }
}

// ── Atom components ────────────────────────────────────────────────
function Btn({ onClick, children, variant = 'ghost', style = {}, disabled = false }) {
  const base = {
    fontFamily: "'Open Sans',sans-serif", fontSize: 11, padding: '4px 10px', borderRadius: 6,
    cursor: disabled ? 'not-allowed' : 'pointer', border: '1px solid ' + C.bdr, background: 'none',
    color: C.tx, transition: 'background .15s', display: 'inline-flex', alignItems: 'center',
    gap: 4, opacity: disabled ? .5 : 1, lineHeight: 1.4, ...style,
  }
  const v = {
    ghost:  base,
    pink:   { ...base, background: C.pink,  color: '#fff', border: '1px solid ' + C.pink,  fontWeight: 600 },
    danger: { ...base, color: '#D85A30', borderColor: '#D85A30' },
  }
  return <button onClick={disabled ? undefined : onClick} style={v[variant] || base}>{children}</button>
}

function Field({ label, children, style = {} }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 3, ...style }}>
      <label style={{ fontSize: 10, color: C.mt, textTransform: 'uppercase', letterSpacing: '.06em', fontFamily: "'Open Sans',sans-serif" }}>{label}</label>
      {children}
    </div>
  )
}

const Input    = ({ style = {}, ...p }) => <input    style={{ fontFamily: "'Open Sans',sans-serif", fontSize: 12, padding: '5px 8px', borderRadius: 6, border: '1px solid ' + C.bdr, background: C.sur, ...style }} {...p} />
const Select   = ({ style = {}, ...p }) => <select   style={{ fontFamily: "'Open Sans',sans-serif", fontSize: 12, padding: '5px 8px', borderRadius: 6, border: '1px solid ' + C.bdr, background: C.sur, ...style }} {...p} />
const Textarea = ({ style = {}, ...p }) => <textarea style={{ fontFamily: "'Open Sans',sans-serif", fontSize: 12, padding: '6px 8px', borderRadius: 6, border: '1px solid ' + C.bdr, background: C.sur, resize: 'vertical', ...style }} {...p} />

function Tag({ type }) {
  return <span style={{ fontSize: 9, padding: '1px 6px', borderRadius: 99, fontWeight: 600, background: TCLRL[type] || '#eee', color: TCLR[type] || '#444' }}>{TLBL[type]}</span>
}

function Toast({ msg }) {
  if (!msg) return null
  return <div style={{ position: 'fixed', bottom: 24, left: '50%', transform: 'translateX(-50%)', background: C.tx, color: '#fff', padding: '10px 20px', borderRadius: 99, fontSize: 13, zIndex: 999, pointerEvents: 'none', whiteSpace: 'nowrap', fontFamily: "'Open Sans',sans-serif" }}>{msg}</div>
}

// ── Setup screen ───────────────────────────────────────────────────
function SetupScreen({ onRegister }) {
  const [name, setName] = useState('')
  return (
    <div style={{ minHeight: '100vh', background: C.bg, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20 }}>
      <div style={{ background: C.sur, border: '1px solid ' + C.bdr, borderRadius: 16, padding: '40px 36px', maxWidth: 420, width: '100%', textAlign: 'center' }}>
        <div style={{ width: 60, height: 60, background: C.pink, borderRadius: 14, display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 20px', fontSize: 28 }}>🏔️</div>
        <h1 style={{ fontFamily: "'Inter',sans-serif", fontWeight: 700, fontSize: 22, letterSpacing: '-.03em', marginBottom: 8 }}>Prépa Ultra Trail 100km</h1>
        <p style={{ color: C.mt, fontSize: 13, marginBottom: 28, lineHeight: 1.6 }}>
          Entrez votre prénom pour accéder à votre espace personnel et au plan partagé de l'équipe.
        </p>
        <Input
          placeholder="Votre prénom…"
          value={name}
          onChange={e => setName(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && name.trim() && onRegister(name)}
          style={{ width: '100%', fontSize: 15, padding: '10px 12px', marginBottom: 12 }}
          autoFocus
        />
        <button
          onClick={() => name.trim() && onRegister(name)}
          style={{ width: '100%', background: C.pink, color: '#fff', border: 'none', borderRadius: 8, padding: '11px 0', fontFamily: "'Open Sans',sans-serif", fontWeight: 600, fontSize: 14, cursor: 'pointer' }}
        >
          Commencer →
        </button>
        <p style={{ fontSize: 10, color: C.sub, marginTop: 16, lineHeight: 1.6 }}>
          Vos séances et matériel sont privés.<br />Le plan est partagé avec l'équipe.
        </p>
      </div>
    </div>
  )
}

// ── Header / Nav ───────────────────────────────────────────────────
function Header({ user, tab, setTab }) {
  const tabs = [
    { id: 'training', label: 'Mon entraînement', icon: '🏃' },
    { id: 'plan',     label: 'Plan partagé',      icon: '📋' },
    { id: 'gear',     label: 'Matériel',           icon: '🎒' },
    { id: 'overview', label: 'Groupe',             icon: '👥' },
  ]
  return (
    <div style={{ background: C.sur, borderBottom: '1px solid ' + C.bdr, position: 'sticky', top: 0, zIndex: 100 }}>
      <div style={{ maxWidth: 960, margin: '0 auto', padding: '0 16px', display: 'flex', alignItems: 'center' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '12px 0', marginRight: 16, flexShrink: 0 }}>
          <div style={{ width: 28, height: 28, background: C.pink, borderRadius: 6, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 15 }}>🏔️</div>
          <span style={{ fontFamily: "'Inter',sans-serif", fontWeight: 700, fontSize: 14, letterSpacing: '-.02em' }}>Ultra Trail</span>
        </div>
        <div style={{ display: 'flex', flex: 1, overflow: 'auto' }}>
          {tabs.map(t => (
            <button key={t.id} onClick={() => setTab(t.id)} style={{
              fontFamily: "'Open Sans',sans-serif", fontSize: 12, padding: '14px 12px', border: 'none',
              background: 'none', color: tab === t.id ? C.pink : C.mt, cursor: 'pointer',
              borderBottom: tab === t.id ? '2px solid ' + C.pink : '2px solid transparent',
              transition: 'color .15s', whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 5,
            }}>
              <span>{t.icon}</span>
              <span style={{ fontWeight: tab === t.id ? 600 : 400 }}>{t.label}</span>
            </button>
          ))}
        </div>
        <div style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: 7, padding: '0 0 0 16px', flexShrink: 0 }}>
          <div style={{ width: 28, height: 28, borderRadius: 99, background: C.pinkL, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 12, fontWeight: 700, color: C.pink, fontFamily: "'Inter',sans-serif" }}>
            {user[0].toUpperCase()}
          </div>
          <span style={{ fontSize: 12, color: C.mt, fontFamily: "'Open Sans',sans-serif" }}>{user}</span>
        </div>
      </div>
    </div>
  )
}

// ── Session form ───────────────────────────────────────────────────
function SessionForm({ form, setForm, isEdit, gear, onSave, onCancel }) {
  const f = (k, v) => setForm(prev => ({ ...prev, [k]: v }))
  return (
    <div style={{ borderTop: '1px solid ' + C.bdrl, padding: '12px 13px 14px 65px', background: '#f9f8f5' }}>
      <div style={{ fontFamily: "'Inter',sans-serif", fontSize: 11, fontWeight: 600, color: C.pink, textTransform: 'uppercase', letterSpacing: '.04em', marginBottom: 10 }}>
        {isEdit ? 'Modifier la séance' : 'Nouvelle séance'}
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(90px,1fr))', gap: 8, marginBottom: 10 }}>
        <Field label="Date"><Input type="date" value={form.date || ''} onChange={e => f('date', e.target.value)} /></Field>
        <Field label="Km"><Input type="number" min="0" step="0.5" value={form.km || ''} onChange={e => f('km', e.target.value)} placeholder="0" /></Field>
        <Field label="D+ (m)"><Input type="number" min="0" value={form.dplus || ''} onChange={e => f('dplus', e.target.value)} placeholder="0" /></Field>
        <Field label="Type">
          <Select value={form.type || 'base'} onChange={e => f('type', e.target.value)}>
            {Object.entries(TLBL).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
          </Select>
        </Field>
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 10 }}>
        <span style={{ fontSize: 10, color: C.mt, textTransform: 'uppercase', letterSpacing: '.05em', width: 60, flexShrink: 0 }}>Ressenti</span>
        {FEEL.map((emoji, i) => (
          <button key={i} onClick={() => f('feel', i + 1)} style={{
            fontSize: 19, cursor: 'pointer', opacity: (form.feel || 0) >= i + 1 ? 1 : .2,
            border: 'none', background: 'none', padding: 0, lineHeight: 1, transition: 'opacity .1s',
          }}>{emoji}</button>
        ))}
      </div>
      <Field label="Note" style={{ marginBottom: 10 }}>
        <Input value={form.note || ''} onChange={e => f('note', e.target.value)} placeholder="Sensations, terrain, incidents…" />
      </Field>
      {gear.length > 0 && (
        <Field label="Matériel utilisé" style={{ marginBottom: 10 }}>
          <div style={{ maxHeight: 100, overflowY: 'auto', padding: '6px 8px', background: C.sur, border: '1px solid ' + C.bdr, borderRadius: 6, display: 'flex', flexDirection: 'column', gap: 4 }}>
            {gear.map(g => {
              const cat = GEAR_CATS.find(c => c.id === g.category)
              const checked = (form.gearIds || []).includes(g.id)
              return (
                <label key={g.id} style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 11, cursor: 'pointer' }}>
                  <input type="checkbox" checked={checked} onChange={e => {
                    const ids = form.gearIds || []
                    f('gearIds', e.target.checked ? [...ids, g.id] : ids.filter(x => x !== g.id))
                  }} style={{ accentColor: C.pink }} />
                  <span style={{ width: 8, height: 8, borderRadius: '50%', background: cat?.color || C.mt, flexShrink: 0, display: 'inline-block' }} />
                  {g.name}
                </label>
              )
            })}
          </div>
        </Field>
      )}
      <div style={{ display: 'flex', gap: 8 }}>
        <Btn variant="pink" onClick={onSave}>✓ Enregistrer</Btn>
        <Btn onClick={onCancel}>Annuler</Btn>
      </div>
    </div>
  )
}

// ── Training view ──────────────────────────────────────────────────
function TrainingView({ user, plan, sessions, setSessions, gear, onSessUpdate }) {
  const [planOpenWeek, setPlanOpenWeek] = useState(null)
  const [addForm, setAddForm] = useState(null)
  const [form, setForm] = useState({})
  const [toast, setToast] = useState('')

  function showToast(msg) { setToast(msg); setTimeout(() => setToast(''), 2200) }

  function openAdd(week) { setAddForm({ week, editId: null }); setForm({ type: 'base', feel: 3 }) }
  function openEdit(week, sid) {
    const s = (sessions[week] || []).find(x => x.id === sid)
    if (!s) return
    setAddForm({ week, editId: sid }); setForm({ ...s })
  }

  async function saveSess() {
    const { week, editId } = addForm
    const entry = {
      id: editId || Date.now().toString(),
      date: form.date || '', km: parseFloat(form.km) || 0, dplus: parseFloat(form.dplus) || 0,
      type: form.type || 'base', feel: form.feel || 3, note: form.note || '',
      gearIds: form.gearIds || [],
    }
    const prev = sessions[week] || []
    const updated = editId ? prev.map(s => s.id === editId ? entry : s) : [...prev, entry]
    const next = { ...sessions, [week]: updated }
    setSessions(next)
    ls(`sess_w${week}`, updated)
    await onSessUpdate(next)
    setAddForm(null); setForm({})
    showToast('Séance enregistrée ✓')
  }

  async function delSess(week, sid) {
    if (!confirm('Supprimer cette séance ?')) return
    const updated = (sessions[week] || []).filter(s => s.id !== sid)
    const next = { ...sessions, [week]: updated }
    setSessions(next)
    ls(`sess_w${week}`, updated)
    await onSessUpdate(next)
    showToast('Supprimé')
  }

  const allSess = Object.values(sessions).flat()
  const totalKm = allSess.reduce((a, s) => a + (s.km || 0), 0)
  const totalDp = allSess.reduce((a, s) => a + (s.dplus || 0), 0)
  const totalSessN = allSess.length
  const weeksDone = Object.values(sessions).filter(a => a.length).length
  const planTotalKm = plan.reduce((a, p) => a + p.kmPlan, 0)
  const planTotalSess = plan.reduce((a, p) => a + p.sessions.length, 0)

  let lastPn = 0
  return (
    <div style={{ maxWidth: 820, margin: '0 auto', padding: '20px 16px' }}>
      {/* Summary cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(110px,1fr))', gap: 10, marginBottom: 20 }}>
        {[
          { lbl: 'Séances', val: totalSessN, sub: `/ ${planTotalSess} planifiées` },
          { lbl: 'Semaines', val: weeksDone, sub: '/ 16 réalisées' },
          { lbl: 'Km total', val: fmt(totalKm), sub: `plan : ${planTotalKm} km` },
          { lbl: 'D+ total', val: fmt(totalDp) + ' m', sub: 'parcourus' },
        ].map(m => (
          <div key={m.lbl} style={{ background: C.sur, border: '1px solid ' + C.bdr, borderRadius: 10, padding: '12px 14px' }}>
            <div style={{ fontSize: 10, color: C.mt, textTransform: 'uppercase', letterSpacing: '.05em', marginBottom: 4 }}>{m.lbl}</div>
            <div style={{ fontFamily: "'Inter',sans-serif", fontWeight: 700, fontSize: 20, letterSpacing: '-.03em' }}>{m.val}</div>
            <div style={{ fontSize: 10, color: C.sub }}>{m.sub}</div>
          </div>
        ))}
      </div>

      {/* Week cards */}
      {plan.map(p => {
        const phChanged = p.pn !== lastPn
        if (phChanged) lastPn = p.pn
        const ph = PHASE_INFO[p.pn]
        const weekSess = sessions[p.week] || []
        const stats = weekStats(weekSess)
        const isPlanOpen = planOpenWeek === p.week
        const isAdding = addForm?.week === p.week

        return (
          <div key={p.week}>
            {phChanged && (
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, margin: '20px 0 8px', paddingBottom: 6, borderBottom: '1px solid ' + C.bdr }}>
                <span style={{ fontFamily: "'Inter',sans-serif", fontSize: 12, fontWeight: 600, color: ph.color }}>{ph.name}</span>
                <span style={{ fontSize: 11, color: C.sub }}>{ph.range}</span>
              </div>
            )}
            <div style={{ background: C.sur, border: '1px solid ' + C.bdr, borderRadius: 10, marginBottom: 8, overflow: 'hidden' }}>
              {/* Header row */}
              <div style={{ display: 'grid', gridTemplateColumns: '52px 1fr auto', alignItems: 'center', padding: '10px 13px' }}>
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 3 }}>
                  <span style={{ fontFamily: "'Inter',sans-serif", fontWeight: 700, fontSize: 15, letterSpacing: '-.04em' }}>S{p.week < 10 ? '0' + p.week : p.week}</span>
                  <Tag type={p.type} />
                </div>
                <div style={{ padding: '0 10px' }}>
                  <div style={{ fontSize: 12, color: '#444' }}>
                    <b style={{ fontFamily: "'Inter',sans-serif" }}>~{p.kmPlan} km</b>
                    {' · '}
                    <b style={{ fontFamily: "'Inter',sans-serif" }}>{fmt(p.dpPlan)} m</b> D+
                    {' · '}{p.sessions.length} séances plan
                    {p.customized && <span style={{ fontSize: 9, background: C.pinkL, color: C.pinkD, padding: '1px 5px', borderRadius: 99, fontWeight: 600, marginLeft: 6 }}>modifié</span>}
                  </div>
                  {stats ? (
                    <div style={{ fontSize: 11, color: C.mt, marginTop: 2, display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
                      <span style={{ color: C.pinkD, fontFamily: "'Inter',sans-serif", fontWeight: 600 }}>✓ {fmt(stats.km)} km · {fmt(stats.dplus)} m D+</span>
                      {stats.feel ? <span style={{ fontSize: 15 }}>{FEEL[stats.feel - 1]}</span> : null}
                      <span style={{ color: C.sub }}>{stats.count} séance{stats.count > 1 ? 's' : ''}</span>
                    </div>
                  ) : (
                    <div style={{ fontSize: 11, color: C.sub, marginTop: 2 }}>Aucune séance saisie</div>
                  )}
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 5, alignItems: 'flex-end' }}>
                  <Btn variant="pink" onClick={() => openAdd(p.week)}>+ Séance</Btn>
                  <Btn onClick={() => setPlanOpenWeek(isPlanOpen ? null : p.week)}>
                    📋 Plan {isPlanOpen ? '▲' : '▼'}
                  </Btn>
                </div>
              </div>

              {/* Plan sessions */}
              {isPlanOpen && (
                <div style={{ borderTop: '1px solid ' + C.bdrl, padding: '10px 13px 12px 65px', background: '#f9f8f5' }}>
                  <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: 4 }}>
                    {p.sessions.map((s, i) => (
                      <li key={i} style={{ fontSize: 11, color: '#555', display: 'flex', gap: 6 }}>
                        <span style={{ color: C.pink, flexShrink: 0 }}>▸</span>{s}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Logged sessions */}
              {weekSess.length > 0 && (
                <div style={{ borderTop: '1px solid ' + C.bdrl }}>
                  {weekSess.map(s => {
                    const usedGear = (s.gearIds || []).map(id => gear.find(g => g.id === id)?.name).filter(Boolean)
                    const dateStr = s.date ? new Date(s.date + 'T12:00').toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' }) : ''
                    return (
                      <div key={s.id} style={{ display: 'flex', alignItems: 'flex-start', gap: 8, padding: '8px 13px 8px 65px', borderBottom: '1px solid ' + C.bdrl }}>
                        <div style={{ width: 7, height: 7, borderRadius: '50%', background: C.pink, flexShrink: 0, marginTop: 5 }} />
                        <div style={{ flex: 1, minWidth: 0 }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                            <span style={{ fontFamily: "'Inter',sans-serif", fontSize: 11, fontWeight: 600 }}>{fmt(s.km)} km · {fmt(s.dplus)} m D+</span>
                            {dateStr && <span style={{ fontSize: 10, color: C.mt }}>{dateStr}</span>}
                            {s.feel && <span style={{ fontSize: 15 }}>{FEEL[s.feel - 1]}</span>}
                            <Tag type={s.type || 'base'} />
                          </div>
                          {usedGear.length > 0 && <div style={{ fontSize: 10, color: C.mt, marginTop: 2 }}>🎒 {usedGear.join(', ')}</div>}
                          {s.note && <div style={{ fontSize: 11, color: '#666', fontStyle: 'italic', marginTop: 2 }}>{s.note}</div>}
                        </div>
                        <div style={{ display: 'flex', gap: 4, flexShrink: 0 }}>
                          <Btn onClick={() => openEdit(p.week, s.id)}>✏️</Btn>
                          <Btn variant="danger" onClick={() => delSess(p.week, s.id)}>🗑</Btn>
                        </div>
                      </div>
                    )
                  })}
                </div>
              )}

              {/* Add/edit form */}
              {isAdding && (
                <SessionForm
                  form={form} setForm={setForm}
                  isEdit={!!addForm.editId}
                  gear={gear}
                  onSave={saveSess}
                  onCancel={() => { setAddForm(null); setForm({}) }}
                />
              )}
            </div>
          </div>
        )
      })}
      <Toast msg={toast} />
    </div>
  )
}

// ── Plan view (shared) ─────────────────────────────────────────────
function PlanView({ plan, planOverrides, setPlanOverrides }) {
  const [editWeek, setEditWeek] = useState(null)
  const [form, setForm] = useState({})
  const [saving, setSaving] = useState(false)
  const [toast, setToast] = useState('')

  function showToast(msg) { setToast(msg); setTimeout(() => setToast(''), 2500) }

  function startEdit(p) {
    setEditWeek(p.week)
    setForm({ kmPlan: p.kmPlan, dpPlan: p.dpPlan, type: p.type, sessions: p.sessions.join('\n') })
  }

  async function saveWeekPlan() {
    setSaving(true)
    const sessions = form.sessions.split('\n').map(s => s.trim()).filter(Boolean)
    const updated = { ...planOverrides, [editWeek]: { kmPlan: parseFloat(form.kmPlan) || 0, dpPlan: parseFloat(form.dpPlan) || 0, type: form.type, sessions } }
    setPlanOverrides(updated)
    await fbSet('shared', 'plan', { overrides: updated })
    setEditWeek(null); setSaving(false)
    showToast('Plan mis à jour ✓ — visible par toute l\'équipe')
  }

  async function resetWeek(week) {
    if (!confirm('Réinitialiser la semaine au plan d\'origine ?')) return
    const updated = { ...planOverrides }; delete updated[week]
    setPlanOverrides(updated)
    await fbSet('shared', 'plan', { overrides: updated })
    showToast('Semaine réinitialisée')
  }

  let lastPn = 0
  return (
    <div style={{ maxWidth: 820, margin: '0 auto', padding: '20px 16px' }}>
      <div style={{ background: C.sur, border: '1px solid ' + C.bdr, borderRadius: 10, padding: '12px 16px', marginBottom: 16, fontSize: 12, color: C.mt, lineHeight: 1.6 }}>
        📋 <strong style={{ color: C.tx }}>Plan partagé</strong> — les modifications sont visibles par tous les participants en temps réel.
        Source : <a href="https://trail-addict.fr/plan-entrainement-ultra-trail-100km/" target="_blank" rel="noopener noreferrer" style={{ color: C.pink }}>trail-addict.fr</a>
      </div>
      {plan.map(p => {
        const ph = PHASE_INFO[p.pn]
        const phChanged = p.pn !== lastPn
        if (phChanged) lastPn = p.pn
        const isEditing = editWeek === p.week
        return (
          <div key={p.week}>
            {phChanged && (
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, margin: '20px 0 8px', paddingBottom: 6, borderBottom: '1px solid ' + C.bdr }}>
                <span style={{ fontFamily: "'Inter',sans-serif", fontSize: 12, fontWeight: 600, color: ph.color }}>{ph.name}</span>
                <span style={{ fontSize: 11, color: C.sub }}>{ph.range}</span>
              </div>
            )}
            <div style={{ background: C.sur, border: '1px solid ' + C.bdr, borderRadius: 10, marginBottom: 8, overflow: 'hidden' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 0, padding: '10px 13px' }}>
                <span style={{ fontFamily: "'Inter',sans-serif", fontWeight: 700, fontSize: 14, width: 44 }}>S{p.week < 10 ? '0' + p.week : p.week}</span>
                <Tag type={p.type} />
                <span style={{ fontSize: 12, marginLeft: 10, flex: 1, color: '#444' }}>
                  <b style={{ fontFamily: "'Inter',sans-serif" }}>{p.kmPlan} km</b> · <b style={{ fontFamily: "'Inter',sans-serif" }}>{fmt(p.dpPlan)} m</b> D+ · {p.sessions.length} séances
                  {p.customized && <span style={{ fontSize: 9, background: C.pinkL, color: C.pinkD, padding: '1px 5px', borderRadius: 99, fontWeight: 600, marginLeft: 6 }}>modifié</span>}
                </span>
                <div style={{ display: 'flex', gap: 5 }}>
                  <Btn onClick={() => isEditing ? setEditWeek(null) : startEdit(p)}>{isEditing ? '✕ Fermer' : '✏️ Modifier'}</Btn>
                  {p.customized && <Btn variant="danger" onClick={() => resetWeek(p.week)}>↺</Btn>}
                </div>
              </div>

              {isEditing ? (
                <div style={{ borderTop: '1px solid ' + C.bdrl, padding: '12px 13px 14px', background: '#f9f8f5' }}>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(90px,1fr))', gap: 8, marginBottom: 10 }}>
                    <Field label="Km cible"><Input type="number" value={form.kmPlan} onChange={e => setForm(f => ({ ...f, kmPlan: e.target.value }))} /></Field>
                    <Field label="D+ cible (m)"><Input type="number" value={form.dpPlan} onChange={e => setForm(f => ({ ...f, dpPlan: e.target.value }))} /></Field>
                    <Field label="Type">
                      <Select value={form.type} onChange={e => setForm(f => ({ ...f, type: e.target.value }))}>
                        {Object.entries(TLBL).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                      </Select>
                    </Field>
                  </div>
                  <Field label="Séances (une par ligne)" style={{ marginBottom: 10 }}>
                    <Textarea rows={6} value={form.sessions} onChange={e => setForm(f => ({ ...f, sessions: e.target.value }))} style={{ minHeight: 120 }} />
                  </Field>
                  <div style={{ display: 'flex', gap: 8 }}>
                    <Btn variant="pink" onClick={saveWeekPlan} disabled={saving}>{saving ? '…' : '✓ Enregistrer pour tous'}</Btn>
                    <Btn onClick={() => setEditWeek(null)}>Annuler</Btn>
                  </div>
                </div>
              ) : (
                <div style={{ borderTop: '1px solid ' + C.bdrl, padding: '10px 13px 12px 13px', background: '#f9f8f5' }}>
                  <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: 4 }}>
                    {p.sessions.map((s, i) => (
                      <li key={i} style={{ fontSize: 11, color: '#555', display: 'flex', gap: 6 }}>
                        <span style={{ color: C.pink, flexShrink: 0 }}>▸</span>{s}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </div>
        )
      })}
      <Toast msg={toast} />
    </div>
  )
}

// ── Gear view ──────────────────────────────────────────────────────
function GearView({ gear, setGear }) {
  const [form, setForm] = useState(null)
  const [toast, setToast] = useState('')
  function showToast(msg) { setToast(msg); setTimeout(() => setToast(''), 2000) }

  async function save() {
    const item = { id: form.id || 'g' + Date.now(), name: form.name || '', category: form.category || 'autre', notes: form.notes || '' }
    if (!item.name.trim()) { alert('Nom requis'); return }
    const updated = form.id ? gear.map(g => g.id === form.id ? item : g) : [...gear, item]
    setGear(updated); ls('gear', updated)
    setForm(null); showToast('Enregistré ✓')
  }

  async function del(id) {
    if (!confirm('Supprimer ?')) return
    const updated = gear.filter(g => g.id !== id)
    setGear(updated); ls('gear', updated)
    showToast('Supprimé')
  }

  const byCat = {}
  gear.forEach(g => { if (!byCat[g.category]) byCat[g.category] = []; byCat[g.category].push(g) })

  return (
    <div style={{ maxWidth: 600, margin: '0 auto', padding: '20px 16px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
        <h2 style={{ fontFamily: "'Inter',sans-serif", fontWeight: 700, fontSize: 16, letterSpacing: '-.02em' }}>Mon matériel</h2>
        <Btn variant="pink" onClick={() => setForm({ category: 'chaussures' })}>+ Ajouter</Btn>
      </div>

      {form && (
        <div style={{ background: C.sur, border: '1px solid ' + C.pink, borderRadius: 10, padding: 16, marginBottom: 16 }}>
          <div style={{ fontFamily: "'Inter',sans-serif", fontSize: 11, fontWeight: 600, color: C.pink, textTransform: 'uppercase', letterSpacing: '.05em', marginBottom: 12 }}>
            {form.id ? 'Modifier' : 'Ajouter du matériel'}
          </div>
          <div style={{ display: 'grid', gap: 10, marginBottom: 12 }}>
            <Field label="Nom"><Input value={form.name || ''} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} placeholder="ex: Hoka Speedgoat 7" autoFocus /></Field>
            <Field label="Catégorie">
              <Select value={form.category || 'autre'} onChange={e => setForm(f => ({ ...f, category: e.target.value }))}>
                {GEAR_CATS.map(c => <option key={c.id} value={c.id}>{c.label}</option>)}
              </Select>
            </Field>
            <Field label="Notes"><Input value={form.notes || ''} onChange={e => setForm(f => ({ ...f, notes: e.target.value }))} placeholder="Taille, km, état…" /></Field>
          </div>
          <div style={{ display: 'flex', gap: 8 }}>
            <Btn variant="pink" onClick={save}>✓ Enregistrer</Btn>
            <Btn onClick={() => setForm(null)}>Annuler</Btn>
          </div>
        </div>
      )}

      {gear.length === 0 && !form && (
        <div style={{ textAlign: 'center', padding: '40px 20px', color: C.sub, fontSize: 13 }}>
          Aucun matériel ajouté.<br />Commencez par vos chaussures 👟
        </div>
      )}

      {GEAR_CATS.map(cat => {
        const items = byCat[cat.id] || []
        if (!items.length) return null
        return (
          <div key={cat.id} style={{ marginBottom: 16 }}>
            <div style={{ fontSize: 10, color: C.mt, textTransform: 'uppercase', letterSpacing: '.06em', marginBottom: 6, display: 'flex', alignItems: 'center', gap: 5 }}>
              <span style={{ width: 8, height: 8, borderRadius: '50%', background: cat.color, display: 'inline-block' }} />
              {cat.label}
            </div>
            {items.map(g => (
              <div key={g.id} style={{ background: C.sur, border: '1px solid ' + C.bdr, borderRadius: 10, padding: '10px 13px', display: 'flex', alignItems: 'flex-start', gap: 10, marginBottom: 6 }}>
                <span style={{ width: 10, height: 10, borderRadius: '50%', background: cat.color, flexShrink: 0, marginTop: 3 }} />
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontFamily: "'Inter',sans-serif", fontWeight: 600, fontSize: 13 }}>{g.name}</div>
                  {g.notes && <div style={{ fontSize: 11, color: C.mt, fontStyle: 'italic', marginTop: 2 }}>{g.notes}</div>}
                </div>
                <div style={{ display: 'flex', gap: 5, flexShrink: 0 }}>
                  <Btn onClick={() => setForm({ ...g })}>✏️</Btn>
                  <Btn variant="danger" onClick={() => del(g.id)}>🗑</Btn>
                </div>
              </div>
            ))}
          </div>
        )
      })}
      <Toast msg={toast} />
    </div>
  )
}

// ── Overview view ──────────────────────────────────────────────────
function OverviewView({ currentUser }) {
  const [athletes, setAthletes] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    (async () => {
      try {
        const snap = await getDocs(collection(db, 'athletes'))
        const data = snap.docs.map(d => d.data()).sort((a, b) => b.totalKm - a.totalKm)
        setAthletes(data)
      } catch (e) { console.error(e) }
      setLoading(false)
    })()
  }, [])

  if (loading) return <div style={{ textAlign: 'center', padding: 40, color: C.mt, fontFamily: "'Open Sans',sans-serif" }}>Chargement…</div>

  const maxKm = Math.max(...athletes.map(a => a.totalKm), 1)

  return (
    <div style={{ maxWidth: 700, margin: '0 auto', padding: '20px 16px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
        <h2 style={{ fontFamily: "'Inter',sans-serif", fontWeight: 700, fontSize: 16, letterSpacing: '-.02em' }}>👥 Progression du groupe</h2>
        <span style={{ fontSize: 11, color: C.mt }}>{athletes.length} participant{athletes.length > 1 ? 's' : ''}</span>
      </div>

      {athletes.length === 0 && (
        <div style={{ textAlign: 'center', padding: 40, color: C.sub, fontSize: 13 }}>
          Aucun participant pour le moment.<br />Partagez l'URL de l'application à vos partenaires !
        </div>
      )}

      {athletes.map((a, i) => {
        const isMe = a.name === currentUser
        const pct = Math.round(a.totalKm / maxKm * 100)
        return (
          <div key={a.name} style={{ background: C.sur, border: '1px solid ' + (isMe ? C.pink : C.bdr), borderRadius: 10, padding: '14px 16px', marginBottom: 10, position: 'relative' }}>
            {isMe && <span style={{ position: 'absolute', top: 10, right: 12, fontSize: 9, background: C.pinkL, color: C.pinkD, padding: '2px 7px', borderRadius: 99, fontWeight: 600 }}>Vous</span>}
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 10 }}>
              <div style={{ width: 36, height: 36, borderRadius: 99, background: isMe ? C.pink : '#eae9e4', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: "'Inter',sans-serif", fontWeight: 700, fontSize: 14, color: isMe ? '#fff' : C.tx, flexShrink: 0 }}>
                {a.name[0].toUpperCase()}
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ fontFamily: "'Inter',sans-serif", fontWeight: 600, fontSize: 13 }}>{a.name}</div>
                <div style={{ fontSize: 10, color: C.mt }}>
                  {a.weeksDone} sem. · {a.totalSess} séance{a.totalSess > 1 ? 's' : ''}
                  {a.updated ? ' · ' + new Date(a.updated).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' }) : ''}
                </div>
              </div>
              <div style={{ textAlign: 'right' }}>
                <div style={{ fontFamily: "'Inter',sans-serif", fontWeight: 700, fontSize: 16, color: isMe ? C.pink : C.tx }}>{fmt(a.totalKm)}<span style={{ fontSize: 10, fontWeight: 400, color: C.mt }}> km</span></div>
                <div style={{ fontSize: 10, color: C.mt }}>{fmt(a.totalDplus)} m D+</div>
              </div>
            </div>
            <div style={{ height: 6, background: '#eae9e4', borderRadius: 99, overflow: 'hidden' }}>
              <div style={{ height: '100%', width: pct + '%', background: isMe ? C.pink : '#b0aea6', borderRadius: 99, transition: 'width .6s' }} />
            </div>
          </div>
        )
      })}
      <p style={{ fontSize: 10, color: C.sub, marginTop: 12, textAlign: 'center' }}>
        Se met à jour à chaque enregistrement de séance.
      </p>
    </div>
  )
}

// ── Root App ───────────────────────────────────────────────────────
export default function App() {
  const [ready, setReady] = useState(false)
  const [user, setUser] = useState(null)
  const [tab, setTab] = useState('training')
  const [planOverrides, setPlanOverrides] = useState({})
  const [sessions, setSessions] = useState({})
  const [gear, setGear] = useState([])

  useEffect(() => {
    (async () => {
      // Personal data from localStorage
      const u = lg('username')
      const g = lg('gear') || []
      const sess = {}
      for (let w = 1; w <= 16; w++) { const ws = lg(`sess_w${w}`); if (ws) sess[w] = ws }

      // Shared plan from Firebase
      const planDoc = await fbGet('shared', 'plan')
      const overrides = planDoc?.overrides || {}

      if (u) setUser(u)
      setPlanOverrides(overrides)
      setSessions(sess)
      setGear(g)
      setReady(true)
    })()
  }, [])

  // Real-time plan updates
  useEffect(() => {
    const unsub = onSnapshot(doc(db, 'shared', 'plan'), snap => {
      if (snap.exists()) setPlanOverrides(snap.data().overrides || {})
    }, err => console.error('plan listener', err))
    return () => unsub()
  }, [])

  async function register(name) {
    const n = name.trim()
    ls('username', n)
    setUser(n)
    // Push to Firebase athletes collection
    await fbSet('athletes', n, { name: n, totalKm: 0, totalDplus: 0, totalSess: 0, weeksDone: 0, updated: Date.now() })
  }

  async function updateSharedSummary(sess) {
    if (!user) return
    let totalKm = 0, totalDplus = 0, totalSess = 0, weeksDone = 0
    for (let w = 1; w <= 16; w++) {
      const ws = sess[w] || []
      if (ws.length) { weeksDone++; ws.forEach(s => { totalKm += s.km || 0; totalDplus += s.dplus || 0; totalSess++ }) }
    }
    await fbSet('athletes', user, { name: user, totalKm: Math.round(totalKm), totalDplus: Math.round(totalDplus), totalSess, weeksDone, updated: Date.now() })
  }

  const plan = getPlan(planOverrides)

  if (!ready) return (
    <div style={{ minHeight: '100vh', background: C.bg, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: "'Open Sans',sans-serif", color: C.mt }}>
      Chargement…
    </div>
  )

  if (!user) return <SetupScreen onRegister={register} />

  return (
    <div style={{ fontFamily: "'Open Sans',sans-serif", background: C.bg, minHeight: '100vh' }}>
      <Header user={user} tab={tab} setTab={setTab} />
      {tab === 'training' && <TrainingView user={user} plan={plan} sessions={sessions} setSessions={setSessions} gear={gear} onSessUpdate={updateSharedSummary} />}
      {tab === 'plan'     && <PlanView plan={plan} planOverrides={planOverrides} setPlanOverrides={setPlanOverrides} />}
      {tab === 'gear'     && <GearView gear={gear} setGear={setGear} />}
      {tab === 'overview' && <OverviewView currentUser={user} />}
    </div>
  )
}
