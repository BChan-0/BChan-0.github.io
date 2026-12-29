const q = new URLSearchParams(location.search)
const $ = id => document.getElementById(id)
const state = {
  scene: q.get('scene') || 'canyon',
  seed: +(q.get('seed') || 7),
  hue: '#' + (q.get('hue') || 'e23a1c'),
  at: +(q.get('at') || 0),
  mess: q.has('mess') ? +q.get('mess') : null
}
const rgb = hex => [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16) / 255)
const view = new Renderer($('c'))
const names = Object.keys(scenes)
let built

function render() {
  const key = [state.scene, state.seed, state.at, state.mess].join()
  World.mess = state.mess
  if (key !== built) view.load(scenes[state.scene](state.seed, state.at))
  built = key
  const wide = state.scene === 'scroll'
  view.resize(+(q.get('w') || (wide ? 2000 : 1100)), +(q.get('h') || (wide ? 800 : 1400)))
  view.draw({ paper: [1, 1, 1], black: [0, 0, 0], spot: rgb(state.hue) })
  $('info').textContent = `${state.scene} / ${state.seed} / ${state.mess === null ? 'auto' : state.mess ? 'messy' : 'tidy'}`
}

function spotOff() {
  if (state.hue === '#ffffff') state.hue = $('hue').value
  else state.hue = '#ffffff'
}

const keys = {
  n: () => state.seed++,
  p: () => state.seed--,
  s: () => (state.scene = names[(names.indexOf(state.scene) + 1) % names.length]),
  c: spotOff,
  m: () => (state.mess = state.mess === null ? 1 : state.mess ? 0 : null),
  ArrowRight: () => (state.at += 40),
  ArrowLeft: () => (state.at -= 40)
}
addEventListener('keydown', e => { if (keys[e.key]) { keys[e.key](); render() } })
for (const b of document.querySelectorAll('button')) b.onclick = () => { keys[b.dataset.k](); render() }
$('hue').value = state.hue
$('hue').oninput = e => { state.hue = e.target.value; render() }
if (q.has('bare')) document.body.className = 'bare'
render()
