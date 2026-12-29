import React, { useState } from 'react'
import { ArrowDown, ArrowUp, ChevronDown, Download, Info } from 'lucide-react'
import { LOSS_CURVES } from './lossData.js'
import './results.css'

const tasks = [
  {
    id: 'task1', name: ['任务一', 'Task 1'], dataset: 'Food500Cap', n: '4,938', metric: 'all_text',
    models: [
      ['R1', 'ResNet-101 + GRU', 'ResNet-101 + GRU'],
      ['R2', 'ResNet-101 + 自注意力 + GRU', 'ResNet-101 + Self-Attn + GRU'],
      ['R3', 'ResNet-101 + Transformer', 'ResNet-101 + Transformer'],
      ['R4', 'ViT-B/16 + Transformer', 'ViT-B/16 + Transformer'],
      ['R5', 'ViT-B/16 + Transformer · Optuna', 'ViT-B/16 + Transformer · Optuna']
    ],
    note: [
      'R1–R4 采用统一的 Food500Cap 划分与交叉熵监督协议；R5 在 R4 基础上经 Optuna 超参优化（20 组 TPE 搜索），统一在 4,938 张测试图上以 Beam-5 评估。',
      'R1–R4 share the same Food500Cap split and supervised protocol; R5 adds Optuna hyperparameter tuning (20 TPE trials) on R4, all evaluated on 4,938 test images with Beam-5.'
    ]
  },
  {
    id: 'task2', name: ['任务二', 'Task 2'], dataset: 'Nutrition5k', n: '506', metric: 'f1',
    models: [
      ['1', 'ViT + Transformer · 纯 JSON', 'ViT + Transformer · JSON'],
      ['2', 'ViT + Transformer · 双回归头', 'ViT + Transformer · Dual heads'],
      ['3', 'Qwen-3B · 零样本', 'Qwen-3B · Zero-shot'],
      ['4', 'Qwen-3B · QLoRA 纯 JSON', 'Qwen-3B · QLoRA JSON'],
      ['5', 'Qwen-3B · 冻结主干 + 双回归头', 'Qwen-3B · Frozen + Dual heads'],
      ['6', 'Qwen-3B · QLoRA + 双回归头', 'Qwen-3B · QLoRA + Dual heads'],
      ['7', '4-bit QLoRA + 相对深度', '4-bit QLoRA + Relative depth'],
      ['8', 'BF16 LoRA + 相对深度', 'BF16 LoRA + Relative depth']
    ],
    note: [
      '第 1–6 组覆盖 ViT 基线与 Qwen2.5-VL-3B 从零样本、纯 JSON 到双回归头的演进；第 7、8 组加入相对深度并对比 4-bit QLoRA 与 BF16 LoRA。逐项估重在预测与标注食材的并集上计算。',
      'Groups 1–6 trace the progression from ViT and zero-shot Qwen to QLoRA dual heads; Groups 7–8 add relative depth and compare 4-bit QLoRA vs. BF16 LoRA. Item MAE is evaluated over the union of predicted and target ingredients.'
    ]
  },
  {
    id: 'task3_rl', name: ['任务三强化学习', 'Task 3 · RL'], dataset: 'Food500Cap', n: '4,938', metric: 'all_text',
    models: [
      ['Base', '监督训练基线', 'Supervised baseline'],
      ['GRPO-1', '单一奖励 +GRPO', 'Single reward +GRPO'],
      ['GRPO-2', '综合奖励 +GRPO', 'Composite reward +GRPO']
    ],
    note: [
      '三组基于相同的冻结 ViT-B/16 视觉特征与监督训练解码器初值，对比不引入强化学习与引入单一 CIDEr-D 奖励、综合奖励的 GRPO 序列级优化效果。',
      'All three share the same frozen ViT-B/16 visual features and supervised decoder initialization, comparing the supervised baseline against single CIDEr-D reward and composite reward GRPO.'
    ]
  },
  {
    id: 'task3_challenge', name: ['任务三极限挑战', 'Task 3 · Challenge'], dataset: 'Nutrition5k', n: '506', metric: 'pmae',
    models: [
      ['1', '纯 RGB 基线', 'RGB baseline'],
      ['2', '纯 RGB 续训', 'RGB · Continued training'],
      ['3', '相对深度', 'Relative depth'],
      ['4', '绝对深度 · W2', 'Metric depth · W2'],
      ['5', '空间体积融合', 'Volume fusion'],
      ['6', 'Pi-Agent + RSI', 'Pi-Agent + RSI']
    ],
    note: [
      '第 1–6 组均基于冻结视觉端的 Qwen2.5-VL-7B 主线；第 2–5 组从第 1 组权重续训 4 轮。第 5 组采用 SAM ViT-H RGB 正负提示空间体积融合（23.4206%），第 6 组结合逐食材框选掩码体积工作流与两轮案例反思 RSI（v0 → v1 → v2 均通过验证门控晋升）进一步降至 23.0723%，五项指标全部优于第 5 组。',
      'Groups 1–6 share the frozen-vision Qwen2.5-VL-7B backbone; Groups 2–5 continue from Group 1 for 4 epochs. Group 5 uses SAM ViT-H RGB-prompted spatial volume fusion (23.4206%), and Group 6 adds the per-food mask-volume Pi-Agent workflow with 2-round promoted case-driven RSI (v0 → v1 → v2), reaching 23.0723% and improving all five targets.'
    ]
  }
]

