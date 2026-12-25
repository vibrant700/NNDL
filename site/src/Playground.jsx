import React, { useState, useRef, useEffect } from 'react'
import { ArrowLeft, ArrowRight, Check, ChevronDown, Eye, EyeOff, Highlighter, Shuffle } from 'lucide-react'
import './play.css'

const fields = ['total_weight_g', 'total_calories_kcal', 'protein_g', 'fat_g', 'carbohydrate_g']
const units = ['g', 'kcal', 'g', 'g', 'g']
const labels = en => en ? ['Weight', 'Calories', 'Protein', 'Fat', 'Carbs'] : ['总重量', '热量', '蛋白质', '脂肪', '碳水']
const text = x => typeof x === 'string' && x.trim() ? x.trim() : '—'
const fmt = (x, places = 1) => Number.isFinite(x) ? x.toFixed(places) : '—'
const fmtDiff = (pred, truth, places = 1) => {
  if (!Number.isFinite(pred) || !Number.isFinite(truth)) return '—'
  const d = pred - truth
  return (d > 0 ? '+' : '') + d.toFixed(places)
}
const diffTone = (pred, truth) => {
  if (!Number.isFinite(pred) || !Number.isFinite(truth)) return ''
  const err = Math.abs(pred - truth)
  const rel = err / Math.max(Math.abs(truth), 1)
  return (err <= 2 || rel <= 0.12) ? 'pg-diff-good' : (rel >= 0.45 && err > 8) ? 'pg-diff-far' : ''
}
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

