import React, { useState } from 'react'
import { ArrowDown, ArrowUp, ChevronDown, Download, Info } from 'lucide-react'
import './results.css'

const tasks = [
  {
    id: 'task1', name: ['任务一', 'Task 1'], dataset: 'Food500Cap', n: '4,938', metric: 'CIDEr-D',
    models: [
      ['R1', 'ResNet-101 + GRU', 'ResNet-101 + GRU'],
      ['R2', '7×7 空间注意力 + GRU', '7×7 Spatial Attn + GRU'],
      ['R3', 'ResNet-101 + Transformer', 'ResNet-101 + Transformer'],
      ['R4', 'ViT-B/16 + Transformer', 'ViT-B/16 + Transformer']
    ],
    note: [
      '四条架构路线采用统一的 Food500Cap 划分与交叉熵监督训练协议，统一在 4,938 张测试图上使用 Beam-5 评估。',
      'All four architectures share the same Food500Cap split and supervised cross-entropy protocol, evaluated on 4,938 test images with Beam-5.'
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
    id: 'task3_rl', name: ['任务三强化学习', 'Task 3 · RL'], dataset: 'Food500Cap', n: '4,938', metric: 'CIDEr-D',
    models: [
      ['Base', '监督训练基线', 'Supervised baseline'],
      ['GRPO-1', '单一奖励 +GRPO', 'Single reward +GRPO'],
      ['GRPO-2', '综合奖励 +GRPO', 'Composite reward +GRPO']
    ],
    note: [
      '三组基于相同的冻结 ViT-B/16 视觉特征与监督训练解码器初值，对比不引入强化学习与引入单一 CIDEr-D 奖励、综合奖励（菜名命中 + 细节词 F1 − 重复惩罚）的 GRPO 序列级优化效果。',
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
      '第 1–6 组均基于冻结视觉端的 Qwen2.5-VL-7B 主线；第 2–5 组从第 1 组权重续训 4 轮。选取第 4 组 W2 时参考了测试集结果，第 6 组三轮 RSI 候选均已回滚，沿用初始策略 v0。',
      'Groups 1–6 share the frozen-vision Qwen2.5-VL-7B backbone; Groups 2–5 continue from Group 1 for 4 epochs. Test scores informed selecting Group 4 (W2), and all three Group 6 RSI proposals were rewound to v0.'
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
  if (task === 1) {
    add('f1', en ? 'Ingredient F1' : '食材 F1', '', 4)
  }
  if (task === 1 || task === 3) {
    add('pmae', en ? 'Total Mean PMAE' : '五项平均 PMAE', '%', 4, true)
    add('all_mae', en ? 'All MAE (Full table)' : '全部 MAE（各项全列）', '', 2, true, true)
    add('all_mse', en ? 'All MSE (Full table)' : '全部 MSE（各项全列）', '', 1, true, true)
    add('all_pmae', en ? 'All PMAE (Per target)' : '各项 PMAE（五项全列）', '%', 2, true, true)
  }
  if (task === 1) {
    add('json_valid', en ? 'Valid JSON' : 'JSON 合法率', '%')
    add('schema_valid', en ? 'Valid schema' : 'Schema 通过率', '%')
  }
  if (task !== 3) textMetrics.forEach(id => add(id, id))
  if (task === 2) {
    add('category_hit', en ? 'Category hit rate' : '菜名命中率', '%')
    add('detail_f1', en ? 'Detail F1' : '细节词 F1', '', 4)
    add('repeat', en ? 'Trigram repetition' : '三词重复率', '%', 2, true)
  }
  return options
}

function csvColumns(task) {
  const cols = []
  if (task === 1) cols.push('f1', 'mae', 'mse', 'json_valid', 'schema_valid')
  if (task === 1 || task === 3) {
    cols.push('pmae')
    for (const m of ['pmae', 'mae', 'mse']) {
      for (const [f] of fields) cols.push(m + '_' + f)
    }
  }
  if (task !== 3) cols.push(...textMetrics)
  if (task === 2) cols.push('category_hit', 'detail_f1', 'repeat')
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

export default function Results({ en }) {
  const initialTask = () => {
    const q = Number(new URLSearchParams(location.search).get('task'))
    return [0, 1, 2, 3].includes(q) ? q : 0
  }
  const [task, setTask] = useState(initialTask)
  const [metricId, setMetricId] = useState(() => tasks[initialTask()].metric)
  const [delta, setDelta] = useState(false)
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
    const best = Math.min(...vals)
    // Robust 2nd-largest cap so extreme outliers (e.g. G1 pure-JSON calorie MSE) do not flatten valid bars
    const sortedAbs = [...vals.map(Math.abs)].sort((a, b) => a - b)
    const refMax = sortedAbs.length > 2 && sortedAbs.at(-1) > sortedAbs.at(-2) * 5
      ? sortedAbs.at(-2)
      : (sortedAbs.at(-1) || 1)
    return { first, vals, best, cap: Math.max(refMax, 1e-6) }
  })

  // Single-metric bar data
  const singleFirst = !isGroup ? scores[baseline][metric.id] : 0
  const singleRows = !isGroup ? baseRows.map(r => ({ ...r, value: r.all[metric.id] - (delta ? singleFirst : 0) })) : []
  const singleValues = singleRows.map(r => r.value)
  const singleBest = !isGroup ? (metric.lower ? Math.min : Math.max)(...singleValues) : 0
  const { ticks, span } = !isGroup ? scaleFor(singleValues, delta) : { ticks: [], span: 1 }
  const Arrow = metric.lower ? ArrowDown : ArrowUp
  const unit = delta && metric.unit === '%' ? (en ? 'pp' : '百分点') : metric.unit
  const direction = metric.lower ? (en ? 'Lower is better' : '越低越好') : (en ? 'Higher is better' : '越高越好')
  const caption = textMetrics.includes(metric.id) ? ' × 100' : ''
  const quickPills = task === 1
    ? [['f1', en ? 'F1' : '食材 F1'], ['pmae', en ? 'Total PMAE' : '总 PMAE'], ['all_mae', en ? 'All MAE' : '全部 MAE'], ['all_mse', en ? 'All MSE' : '全部 MSE']]
    : task === 3
      ? [['pmae', en ? 'Total PMAE' : '总 PMAE'], ['all_mae', en ? 'All MAE' : '全部 MAE'], ['all_mse', en ? 'All MSE' : '全部 MSE'], ['all_pmae', en ? 'Per-target PMAE' : '分项 PMAE']]
      : null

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
        <div className="res-filters">
          <label className="res-select">
            <select aria-label={en ? 'Metric' : '评价指标'} value={metric.id} onChange={e=>setMetricId(e.target.value)}>
              {metrics.map(m => <option key={m.id} value={m.id}>{m.name}</option>)}
            </select>
            <ChevronDown size={15} aria-hidden="true" />
          </label>
          <button className="res-delta" aria-pressed={delta} onClick={()=>setDelta(x=>!x)}>
            <span className="res-switch" aria-hidden="true" />
            {en ? 'Δ vs ' : '对比基线 '}{badge(baseline)}
          </button>
        </div>
      </div>

      {quickPills && <div className="res-quick" role="group" aria-label={en ? 'Metric view' : '快捷切换指标视图'}>
        {quickPills.map(([id, label]) => <button key={id} aria-pressed={metric.id === id} onClick={() => setMetricId(id)}>{label}</button>)}
      </div>}

      <div className="res-meta">
        <strong>{current.dataset}</strong><span>·</span>
        <span>{en ? current.n + ' test images' : '测试集 ' + current.n + ' 张'}</span>
        <span>·</span>
        <span>{metric.name}</span>
        <span className="res-direction"><Arrow size={14}/>{direction}{caption}</span>
      </div>

      {isGroup ? (
        <div className="res-matrix-wrap">
          <table className="res-matrix" aria-label={taskName + ' · ' + metric.name}>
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
                  const pct = Math.min(100, Math.abs(val) / st.cap * 100)
                  return <td key={c.id} className={isBest ? 'res-cell-best' : ''}>
                    <div className="res-cell-val">{fmtNum(val, c.digits, delta)}</div>
                    <div className="res-cell-bar" aria-hidden="true"><i style={{width: pct + '%'}}/></div>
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
            return <div role="row" className={'res-row res-entry' + (bestRow ? ' res-best' : '')} key={row.id}>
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
        <span className="res-key"><i/>{isGroup ? (en ? 'Best in each column' : '每列该项最优') : (en ? 'Best on this metric' : '该指标最优')}</span>
        <p><Info size={15} />{current.note[lang]}</p>
      </div>
    </div>
  </section>
}