const fields = [
  ['total_weight_g', '总重量', 'Weight', 'g'],
  ['total_calories_kcal', '热量', 'Calories', 'kcal'],
  ['protein_g', '蛋白质', 'Protein', 'g'],
  ['fat_g', '脂肪', 'Fat', 'g'],
  ['carbohydrate_g', '碳水', 'Carbs', 'g']
]
const textMetrics = ['BLEU-1','BLEU-2','BLEU-3','BLEU-4','METEOR','ROUGE-L','CIDEr-D','SPICE']

function groupColumns(kind, task, en) {
  if (kind === 'all_text') {
    return textMetrics.map(id => ({ id, name: id, unit: '×100', digits: 2 }))
  }
  const cols = []
  if (task === 1 && (kind === 'all_mae' || kind === 'all_mse')) {
    const isMse = kind === 'all_mse'
    cols.push({
      id: isMse ? 'mse' : 'mae',
      name: en ? 'Item mass' : '单品重量',
      unit: isMse ? 'g²' : 'g',
      digits: isMse ? 1 : 2
    })
  }
  const prefix = kind === 'all_mae' ? 'mae_' : kind === 'all_mse' ? 'mse_' : 'pmae_'
  for (const [field, zh, english, unit] of fields) {
    cols.push({
      id: prefix + field,
      name: en ? english : zh,
      unit: kind === 'all_pmae' ? '%' : unit + (kind === 'all_mse' ? '²' : ''),
      digits: kind === 'all_pmae' ? 2 : kind === 'all_mse' ? 1 : 2
    })
  }
  return cols
}

function metricsFor(task, en) {
  const options = []
  function add(id, name, unit = '', digits = 2, lower = false, group = false) {
    options.push({ id, name, unit, digits, lower, group })
  }
  if (task === 0 || task === 2) {
    add('all_text', en ? 'Text metrics' : '文本指标', '', 2, false, true)
    return options
  }
  if (task === 1) {
    add('f1', en ? 'Ingredient F1' : '食材 F1', '', 4)
  }
  if (task === 1 || task === 3) {
    add('pmae', en ? 'Total PMAE' : '五项平均 PMAE', '%', 4, true)
    add('all_mae', 'MAE', '', 2, true, true)
    add('all_mse', 'MSE', '', 1, true, true)
    add('all_pmae', en ? 'Per-target PMAE' : '分项 PMAE', '%', 2, true, true)
  }
  if (task === 1) {
    add('all_text', en ? 'Text metrics' : '文本指标', '', 2, false, true)
  }
  return options
}

