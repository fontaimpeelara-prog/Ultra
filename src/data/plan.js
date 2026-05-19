export const DEFAULT_PLAN = [
  { week:1, pn:1, kmPlan:37, dpPlan:300, type:'base',
    sessions:['Endurance fondamentale 1h – terrain vallonné','8 × 1min en côte (récup en redescendant)','Renforcement musculaire 45min (squats, fentes, gainage)','Sortie longue 2h – terrain varié, montées et descentes','Récupération active 1h – terrain plat'] },
  { week:2, pn:1, kmPlan:40, dpPlan:500, type:'base',
    sessions:['Endurance fondamentale 1h15 – sentiers vallonnés','6 × 2min en côte + renforcement (fentes, gainage)','Sortie longue 2h15 – terrain technique +500m D+','Footing de récupération 45min'] },
  { week:3, pn:1, kmPlan:41, dpPlan:700, type:'base',
    sessions:['Endurance + accélérations 1h (10 × 30sec)','5 × 3min en côte – allure modérée','Sortie longue 2h30 – +700m D+','Récupération active 1h'] },
  { week:4, pn:1, kmPlan:41, dpPlan:800, type:'base',
    sessions:['Endurance fondamentale 1h15','Renforcement musculaire 45min','Sortie longue 3h – +800m D+ (avec sac)','Récupération active 1h'] },
  { week:5, pn:2, kmPlan:44, dpPlan:900, type:'intensif',
    sessions:['Endurance + fractionné 1h (8 × 1min rapide)','6 × 3min en côte + 30min renforcement','Sortie longue 3h – +900m D+','Récupération 45min'] },
  { week:6, pn:2, kmPlan:52, dpPlan:1000, type:'intensif',
    sessions:['Endurance fondamentale 1h30','6 × 4min en côte','Sortie longue 3h15 – +1000m D+','Technique de descente 1h'] },
  { week:7, pn:2, kmPlan:50, dpPlan:1200, type:'intensif',
    sessions:['Endurance + fractionné 1h (10 × 1min rapide)','5 × 3min en côte + renforcement 45min','Sortie longue 3h30 – +1200m D+','Récupération active 1h'] },
  { week:8, pn:2, kmPlan:52, dpPlan:1500, type:'intensif',
    sessions:['Endurance fondamentale 1h15','8 × 2min en côte','Sortie longue 4h – +1500m D+','Récupération 45min'] },
  { week:9, pn:3, kmPlan:57, dpPlan:1600, type:'intensif',
    sessions:['Endurance + accélérations 1h15 (8 × 45sec)','5 × 5min en côte – allure modérée','Sortie longue 4h15 – +1600m D+','Récupération active 1h'] },
  { week:10, pn:3, kmPlan:58, dpPlan:1700, type:'intensif',
    sessions:['Endurance fondamentale 1h30','Renforcement 45min + 4 × 2min en côte','Sortie longue 4h30 – +1700m D+','Récupération 45min'] },
  { week:11, pn:3, kmPlan:64, dpPlan:2000, type:'intensif',
    sessions:['Endurance + fractionné 1h15 (10 × 1min rapide)','6 × 4min en côte + 30min technique descente','Sortie longue 5h – +2000m D+','Récupération 1h – footing très léger'] },
  { week:12, pn:3, kmPlan:67, dpPlan:2000, type:'intensif',
    sessions:['Endurance + accélérations 1h30 (8 × 30sec)','4 × 2min en côte + 30min renforcement','Sortie longue 5h15 – +2000m D+','Récupération 1h – allure lente'] },
  { week:13, pn:4, kmPlan:52, dpPlan:1200, type:'intensif',
    sessions:['Endurance + accélérations 1h (6 × 45sec)','4 × 3min en côte','PPG – préparation physique générale','Sortie longue 4h – +1200m D+','Récupération active 1h'] },
  { week:14, pn:4, kmPlan:67, dpPlan:2000, type:'intensif',
    sessions:['Endurance fondamentale 1h15','3 × 4min en côte','Sortie longue 6h – +2000m D+','Récupération 45min'] },
  { week:15, pn:5, kmPlan:38, dpPlan:800, type:'decharge',
    sessions:['Footing endurance légère 1h','6 × 1min en côte','PPG','Sortie longue 2h30 – +800m D+','Récupération 45min'] },
  { week:16, pn:5, kmPlan:15, dpPlan:0, type:'race',
    sessions:['Lundi–Mercredi : sorties légères 30–40min','Jeudi : yoga, étirements légers','Vendredi : repos complet','Samedi : ULTRA TRAIL 100KM !'] },
]

export const PHASE_INFO = {
  1: { name:'Base', range:'S1–S4', color:'#3A75C4' },
  2: { name:'Développement', range:'S5–S8', color:'#B06820' },
  3: { name:'Spécifique ultra', range:'S9–S12', color:'#8B3A1D' },
  4: { name:'Pic', range:'S13–S14', color:'#A32D2D' },
  5: { name:'Affûtage / Course', range:'S15–S16', color:'#CC2D8F' },
}

export const TLBL = { base:'Base', intensif:'Intensif', decharge:'Décharge', recup:'Récup', race:'Course' }
export const TCLR = { base:'#3A75C4', intensif:'#B06820', decharge:'#CC2D8F', recup:'#0F6E56', race:'#A32D2D' }
export const TCLRL = { base:'#E6F1FB', intensif:'#FAEEDA', decharge:'#FCE8F5', recup:'#E1F5EE', race:'#FCEBEB' }

export const GEAR_CATS = [
  { id:'chaussures', label:'Chaussures',  color:'#CC2D8F' },
  { id:'sac',        label:'Sac / Gilet', color:'#3A75C4' },
  { id:'vetements',  label:'Vêtements',   color:'#B06820' },
  { id:'batons',     label:'Bâtons',      color:'#0F6E56' },
  { id:'montre',     label:'Montre GPS',  color:'#7F77DD' },
  { id:'frontale',   label:'Frontale',    color:'#BA7517' },
  { id:'autre',      label:'Autre',       color:'#888680' },
]

export const FEEL = ['😰','😟','😐','😊','🤩']

export function getPlan(overrides = {}) {
  return DEFAULT_PLAN.map(p => {
    const o = overrides[p.week] || {}
    return {
      ...p,
      kmPlan:     o.kmPlan     ?? p.kmPlan,
      dpPlan:     o.dpPlan     ?? p.dpPlan,
      type:       o.type       || p.type,
      sessions:   o.sessions   || p.sessions,
      customized: !!overrides[p.week],
    }
  })
}

export function weekStats(sessions = []) {
  if (!sessions.length) return null
  const km    = sessions.reduce((a, s) => a + (s.km    || 0), 0)
  const dplus = sessions.reduce((a, s) => a + (s.dplus || 0), 0)
  const feels = sessions.filter(s => s.feel).map(s => s.feel)
  const feel  = feels.length ? Math.round(feels.reduce((a, b) => a + b) / feels.length) : 0
  return { km, dplus, feel, count: sessions.length }
}

export function fmt(n) { return Math.round(n).toLocaleString('fr-FR') }
