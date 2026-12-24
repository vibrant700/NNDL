import assert from 'node:assert/strict'
import {readFileSync, statSync} from 'node:fs'
import {fileURLToPath} from 'node:url'

const root = fileURLToPath(new URL('../docs/', import.meta.url))
for (const asset of ['index.html','playground.html','methods.html','results.html','app.js','app.css','mark.svg','assets/newsreader-normal.woff2','assets/dm-sans-normal.woff2']) {
  assert.ok(statSync(root + asset).size > 0, asset)
}
for (const page of ['index','playground','methods','results']) {
  assert.match(readFileSync(root + page + '.html', 'utf8'), new RegExp(`data-page="${page}"`))
}
function data(file, global) {
  const src = readFileSync(root + file, 'utf8').trim()
  const [variable, ...json] = src.split('=')
  assert.equal(variable.trim(), 'window.' + global)
  return JSON.parse(json.join('=').replace(/;$/, ''))
}
const demo = data('data/demo/index.js','DEMO_DATA')
const pi = data('data/pi/traces.js','PI_DATA')
const images = new Set()
function checkImage({image}) {
  assert.match(image, /^data\/(demo|pi)\/([\w-]+\/)*[\w-]+\.webp$/)
  assert.ok(statSync(root+image).size > 0, image)
  images.add(image)
}
for(const x of [...demo.captions,...demo.dishes]) {
  checkImage(x)
  for(const [task, scores] of Object.entries(demo.scores)) {
    const isCaption = task==='task1' || task==='task3_rl'
    if (isCaption !== !!x.predictions) continue
    const models = x.predictions || x[task]
    for(const id of Object.keys(scores)) assert.ok(models[id], String(x.id)+' '+task+' '+id)
  }
}
assert.equal(demo.dishes[0].pi.status, 'blend')
assert.equal(pi.rows.length, 2338)
assert.equal(new Set(pi.rows.map(r=>r.dish_id)).size, pi.rows.length)
assert.equal(pi.rows.reduce((n,r)=>n+r.trace.length,0), 9087)
for(const r of pi.rounds) {
  assert.equal(r.selected, 'v0')
  assert.equal(pi.rows.filter(row=>row.round===r.round).length,r.n_train)
}
let blends=0
for(const row of pi.rows) {
  checkImage(row)
  const {expert, prediction, target, delta, status, trace, dish_id} = row
  for(const v of [expert,prediction,target,delta]) assert.ok(v.length===5 && v.every(Number.isFinite),dish_id)
  const calc = trace.filter(t=>t.result.blend).at(-1)
  if(status==='blend') {
    assert.ok(calc?.action.items.length, dish_id)
    assert.equal(trace.at(-1).result.accepted,'blend')
    blends++
  }
  expert.forEach((x,i)=>{
    const a = status==='blend' ? calc.result.alpha[i] : 0
    const y = a ? x*(1-a) + a*calc.result.recipe[i] : x
    assert.ok(Math.abs(y-prediction[i])<1e-5 && Math.abs(y-x-delta[i])<1e-5,dish_id)
  })
}
assert.equal(blends,809)
const first = pi.rows.find(r=>r.dish_id==='dish_1563295334')
assert.ok(first.target.every((y,i)=>Math.abs(y-first.prediction[i])<Math.abs(y-first.expert[i])))
console.log(images.size,'images,',pi.rows.length,'training traces,',blends,'blended predictions checked.')