function csvColumns(task) {
  const cols = []
  if (task === 1) cols.push('f1', 'mae', 'mse')
  if (task === 1 || task === 3) {
    cols.push('pmae')
    for (const m of ['pmae', 'mae', 'mse']) {
      for (const [f] of fields) cols.push(m + '_' + f)
    }
  }
  if (task !== 3) cols.push(...textMetrics)
  return cols
}

// Zero-based bars for absolute scores, symmetric scales for signed differences.
function scaleFor(values, delta) {
  const step = Math.max(...values.map(Math.abs)) / (delta ? 2 : 4) || 0.25
  const power = 10 ** Math.floor(Math.log10(step))
  const factor = [1, 1.25, 1.5, 2, 2.5, 3, 4, 5, 6, 7.5, 8, 10].find(k => k * power >= step)
  const span = 4 * factor * power
  const ticks = [0, 1, 2, 3, 4].map(i => Number(((i - (delta ? 2 : 0)) * span / 4).toPrecision(5)))
  return { span, ticks }
}

// Clean monochromatic palette (weakest -> strongest) for high-contrast white background
const barStops = [
  [209, 213, 219], // 0.00: neutral light gray
  [134, 239, 172], // 0.45: soft mint
  [16, 185, 129],  // 0.78: emerald
  [6, 95, 70]      // 1.00: deep forest green
]
const bgStops = [
  [255, 255, 255], // 0.00: pure white
  [244, 253, 247], // 0.45: barely-there tint
  [220, 252, 231], // 0.80: clear mint
  [187, 247, 208]  // 1.00: rich soft green
]
function interpColor(stops, t) {
  const x = Math.max(0, Math.min(1, t))
  const [a, b, f] = x < 0.45 ? [0, 1, x / 0.45] : x < 0.8 ? [1, 2, (x - 0.45) / 0.35] : [2, 3, (x - 0.8) / 0.2]
  const rgb = [0, 1, 2].map(i => Math.round(stops[a][i] + (stops[b][i] - stops[a][i]) * f))
  return `rgb(${rgb[0]},${rgb[1]},${rgb[2]})`
}
function rankColor(t) { return interpColor(barStops, Math.pow(Math.max(0, Math.min(1, t)), 1.25)) }
function rankBg(t) { return interpColor(bgStops, Math.pow(Math.max(0, Math.min(1, t)), 1.5)) }

function fmtNum(v, digits, signed = false) {
  if (!Number.isFinite(v)) return '—'
  const abs = Math.abs(v)
  const str = abs >= 1e5 ? v.toExponential(2) : abs >= 1e3 ? v.toFixed(0) : v.toFixed(digits)
  return (signed && v > 0 ? '+' : '') + str
}

function csvLink(rows, cols) {
  const lines = [['model', ...cols], ...rows.map(r => [r.id, ...cols.map(c => r.all[c])])]
  return 'data:text/csv;charset=utf-8,' + encodeURIComponent(lines.map(line => line.join(',')).join('\r\n'))
}

