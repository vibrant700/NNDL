import React, { useState, useRef, useEffect } from 'react'
import { ArrowLeft, ArrowRight, ArrowUpRight, Check, ChevronDown, Eye, EyeOff, Highlighter, Shuffle, RotateCcw } from 'lucide-react'
import './play.css'

const fields = ['total_weight_g', 'total_calories_kcal', 'protein_g', 'fat_g', 'carbohydrate_g']
const units = ['g', 'kcal', 'g', 'g', 'g']
const labels = en => en ? ['Weight', 'Calories', 'Protein', 'Fat', 'Carbs'] : ['总重量', '热量', '蛋白质', '脂肪', '碳水']
const text = x => typeof x === 'string' && x.trim() ? x.trim() : '—'
const fmt = (x, places = 1) => Number.isFinite(x) ? x.toFixed(places) : '—'
const sentence = x => {
  const s = text(x).replace(/\s+([.,!?])/g, '$1').replace(/\s+-\s+/g, '-')
  return s.charAt(0).toUpperCase() + s.slice(1)
}
const ordinal = x => String(x).padStart(2, '0')

function Gallery({ en, samples, index, setIndex, isCaption }) {
  const item = samples[index]
  const rail = useRef(null)
  const select = n => setIndex((n + samples.length) % samples.length)
  const prev = en ? 'Previous image' : '上一张'
  const next = en ? 'Next image' : '下一张'
  useEffect(() => {
    const el = rail.current
    const active = el?.children[index]
    if (active) el.scrollLeft = active.offsetLeft - (el.clientWidth - active.offsetWidth) / 2
  }, [index, isCaption])
  return <div className="pg-gallery" onKeyDown={e => {
    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
      e.preventDefault()
      select(index + (e.key === 'ArrowLeft' ? -1 : 1))
      if (rail.current?.contains(e.target)) {
        rail.current.children[(index + samples.length + (e.key === 'ArrowLeft' ? -1 : 1)) % samples.length]?.focus({ preventScroll: true })
      }
    }
  }}>
    <div className="pg-photo">
      <img src={item.image} alt={en ? item.name : item.zh} />
      <div className="pg-overlay">
        <div>
          <span>{isCaption ? 'Food500Cap' : 'Nutrition5k'} &nbsp; / &nbsp; {isCaption ? '#' + item.id : item.id}</span>
          <strong aria-live="polite">{en ? item.name : item.zh}</strong>
        </div>
        <div className="pg-arrows">
          <button aria-label={prev} title={prev} onClick={() => select(index - 1)}><ArrowLeft size={19} /></button>
          <button aria-label={next} title={next} onClick={() => select(index + 1)}><ArrowRight size={19} /></button>
        </div>
      </div>
    </div>
    <div className="pg-thumbs" ref={rail} role="group" aria-label={en ? 'Examples' : '样本选择'}>
      {samples.map((s, n) => <button key={s.id} onClick={() => select(n)}
        aria-pressed={index === n} title={en ? s.name : s.zh} tabIndex={index === n ? 0 : -1}>
        <img src={s.image} alt={en ? s.name : s.zh} loading="lazy" />
      </button>)}
    </div>
    <div className="pg-meta">
      <span><b>{ordinal(index + 1)}</b> / {samples.length} &nbsp; · &nbsp; {en ? 'Saved test predictions' : '测试集预计算结果'}</span>
      <button onClick={() => select(index + 1 + Math.floor(Math.random() * (samples.length - 1)))}>
        <Shuffle size={15} />{en ? 'Shuffle' : '随机样本'}
      </button>
    </div>
  </div>
}

function Choose({ title, value, onChange, options }) {
  return <label className="pg-choose">
    <select aria-label={title} value={value} onChange={e => onChange(e.target.value)}>
      {Object.entries(options).map(([key, label]) => <option key={key} value={key}>{key} · {label}</option>)}
    </select>
    <ChevronDown size={16} />
  </label>
}

function Modes({ options, active, setActive, title }) {
  return <div className="pg-modes" role="group" aria-label={title}>
    {options.map((name, i) => <button key={i} aria-pressed={active === i}
      onClick={() => setActive(i)}>{name}</button>)}
  </div>
}

