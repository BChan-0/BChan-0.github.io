const q = new URLSearchParams(location.search)
const $ = id => document.getElementById(id)
const names = Object.keys(scenes), any = names.filter(n => n !== 'scroll')
const state = {
  scene: names.includes(q.get('scene')) ? q.get('scene') : null,
  seed: +(q.get('seed') || 7),
  at: +(q.get('at') || 0)
}
// for testing
World.wear = { clean: 0.1, worn: 0.5, derelict: 0.95 }[q.get('wear')] ?? null
World.stone = q.has('mat') ? q.get('mat') === 'stone' : null
World.event = q.get('event')
World.flat = q.has('flat') ? q.get('flat') !== '0' : null
World.haze = q.has('haze') ? q.get('haze') !== '0' : null
World.variant = q.has('var') ? +q.get('var') : null
World.mess = q.has('mess') ? +q.get('mess') : null
World.form = q.get('form')

const view = new Renderer($('c'))
const fixed = q.has('w') && q.has('h') ? [+q.get('w'), +q.get('h')] : null
const kind = () => state.scene || any[deal(state.seed, any.length, 83)]
// same pixel count
const size = aspect => fixed || [Math.sqrt(1540000 * aspect), Math.sqrt(1540000 / aspect)].map(v => Math.round(v / 2) * 2)

function render() {
  const scene = scenes[kind()](state.seed, state.at)
  view.load(scene)
  let look = scene
  if (scene.ortho) {
    view.extra(scene.figure)
    view.resize(...(fixed || [2000, 800]))
  } else {
    look = compose(scene, { aspect: q.has('free') || !fixed ? 0 : fixed[0] / fixed[1], only: q.get('shot'), judge: l => view.judge(l) })
    if (q.has('cam')) look = fromCam(q.get('cam').split(',').map(Number), look)
    view.extra(look.figure)
    view.resize(...size(look.aspect))
  }
  view.draw({ paper: [1, 1, 1], black: [0, 0, 0], spot: [1, 1, 1] }, look)
  $('info').textContent = `${kind()} / ${state.seed}`
  document.title = `The City: ${kind()} ${state.seed} ${look.name || ''} ${look.worth ? look.worth.toFixed(2) : ''}`
}

// loading
let waiting = false
function busy() { return waiting }
const say = (text, stuck) => { $('load').className = text ? (stuck ? 'on stuck' : 'on') : ''; $('say').textContent = text }
function go() {
  $('info').textContent = `${kind()} / ${state.seed}`
  if (waiting) return
  waiting = true
  say('building')
  requestAnimationFrame(() => setTimeout(() => {
    try { render(); say('') } catch (e) { console.error(e); say(`seed ${state.seed} could not be built: ${e.message}`, true) }
    waiting = false
  }, 60))
}
$('c').addEventListener('webglcontextlost', () => say('the graphics card dropped the picture. Reload the page', true))

const keys = {
  n: () => state.seed++,
  p: () => state.seed--,
  t: () => (state.scene = [null, ...names][([null, ...names].indexOf(state.scene) + 1) % (names.length + 1)]),
  ArrowRight: () => (state.at += 40),
  ArrowLeft: () => (state.at -= 40)
}
addEventListener('keydown', e => { if (keys[e.key] && !e.metaKey && !e.ctrlKey) { keys[e.key](); go() } })
for (const b of document.querySelectorAll('button')) b.onclick = () => { keys[b.dataset.k](); go() }
if (q.has('bare')) document.body.className = 'bare'
// screenshots
q.has('bare') ? render() : go()