export default function Results({ en, onTaskChange }) {
  const initialTask = () => {
    const q = Number(new URLSearchParams(location.search).get('task'))
    return [0, 1, 2, 3].includes(q) ? q : 0
  }
  const [task, setTask] = useState(initialTask)
  const [metricId, setMetricId] = useState(() => tasks[initialTask()].metric)
  const [delta, setDelta] = useState(false)
  React.useEffect(() => { onTaskChange?.(task) }, [task])
  const current = tasks[task]
  const scores = window.DEMO_DATA.scores[current.id]
  const metrics = metricsFor(task, en)
  const metric = metrics.find(m => m.id === metricId) || metrics[0]
  const lang = en ? 1 : 0
  const taskName = current.name[lang]
  const baseline = current.models[0][0]
  const badge = id => (/^\d+$/.test(id) ? (en ? 'G' + id : '第 ' + id + ' 组') : id)

  const baseRows = current.models.map(([id, zh, english]) => ({
    id, name: en ? english : zh, all: scores[id]
  }))

  const isGroup = !!metric.group
  const cols = isGroup ? groupColumns(metric.id, task, en) : []
  const colStats = cols.map(c => {
    const first = scores[baseline][c.id]
    const vals = baseRows.map(r => r.all[c.id] - (delta ? first : 0))
    const best = (metric.lower ? Math.min : Math.max)(...vals)
    const sorted = [...vals].sort((a, b) => a - b)
    const lo = sorted[0]
    // Cap extreme outliers (e.g. G1 pure-JSON 4436 kcal MAE) so normal groups still spread clearly
    const hi = metric.lower && sorted.length > 2 && sorted.at(-1) > Math.max(sorted.at(-2) * 3, 1e-6)
      ? sorted.at(-2)
      : sorted.at(-1)
    const span = Math.max(hi - lo, 1e-6)
    return { first, vals, best, lo, span }
  })

  // Single-metric bar data
  const singleFirst = !isGroup ? scores[baseline][metric.id] : 0
  const singleRows = !isGroup ? baseRows.map(r => ({ ...r, value: r.all[metric.id] - (delta ? singleFirst : 0) })) : []
  const singleValues = singleRows.map(r => r.value)
  const singleBest = !isGroup ? (metric.lower ? Math.min : Math.max)(...singleValues) : 0
  const singleSorted = !isGroup ? [...singleValues].sort((a, b) => a - b) : [0]
  const singleLo = singleSorted[0]
  const singleHi = !isGroup && metric.lower && singleSorted.length > 2 && singleSorted.at(-1) > Math.max(singleSorted.at(-2) * 3, 1e-6)
    ? singleSorted.at(-2)
    : singleSorted.at(-1)
  const singleSpan = Math.max(singleHi - singleLo, 1e-6)
  const { ticks, span } = !isGroup ? scaleFor(singleValues, delta) : { ticks: [], span: 1 }
  const Arrow = metric.lower ? ArrowDown : ArrowUp
  const unit = delta && metric.unit === '%' ? (en ? 'pp' : '百分点') : metric.unit
  const direction = metric.lower ? (en ? 'Lower is better' : '越低越好') : (en ? 'Higher is better' : '越高越好')
  const caption = (textMetrics.includes(metric.id) || metric.id === 'all_text') ? ' × 100' : ''
  const quickPills = task === 0 || task === 2
    ? null
    : task === 1
      ? [['f1', en ? 'F1' : '食材 F1'], ['pmae', en ? 'Total PMAE' : '五项平均 PMAE'], ['all_mae', 'MAE'], ['all_mse', 'MSE'], ['all_text', en ? 'Text metrics' : '文本指标']]
      : [['pmae', en ? 'Total PMAE' : '五项平均 PMAE'], ['all_mae', 'MAE'], ['all_mse', 'MSE'], ['all_pmae', en ? 'Per-target PMAE' : '分项 PMAE']]

  return <section className="res-panel" id="results" data-task={task} aria-labelledby="res-heading">
    <div className="wrap">
      <div className="res-head">
        <h2 id="res-heading">Model <em>performance</em></h2>
        <a href={csvLink(baseRows, csvColumns(task))} download={current.id + '-scores.csv'} aria-label={(en ? 'Download results for ' : '下载实验结果 · ') + taskName}>
          <Download size={16} />{en ? 'Export CSV' : '导出 CSV'}
        </a>
      </div>
      <div className="res-toolbar">
        <div className="res-tabs" role="group" aria-label={en ? 'Select task' : '选择任务'}>
          {tasks.map((t,i) => <button key={t.id} aria-pressed={i===task} onClick={() => {
            if (i !== task) {setTask(i); setMetricId(t.metric); setDelta(false)}
          }}>{t.name[lang]}</button>)}
        </div>
      </div>

      <div className="res-quick" role="group" aria-label={en ? 'Metric view' : '切换指标视图'}>
        {quickPills && quickPills.map(([id, label]) => <button key={id} aria-pressed={metric.id === id} onClick={() => setMetricId(id)}>{label}</button>)}
        <button className={'res-delta' + (quickPills ? '' : ' res-delta-solo')} aria-pressed={delta} onClick={()=>setDelta(x=>!x)}>
          <span className="res-switch" aria-hidden="true" />
          {en ? 'Δ vs ' : '对比基线 '}{badge(baseline)}
        </button>
      </div>

      <div className="res-meta">
        <strong>{current.dataset}</strong><span>·</span>
        <span>{en ? current.n + ' test images' : '测试集 ' + current.n + ' 张'}</span>
        <span>·</span>
        <span>{metric.name}</span>
        <span className="res-direction"><Arrow size={14}/>{direction}{caption}</span>
      </div>

      {isGroup ? (
        <div className="res-matrix-wrap">
          <table className={'res-matrix' + (cols.length >= 7 ? ' res-matrix-wide' : '')} aria-label={taskName + ' · ' + metric.name}>
            <thead>
              <tr>
                <th>{en ? 'Model' : '模型'}</th>
                {cols.map(c => <th key={c.id}>{c.name}<small>{delta && c.unit === '%' ? (en ? 'pp' : '百分点') : c.unit}</small></th>)}
              </tr>
            </thead>
            <tbody>
              {baseRows.map((row, ri) => <tr key={row.id}>
                <th scope="row">
                  <div className="res-label"><span>{badge(row.id)}</span>{row.name}</div>
                </th>
                {cols.map((c, ci) => {
                  const st = colStats[ci]
                  const val = st.vals[ri]
                  const isBest = val === st.best
                  const ratio = Math.max(0, Math.min(1, (val - st.lo) / st.span))
                  const good = metric.lower ? 1 - ratio : ratio
                  const pct = 12 + ratio * 88
                  return <td key={c.id} className={isBest ? 'res-cell-best' : ''} style={{'--cell-c': rankColor(good), '--cell-bg': rankBg(good)}}>
                    <div className="res-cell-box">
                      <div className="res-cell-val">{fmtNum(val, c.digits, delta)}</div>
                      <div className="res-cell-bar" aria-hidden="true"><i style={{width: pct + '%'}}/></div>
                    </div>
                  </td>
                })}
              </tr>)}
            </tbody>
          </table>
        </div>
      ) : (
        <div role="table" className="res-chart" aria-label={taskName + ' · ' + metric.name}>
          <div className="res-row res-axis" role="row">
            <span role="columnheader">{en ? 'Model' : '模型'}</span>
            <span className="res-scale" aria-hidden="true">{ticks.map((tick, i) =>
              <span key={i} style={{left:i * 25 + '%'}}>{tick}</span>)}</span>
            <span role="columnheader">{delta ? 'Δ ' : ''}{metric.name}</span>
          </div>
          {singleRows.map(row => {
            const width = Math.abs(row.value) * 100 / span
            const bestRow = row.value === singleBest
            const ratio = Math.max(0, Math.min(1, (row.value - singleLo) / singleSpan))
            const good = metric.lower ? 1 - ratio : ratio
            return <div role="row" className={'res-row res-entry' + (bestRow ? ' res-best' : '')} key={row.id} style={{'--row-c': rankColor(good)}}>
              <div className="res-label" role="rowheader">
                <span>{badge(row.id)}</span>{row.name}
              </div>
              <div className="res-track" aria-hidden="true">
                {ticks.map((t,i) => <i key={i} style={{left:i * 25 + '%'}} className={t===0?'res-zero':''} />)}
                <div className="res-valuebar" style={{width:width+'%',left:(delta ? 50 : 0) - (row.value < 0 ? width : 0)+'%'}} />
              </div>
              <div className="res-figure" role="cell">{fmtNum(row.value, metric.digits, delta)}{unit && <small>{unit}</small>}</div>
            </div>
          })}
        </div>
      )}

      <div className="res-foot">
        <span className="res-key res-key-grad">
          <small>{en ? 'Lower' : '较弱'}</small>
          <i className="res-grad-bar" aria-hidden="true"/>
          <small>{en ? 'Best' : '最优'}</small>
        </span>
        <p><Info size={15} />{current.note[lang]}</p>
      </div>

      <LossPanel taskId={current.id} en={en} />
      {current.id === 'task1' && <OptunaPanel en={en} />}
    </div>
  </section>
}