const stop = new Set('a the an on of in is with made on to at for and from are some it there its by served has topped'.split(' '))
function Captions({ en, item }) {
  const [models, setModels] = useState(['E1', 'E6'])
  const [highlight, setHighlight] = useState(true)
  const [showRef, setShowRef] = useState(true)
  const names = { E1: 'ViT + Transformer', E2: 'GRPO · CIDEr-D', E3: en ? 'GRPO · Composite' : 'GRPO · 综合奖励',
    E4: 'Optuna', E5: 'Optuna + GRPO · CIDEr-D', E6: en ? 'Optuna + GRPO · Composite' : 'Optuna + GRPO · 综合奖励' }
  const words = new Set(text(item.reference).toLowerCase().match(/[a-z]+/g))
  function mark(s) {
    return sentence(s).split(/([a-z]+)/i).map((part, i) => {
      const w = part.toLowerCase()
      return highlight && words.has(w) && !stop.has(w) ? <mark key={i}>{part}</mark> : part
    })
  }
  return <>
    <div className="pg-actions">
      <button aria-pressed={highlight} onClick={() => setHighlight(!highlight)}>
        <Highlighter size={16}/>{en ? 'Words in reference' : '高亮与标注重合的词'}
      </button>
      <button aria-expanded={showRef} onClick={() => setShowRef(!showRef)}>
        {showRef ? <EyeOff size={16}/> : <Eye size={16}/>}
        {showRef ? (en ? 'Hide reference' : '隐藏标注') : (en ? 'Show reference' : '显示标注')}
      </button>
    </div>
    {models.map((key, i) => <div className="pg-caption" key={i}>
      <div className="pg-line">
        <span className="pg-letter">{i === 0 ? 'A' : 'B'}</span>
        <Choose title={(en ? 'Model ' : '模型 ') + (i ? 'B' : 'A')} value={key} options={names}
          onChange={k => setModels(i === 0 ? [k, models[1] === k ? key : models[1]] : [models[0] === k ? key : models[0], k])}/>
      </div>
      <p lang="en" aria-live="polite">{mark(item.predictions?.[key])}</p>
    </div>)}
    {showRef && <div className="pg-caption pg-reference">
      <div className="pg-line"><Check size={16} />{en ? 'Reference caption' : '人工标注'}</div>
      <p lang="en">{text(item.reference)}</p>
    </div>}
  </>
}

function Ingredients({ en, item }) {
  const [model, setModel] = useState('8')
  const [view, setView] = useState(0)
  const sample = (view === 1 ? item.target : item.task2?.[model]) || {}
  const items = Array.isArray(sample.items) ? sample.items : []
  const max = Math.max(1, ...items.map(z => Number.isFinite(z?.weight_g) ? z.weight_g : 0))
  return <>
    <Modes title={en ? 'Display' : '展示方式'} options={en ? ['Prediction', 'Ground truth', 'JSON'] : ['模型预测', '真实标注', 'JSON']}
      active={view} setActive={setView}/>
    <div className="pg-model">
      {view === 1 ? <span className="pg-line"><Check size={16}/>Nutrition5k · {en ? 'Annotation' : '真实标注'}</span>
        : <Choose value={model} title={en ? 'Model' : '模型选择'} onChange={setModel} options={{ 7:'QLoRA · 4-bit', 8:'LoRA · BF16' }} />}
      <span>{view === 1 ? '' : 'Qwen2.5-VL-3B'}</span>
    </div>
    {view === 2 ? <pre className="pg-json" tabIndex={0}>{JSON.stringify(sample, null, 2)}</pre> : <>
      <div className="pg-row pg-muted"><span>{en ? 'Ingredients' : '食材清单'} · {items.length}</span>
        <span>{en ? 'Weight' : '重量'}</span></div>
      <div className="pg-bars" key={model + view + item.id} tabIndex={items.length > 5 ? 0 : undefined}>
        {items.map((z,i) => <div key={i} className="pg-bar">
          <span lang="en">{text(z?.name)}</span>
          <i><span style={{ width: (Number.isFinite(z?.weight_g) ? Math.max(0,z.weight_g / max * 100) : 0) + '%' }}/></i>
          <span>{fmt(z?.weight_g)} g</span>
        </div>)}
        {!items.length && <p>{en ? 'No items recorded' : '暂无食材记录'}</p>}
      </div>
      <div className="pg-big"><strong>{fmt(sample.total_calories_kcal)}</strong> kcal
        <span>{en ? 'Total' : '整盘'} &nbsp;{fmt(sample.total_weight_g)} g</span>
      </div>
      <div className="pg-macros">{fields.slice(2).map((f,i) =>
        <div key={f}><span>{labels(en)[i+2]}</span><b>{fmt(sample[f])} g</b></div>)}
      </div>
      <small className="pg-note">{view === 1 ? (en ? 'Recorded weights and nutrition for this plate.' : '该样本记录的食材重量及整盘营养值。')
        : (en ? 'Item weights and plate totals are predicted independently.' : '单项重量与整盘总量由两个回归头独立预测。')}</small>
    </>}
  </>
}