const stop = new Set('a the an on of in is with made on to at for and from are some it there its by served has topped'.split(' '))
function Captions({ en, item, rl }) {
  const names = rl
    ? {
        Base: en ? 'Supervised baseline' : '监督训练基线',
        'GRPO-1': en ? 'Single reward +GRPO' : '单一奖励 +GRPO',
        'GRPO-2': en ? 'Composite reward +GRPO' : '综合奖励 +GRPO'
      }
    : {
        R1: 'ResNet-101 + GRU',
        R2: en ? 'ResNet-101 + Self-Attn + GRU' : 'ResNet-101 + 自注意力 + GRU',
        R3: 'ResNet-101 + Transformer',
        R4: 'ViT-B/16 + Transformer',
        R5: 'ViT-B/16 + Transformer · Optuna'
      }
  const [models, setModels] = useState(rl ? ['Base', 'GRPO-2'] : ['R1', 'R5'])
  const [highlight, setHighlight] = useState(true)
  const [showRef, setShowRef] = useState(true)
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

function mergeIngredients(predItems = [], truthItems = []) {
  const map = new Map()
  const add = (list, side) => {
    for (const row of list) {
      const key = String(row?.name || '').trim().toLowerCase()
      if (!key) continue
      const entry = map.get(key) || { name: key, pred: 0, truth: 0, hasPred: false, hasTruth: false }
      const w = Number.isFinite(row?.weight_g) ? row.weight_g : 0
      entry[side] += w
      if (side === 'pred') entry.hasPred = true
      else entry.hasTruth = true
      map.set(key, entry)
    }
  }
  add(predItems, 'pred')
  add(truthItems, 'truth')
  return [...map.values()].sort((a, b) => Math.max(b.pred, b.truth) - Math.max(a.pred, a.truth))
}

function PlateCompare({ en, pred, truth }) {
  return <div className="pg-compare">
    <div className="pg-quad pg-muted">
      <span>{en ? 'Plate total' : '整盘指标'}</span>
      <span>{en ? 'Predicted' : '预测'}</span>
      <span>{en ? 'Truth' : '标注'}</span>
      <span>{en ? 'Diff' : '差距'}</span>
    </div>
    {[1, 0, 2, 3, 4].map(i => {
      const f = fields[i], p = pred?.[f], g = truth?.[f], u = units[i]
      return <div key={f} className="pg-quad">
        <span>{labels(en)[i]} <small>{u}</small></span>
        <b>{fmt(p)}</b>
        <span>{fmt(g)}</span>
        <span className={'pg-diff ' + diffTone(p, g)}>{fmtDiff(p, g)}</span>
      </div>
    })}
  </div>
}

function Ingredients({ en, item }) {
  const [model, setModel] = useState('8')
  const pred = item.task2?.[model] || {}
  const truth = item.target || {}
  const merged = mergeIngredients(pred.items, truth.items)
  const choices = en ? {
    1: 'ViT + Transformer · JSON',
    2: 'ViT + Transformer · Dual heads',
    3: 'Qwen-3B · Zero-shot',
    4: 'Qwen-3B · QLoRA JSON',
    5: 'Qwen-3B · Frozen + Dual heads',
    6: 'Qwen-3B · QLoRA + Dual heads',
    7: '4-bit QLoRA + Relative depth',
    8: 'BF16 LoRA + Relative depth'
  } : {
    1: 'ViT + Transformer · 纯 JSON',
    2: 'ViT + Transformer · 双回归头',
    3: 'Qwen-3B · 零样本',
    4: 'Qwen-3B · QLoRA 纯 JSON',
    5: 'Qwen-3B · 冻结主干 + 双回归头',
    6: 'Qwen-3B · QLoRA + 双回归头',
    7: '4-bit QLoRA + 相对深度',
    8: 'BF16 LoRA + 相对深度'
  }
  const backbone = model === '1' || model === '2' ? 'ViT + Transformer' : 'Qwen2.5-VL-3B'
  return <>
    <div className="pg-model pg-model-top">
      <Choose value={model} title={en ? 'Model' : '模型选择'} onChange={setModel} options={choices} />
      <span>{backbone}</span>
    </div>
    <div className="pg-quad pg-muted">
      <span>{en ? 'Ingredients' : '食材'} · {merged.length}</span>
      <span>{en ? 'Pred (g)' : '预测 (g)'}</span>
      <span>{en ? 'Truth (g)' : '标注 (g)'}</span>
      <span>{en ? 'Diff (g)' : '差距 (g)'}</span>
    </div>
    <div className="pg-ing-list" key={model + item.id} tabIndex={merged.length > 5 ? 0 : undefined}>
      {merged.map(row => {
        const tone = (!row.hasPred || !row.hasTruth) ? 'pg-diff-far' : diffTone(row.pred, row.truth)
        return <div key={row.name} className="pg-quad">
          <span className="pg-ing-name" lang="en">{row.name}</span>
          <b>{row.hasPred ? fmt(row.pred) : '—'}</b>
          <span>{row.hasTruth ? fmt(row.truth) : '—'}</span>
          <span className={'pg-diff ' + tone}>{fmtDiff(row.pred, row.truth)}</span>
        </div>
      })}
      {!merged.length && <p className="pg-muted">{en ? 'No items recorded' : '暂无食材记录'}</p>}
    </div>
    <PlateCompare en={en} pred={pred} truth={truth} />
  </>
}

function Nutrition({ en, item }) {
  const [model, setModel] = useState('6')
  const selected = item.task3_challenge?.[model]
  const choices = en ? {1:'RGB baseline', 2:'RGB continued', 3:'Relative depth', 4:'Metric depth · W2', 5:'Spatial volume', 6:'Pi-Agent + RSI'} :
    {1:'纯 RGB 基线', 2:'纯 RGB 续训', 3:'相对深度', 4:'绝对深度 · W2', 5:'空间体积融合', 6:'Pi-Agent + RSI'}
  return <>
    <div className="pg-model pg-model-top">
      <Choose title={en ? 'Model' : '模型选择'} options={choices} value={model} onChange={setModel}/>
      <span>{model==='6'?(item.pi.status==='blend'?(en?'Blended':'已融合'):(en?'Kept expert':'沿用专家')):'Qwen2.5-VL-7B'}</span>
    </div>
    <PlateCompare en={en} pred={selected} truth={item.target} />
    <small className="pg-note">{en ? 'Single RGB photograph input at test time.' : '所有模型推理时均仅输入单张 RGB 照片。'}</small>
  </>
}

export default function Playground({ en, task, setTask, captionIdx, setCaptionIdx, dishIdx, setDishIdx }) {
  const dishes = React.useMemo(() => [...window.DEMO_DATA.dishes].sort((a,b) => Number(b.pi.status==='blend') - Number(a.pi.status==='blend')), [])
  const isCaption = task === 0 || task === 2
  const samples = isCaption ? window.DEMO_DATA.captions : dishes
  const n = isCaption ? captionIdx : dishIdx
  const index = samples[n] ? n : 0
  const item = samples[index]
  if (!item) return <p>{en ? 'No saved samples' : '暂无可用样本'}</p>
  return <div className="pg-demo">
    <Gallery en={en} samples={samples} index={index} setIndex={isCaption ? setCaptionIdx : setDishIdx} isCaption={isCaption}/>
    <div className="pg-output">
      {task === 0 ? <Captions key="t1" en={en} item={item} rl={false}/>
        : task === 1 ? <Ingredients en={en} item={item}/>
        : task === 2 ? <Captions key="rl" en={en} item={item} rl={true}/>
        : <Nutrition en={en} item={item}/>}
      {isCaption
        ? <button className="pg-link" onClick={() => setTask(task === 0 ? 2 : 0)}>
            {task === 0 ? (en ? 'Compare GRPO RL on this dish' : '切换到任务三强化学习 (+GRPO) 对比') : (en ? 'Back to Task 1 architectures' : '切换到任务一四路线对比')}<ArrowRight size={16}/>
          </button>
        : <button className="pg-link" onClick={() => setTask(task === 1 ? 3 : 1)}>
            {task === 1 ? (en ? 'Open Task 3 Challenge for this plate' : '查看任务三极限挑战的整盘估计') : (en ? 'Open Task 2 ingredients for this plate' : '查看任务二的食材清单预测')}<ArrowRight size={16}/>
          </button>}
    </div>
  </div>
}