function LossChart({ title, yLabel, series, field, focus, setFocus, digits = 2 }) {
  const [tip, setTip] = useState(null)
  const pts = series.flatMap(s => s[field] || [])
  if (!pts.length) return null
  const xs = pts.map(p => p[0])
  const ys = pts.map(p => p[1])
  const minX = Math.min(...xs), maxX = Math.max(...xs)
  const rawMinY = Math.min(...ys), rawMaxY = Math.max(...ys)
  const padY = (rawMaxY - rawMinY || 1) * 0.1
  const minY = rawMinY >= 0 ? Math.max(0, rawMinY - padY) : rawMinY - padY
  const maxY = rawMaxY + padY
  const W = 520, H = 228, L = 52, R = 18, T = 16, B = 32
  const sx = x => L + ((x - minX) / Math.max(maxX - minX, 1)) * (W - L - R)
  const sy = y => H - B - ((y - minY) / Math.max(maxY - minY, 1e-6)) * (H - T - B)
  const yTicks = [0, 1, 2, 3, 4].map(i => minY + (maxY - minY) * i / 4)
  const xStep = maxX - minX <= 10 ? 1 : maxX - minX <= 20 ? 2 : 5
  const xTicks = []
  for (let x = minX; x <= maxX; x += xStep) xTicks.push(x)
  if (xTicks.at(-1) !== maxX) xTicks.push(maxX)

  return <div className="res-loss-card">
    <div className="res-loss-card-head">
      <strong>{title}</strong>
      <span>{tip ? `${tip.id} · Ep ${tip.x}: ${tip.y.toFixed(digits)}` : yLabel}</span>
    </div>
    <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={title}>
      {yTicks.map((v, i) => {
        const y = sy(v)
        return <g key={i}>
          <line x1={L} y1={y} x2={W - R} y2={y} stroke="#e2e8f0" strokeDasharray={i ? '3 3' : undefined} />
          <text x={L - 8} y={y + 4} textAnchor="end" fontSize="11" fill="#64748b">{v.toFixed(digits)}</text>
        </g>
      })}
      {xTicks.map((x, i) => {
        const px = sx(x)
        return <text key={i} x={px} y={H - 10} textAnchor="middle" fontSize="11" fill="#64748b">{x}</text>
      })}
      <text x={W - R} y={H - 10} textAnchor="end" fontSize="10.5" fill="#94a3b8">Epoch</text>
      {series.map(s => {
        const data = s[field] || []
        if (!data.length) return null
        const active = !focus || focus === s.id
        const d = data.map((p, i) => `${i ? 'L' : 'M'}${sx(p[0]).toFixed(1)} ${sy(p[1]).toFixed(1)}`).join(' ')
        return <g key={s.id} style={{ opacity: active ? 1 : 0.16, transition: 'opacity .18s' }}>
          <path d={d} fill="none" stroke={s.color} strokeWidth={focus === s.id ? 2.8 : 2} strokeLinecap="round" strokeLinejoin="round" />
          {data.map(([x, y], i) => <circle key={i} cx={sx(x)} cy={sy(y)} r={focus === s.id ? 3.5 : 2.6} fill="#fff" stroke={s.color} strokeWidth="1.8"
            onMouseEnter={() => { setFocus(s.id); setTip({ id: s.id, x, y }) }}
            onMouseLeave={() => { setFocus(null); setTip(null) }} style={{ cursor: 'pointer' }} />)}
        </g>
      })}
    </svg>
  </div>
}