function AgentEvidence({ en, item }) {
  const pi = item.pi || {}
  const trace = Array.isArray(pi.trace) ? pi.trace : []
  const notes = {
    inspect_geometry: en ? 'Geometry' : '几何检查',
    lookup_foods: en ? 'Food lookup' : '知识库检索',
    check_recipe: en ? 'Recipe estimate' : '配方核算',
    commit: en ? 'Final decision' : '提交决策'
  }
  const blend = pi.status === 'blend'
  const initial = item.task3?.['10']?.total_calories_kcal
  const final = item.task3?.['Pi-12C']?.total_calories_kcal
  const decision = blend ? (en ? 'Blend estimates' : '融合配方估算') : (en ? 'Keep expert' : '保留专家预测')
  return <div className="pg-agent">
    <div className="pg-model"><b>Pi-12C</b><span>{en ? 'Saved calls' : '实际调用'} · {trace.length}</span></div>
    {trace.map(({ action:a = {}, result:r = {} },i) => {
      const tool = a.tool
      let summary
      if (tool === 'inspect_geometry') summary = fmt(r.volume_cm3) + ' cm³'
      if (tool === 'lookup_foods') summary = a.names?.join(', ')
      if (tool === 'check_recipe') summary = r.blocked?.length ? (en ? 'Blocked' : '未通过约束') : fmt(r.recipe?.[1]) + ' kcal'
      if (tool === 'commit') summary = decision
      return <details className="pg-tool" key={item.id + '-' + i}>
        <summary><span>{ordinal(i+1)}</span><b>{notes[tool] || tool}</b>
          <span>{summary}</span><ChevronDown size={15}/></summary>
        <pre className="pg-json" tabIndex={0}>{JSON.stringify({ action:a, result:r }, null, 2)}</pre>
      </details>
    })}
    <div className="pg-route"><span>W2</span>{fmt(initial)} <ArrowUpRight size={16}/>
      <span>Pi-12C</span><b>{fmt(final)} kcal</b></div>
    <p className="pg-reason" lang="en">{text(pi.reason)}</p>
    <small className="pg-note">{en ? 'Recorded model rationale · read alongside the tool outputs.' : '以上为模型给出的决策理由，可展开各步核对实际返回值。'}</small>
  </div>
}

function Challenge({ en, item }) {
  const [guess, setGuess] = useState(350)
  const [revealed, setRevealed] = useState(false)
  const actual = item.target?.total_calories_kcal
  return <div className="pg-challenge">
    <h3>{en ? 'How many calories are on this plate?' : '这一盘有多少千卡？'}</h3>
    {!revealed ? <>
      <div className="pg-big"><strong>{guess}</strong> kcal</div>
      <input type="range" min="0" max="1200" step="5" value={guess} aria-label={en ? 'Your calorie estimate' : '你的热量估计'}
        aria-valuetext={guess + ' kcal'} onChange={e => setGuess(Number(e.target.value))}/>
      <div className="pg-row pg-muted"><span>0</span><span>1,200 kcal</span></div>
      <button className="pg-button" onClick={() => setRevealed(true)}>{en ? 'Reveal answer' : '揭晓答案'} <ArrowRight size={17}/></button>
    </> : <div aria-live="polite">
      <div className="pg-triple pg-muted"><span>{en ? 'Source' : '来源'}</span><span>{en ? 'Calories' : '热量'}</span><span>{en ? 'Abs. error' : '绝对误差'}</span></div>
      {[[en ? 'You' : '你的估计',guess], ['W2',item.task3?.['10']?.total_calories_kcal],['Pi-12C',item.task3?.['Pi-12C']?.total_calories_kcal],
        [en ? 'Ground truth' : '真实标注',actual]].map(([name, value],i) =>
        <div className={'pg-triple' + (i===3 ? ' pg-answer' : '')} key={name}>
          <b>{name}</b><span>{fmt(value)} kcal</span>
          <span>{i===3 ? '—' : fmt(Math.abs(value - actual)) + ' kcal'}</span>
        </div>)}
      <button className="pg-button" onClick={() => setRevealed(false)}><RotateCcw size={16}/>{en ? 'Try again' : '重新估计'}</button>
    </div>}
  </div>
}