function LossPanel({ taskId, en }) {
  const [focus, setFocus] = useState(null)
  const series = LOSS_CURVES[taskId] || []
  if (!series.length) return null
  const isRl = taskId === 'task3_rl'
  const leftTitle = isRl ? (en ? 'GRPO Surrogate Loss' : 'GRPO 训练损失 (Loss)') : (en ? 'Training Loss' : '训练集损失 (Train Loss)')
  const rightTitle = isRl ? (en ? 'Validation CIDEr-D (×100)' : '验证集 CIDEr-D (×100)') : (en ? 'Validation Loss' : '验证集损失 (Valid Loss)')
  const leftY = isRl ? 'Loss' : taskId === 'task2' ? (en ? 'Joint Loss' : '联合损失') : 'Loss'
  const rightY = isRl ? 'CIDEr-D ×100' : leftY
  const leftDigits = isRl ? 4 : 2
  const rightDigits = isRl ? 1 : 2

  return <div className="res-loss">
    <div className="res-loss-head">
      <h3>{en ? 'Training & Validation Curves' : '训练与验证损失曲线'}</h3>
      <div className="res-loss-legend">
        {series.map(s => <button key={s.id} type="button" className={focus === s.id ? 'active' : ''}
          onMouseEnter={() => setFocus(s.id)} onMouseLeave={() => setFocus(null)}
          onClick={() => setFocus(f => f === s.id ? null : s.id)}>
          <i style={{ background: s.color }} />{s.label}
        </button>)}
      </div>
    </div>
    <div className="res-loss-grid">
      <LossChart title={leftTitle} yLabel={leftY} series={series} field="train" focus={focus} setFocus={setFocus} digits={leftDigits} />
      <LossChart title={rightTitle} yLabel={rightY} series={series} field="val" focus={focus} setFocus={setFocus} digits={rightDigits} />
    </div>
  </div>
}