function Nutrition({ en, item }) {
  const [view, setView] = useState(0)
  const [model, setModel] = useState('Pi-12C')
  const selected = item.task3?.[model]
  const choices = en ? {6:'RGB', 'rgb-extra':'More RGB training', 9:'Relative depth', 10:'Metric depth', 11:'Volume', 'Pi-12C':'Pi-Agent'} :
    {6:'纯 RGB', 'rgb-extra':'纯 RGB 续训', 9:'相对深度', 10:'绝对深度', 11:'空间体积', 'Pi-12C':'Pi-Agent'}
  return <>
    <Modes options={en ? ['Compare', 'Pi-Agent', 'Your guess'] : ['结果对比', 'Pi-Agent', '猜热量']}
      title={en ? 'Nutrition display' : '营养估计视图'} active={view} setActive={setView}/>
    {view === 0 ? <>
      <div className="pg-model">
        <Choose title={en ? 'Model' : '模型选择'} options={choices} value={model} onChange={setModel}/>
        <span>{model==='Pi-12C'?(item.pi.status==='blend'?(en?'Blended':'已融合'):(en?'Kept expert':'沿用专家')):'Qwen2.5-VL-7B'}</span>
      </div>
      <div className="pg-triple pg-muted"><span>{en ? 'Measure' : '指标'}</span><span>{en ? 'Predicted' : '预测值'}</span><span>{en ? 'Ground truth' : '真实标注'}</span></div>
      {[1,0,2,3,4].map(i => <div key={i} className="pg-triple"><span>{labels(en)[i]}</span>
        <b>{fmt(selected?.[fields[i]])} {units[i]}</b><span>{fmt(item.target?.[fields[i]])} {units[i]}</span></div>)}
      <small className="pg-note">{en ? 'Test image · all models received a single RGB photograph.' : '同一张测试图，所有模型推理时均仅输入单张 RGB 照片。'}</small>
    </> : view === 1 ? <AgentEvidence en={en} item={item}/> : <Challenge key={item.id} en={en} item={item}/>}
  </>
}

export default function Playground({ en, task, setTask, captionIdx, setCaptionIdx, dishIdx, setDishIdx }) {
  const dishes = React.useMemo(() => [...window.DEMO_DATA.dishes].sort((a,b) => Number(b.pi.status==='blend') - Number(a.pi.status==='blend')), [])
  const samples = task === 0 ? window.DEMO_DATA.captions : dishes
  const n = task === 0 ? captionIdx : dishIdx
  const index = samples[n] ? n : 0
  const item = samples[index]
  if (!item) return <p>{en ? 'No saved samples' : '暂无可用样本'}</p>
  return <div className="pg-demo">
    <Gallery en={en} samples={samples} index={index} setIndex={task === 0 ? setCaptionIdx : setDishIdx} isCaption={task===0}/>
    <div className="pg-output">
      {task === 0 ? <Captions en={en} item={item}/> : task === 1 ? <Ingredients en={en} item={item}/> : <Nutrition en={en} item={item}/>}
      {task > 0 && <button className="pg-link" onClick={() => setTask(task===1 ? 2 : 1)}>
        {task===1 ? (en ? 'Estimate this plate’s nutrition' : '查看这盘菜的营养估计') : (en ? 'See ingredients for this plate' : '查看这盘菜的食材分析')}<ArrowRight size={16}/>
      </button>}
    </div>
  </div>
}