function OptunaPanel({ en }) {
  const t = (a, b) => en ? b : a
  const params = [
    ['layers', t('解码器层数', 'Decoder layers'), '{2, 3, 4}', '2', '3', true],
    ['lr', t('学习率 (对数采样)', 'Learning rate (log)'), '[5e-5, 5e-4]', '5.0e-4', '3.74e-4', true],
    ['dropout', 'Dropout', '{0.1, 0.2, 0.3, 0.4}', '0.1', '0.3', true],
    ['weight_decay', t('权重衰减', 'Weight decay'), '{0, 1e-4, 1e-3, 1e-2}', '0', '1e-3', true],
    ['smoothing', t('标签平滑', 'Label smoothing'), '{0, 0.05, 0.1}', '0', '0.05', true],
    ['heads', t('注意力头数', 'Attention heads'), '{4, 8}', '8', '8', false],
    ['ffn', t('前馈隐藏维', 'FFN dim'), '{1024, 2048}', '1024', '1024', false],
    ['batch', t('批大小', 'Batch size'), '{32, 64}', '32', '32', false],
  ]
  return <div className="res-optuna">
    <div className="res-loss-head">
      <h3>{t('R5 · Optuna 超参优化策略与搜索结果', 'R5 · Optuna Hyperparameter Search')}</h3>
      <div className="res-optuna-tags">
        <span>{t('采样器：TPE 贝叶斯搜索', 'Sampler: TPE')}</span>
        <span>{t('剪枝：MedianPruner（第 4 轮淘汰 10/20 组）', 'Pruner: MedianPruner (10/20 pruned at Ep 4)')}</span>
        <span>{t('目标：最大化验证集 CIDEr-D（1,988 张）', 'Objective: Max Val CIDEr-D (1,988 imgs)')}</span>
        <span className="hit">{t('胜出：Trial #15（第 9 轮最优）', 'Best: Trial #15 (Best Ep 9)')}</span>
      </div>
    </div>
    <div className="res-optuna-grid">
      {params.map(([key, label, space, defVal, bestVal, changed]) => <div key={key} className={'res-optuna-item' + (changed ? ' changed' : '')}>
        <div className="res-optuna-top"><strong>{key}</strong><small>{label}</small></div>
        <div className="res-optuna-space">{t('搜索空间', 'Space')}: <code>{space}</code></div>
        <div className="res-optuna-val">
          <span>{defVal}</span>
          <i>→</i>
          <b>{bestVal}</b>
        </div>
      </div>)}
    </div>
  </div>
}
