import React, { useState } from 'react'
import { ArrowDown, ArrowUp, ChevronDown, Download, Info } from 'lucide-react'
import './results.css'

const tasks = [
  {
    id: 'task1', name: ['图像描述', 'Captioning'], dataset: 'Food500Cap', n: '4,938', metric: 'CIDEr-D',
    models: [
      ['E1', '监督训练基线', 'Supervised baseline'],
      ['E2', 'GRPO · 单一奖励', 'GRPO · CIDEr-D'],
      ['E3', 'GRPO · 综合奖励', 'GRPO · Composite'],
      ['E4', 'Optuna 监督训练', 'Optuna · Supervised'],
      ['E5', 'Optuna + GRPO · 单一奖励', 'Optuna + GRPO · CIDEr-D'],
      ['E6', 'Optuna + GRPO · 综合奖励', 'Optuna + GRPO · Composite']
    ],
    note: [
      'E2、E3 各训练 3 轮 GRPO，E5、E6 各训练 10 轮。跨阶段的差异同时受到超参数和训练轮数影响。',
      'E2 and E3 ran for 3 GRPO epochs each. E5 and E6 ran for 10 each. Both tuning and training time affect the comparison.'
    ]
  },
  {
    id: 'task2', name: ['食材分析', 'Ingredients'], dataset: 'Nutrition5k', n: '506', metric: 'f1',
    models: [['7', '4-bit QLoRA', '4-bit QLoRA'], ['8', 'BF16 LoRA', 'BF16 LoRA']],
    note: [
      '两组使用相同的 3B 基座、相对深度和双回归头。逐项估重在预测与标注食材的并集上计算，漏报和误报都计入误差。',
      'Both runs use the same 3B backbone, relative depth and dual regression heads. Weight errors include missed ingredients and false positives.'
    ]
  },
  {
    id: 'task3', name: ['营养估计', 'Nutrition'], dataset: 'Nutrition5k', n: '506', metric: 'pmae',
    models: [
      ['6', '纯 RGB 基线', 'RGB baseline'],
      ['rgb-extra', '纯 RGB 续训', 'RGB · Continued training'],
      ['9', '相对深度', 'Relative depth'],
      ['10', '绝对深度 · W2', 'Metric depth · W2'],
      ['11', '空间体积融合', 'Volume fusion'],
      ['Pi-12C', 'Pi-Agent + RSI', 'Pi-Agent + RSI']
    ],
    note: [
      '选取 W2 时参考了测试集结果，组间比较仅供探索。三轮 RSI 候选均已回滚，Pi-12C 沿用初始策略，未获得额外的 RSI 收益。',
      'Test scores informed the choice of W2, so comparisons are exploratory. All three RSI candidates were rolled back. Pi-12C used the initial policy with no gain from RSI.'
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

function metricsFor(task, en) {
  const options = []
  function add(id, name, unit = '', digits = 2, lower = false) {
    options.push({ id, name, unit, digits, lower })
  }
  if (task === 1) {
    add('f1', en ? 'Ingredient F1' : '食材 F1', '', 4)
    add('mae', en ? 'Ingredient MAE' : '食材重量 MAE', 'g', 3, true)
    add('mse', en ? 'Ingredient MSE' : '食材重量 MSE', 'g²', 2, true)
    add('json_valid', en ? 'Valid JSON' : 'JSON 合法率', '%')
    add('schema_valid', en ? 'Valid schema' : 'Schema 通过率', '%')
  }
  if (task !== 0) {
    add('pmae', en ? 'Mean PMAE' : '五项平均 PMAE', '%', 4, true)
    for (const measure of ['PMAE','MAE','MSE']) {
      for (const [field, zh, english, unit] of fields) {
        add(measure.toLowerCase() + '_' + field, (en ? english : zh) + ' · ' + measure,
          measure === 'PMAE' ? '%' : unit + (measure === 'MSE' ? '²' : ''), measure === 'PMAE' ? 4 : 3, true)
      }
    }
  }
  if (task !== 2) textMetrics.forEach(id => add(id, id))
  if (task === 0) {
    add('category_hit', en ? 'Category hit rate' : '菜名命中率', '%')
    add('detail_f1', en ? 'Detail F1' : '细节词 F1', '', 4)
    add('repeat', en ? 'Trigram repetition' : '三词重复率', '%', 2, true)
  }
  return options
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

function csvLink(rows, metrics) {
  const lines = [['model', ...metrics.map(m => m.id)], ...rows.map(r => [r.id, ...metrics.map(m => r.all[m.id])])]
  return 'data:text/csv;charset=utf-8,' + encodeURIComponent(lines.map(line => line.join(',')).join('\r\n'))
}

export default function Results({ en }) {
  const initialTask = () => {
    const q = Number(new URLSearchParams(location.search).get('task'))
    return [0, 1, 2].includes(q) ? q : 0
  }
  const [task, setTask] = useState(initialTask)
  const [metricId, setMetricId] = useState(() => tasks[initialTask()].metric)
  const [delta, setDelta] = useState(false)
  const current = tasks[task]
  const scores = window.DEMO_DATA.scores[current.id]
  const metrics = metricsFor(task, en)
  const metric = metrics.find(m => m.id === metricId)
  const first = scores[current.models[0][0]][metricId]
  const rows = current.models.map(([id, zh, english]) => {
    const all = scores[id]
    return { id, name: en ? english : zh, all, value: all[metricId] - (delta ? first : 0) }
  })
  const values = rows.map(r => r.value)
  const best = (metric.lower ? Math.min : Math.max)(...values)
  const { ticks, span } = scaleFor(values, delta)
  const Arrow = metric.lower ? ArrowDown : ArrowUp
  const unit = delta && metric.unit === '%' ? (en ? 'pp' : '百分点') : metric.unit
  const direction = metric.lower ? (en ? 'Lower is better' : '越低越好') : (en ? 'Higher is better' : '越高越好')
  const caption = textMetrics.includes(metricId) ? ' × 100' : ''
  const lang = en ? 1 : 0
  const taskName = current.name[lang]
  const baseline = current.models[0][0]
  const format = v => (delta && v > 0 ? '+' : '') + v.toFixed(metric.digits)
  return <section className="res-panel" id="results" data-task={task} aria-labelledby="res-heading">
    <div className="wrap">
      <div className="res-head">
        <h2 id="res-heading">Model <em>performance</em></h2>
        <a href={csvLink(rows, metrics)} download={current.id + '-scores.csv'} aria-label={(en ? 'Download results for ' : '下载实验结果 · ') + taskName}>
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
            <select aria-label={en ? 'Metric' : '评价指标'} value={metricId} onChange={e=>setMetricId(e.target.value)}>
              {metrics.map(m => <option key={m.id} value={m.id}>{m.name}</option>)}
            </select>
            <ChevronDown size={15} aria-hidden="true" />
          </label>
          <button className="res-delta" aria-pressed={delta} onClick={()=>setDelta(x=>!x)}>
            <span className="res-switch" aria-hidden="true" />
            {en ? 'Δ vs ' : '对比基线 '}{baseline}
          </button>
        </div>
      </div>
      <div className="res-meta">
        <strong>{current.dataset}</strong><span>·</span>
        <span>{en ? current.n + ' test images' : '测试集 ' + current.n + ' 张'}</span>
        <span className="res-direction"><Arrow size={14}/>{direction}{caption}</span>
      </div>
      <div role="table" className="res-chart" aria-label={taskName + ' · ' + metric.name}>
        <div className="res-row res-axis" role="row">
          <span role="columnheader">{en ? 'Model' : '模型'}</span>
          <span className="res-scale" aria-hidden="true">{ticks.map((tick, i) =>
            <span key={i} style={{left:i * 25 + '%'}}>{tick}</span>)}</span>
          <span role="columnheader">{delta ? 'Δ ' : ''}{metric.name}</span>
        </div>
        {rows.map(row => {
          const width = Math.abs(row.value) * 100 / span
          const bestRow = row.value === best
          return <div role="row" className={'res-row res-entry' + (bestRow ? ' res-best' : '')} key={row.id}>
            <div className="res-label" role="rowheader">
              <span>{row.id === 'rgb-extra' ? 'RGB+' : row.id}</span>{row.name}
            </div>
            <div className="res-track" aria-hidden="true">
              {ticks.map((t,i) => <i key={i} style={{left:i * 25 + '%'}} className={t===0?'res-zero':''} />)}
              <div className="res-valuebar" style={{width:width+'%',left:(delta ? 50 : 0) - (row.value < 0 ? width : 0)+'%'}} />
            </div>
            <div className="res-figure" role="cell">{format(row.value)}{unit && <small>{unit}</small>}</div>
          </div>
        })}
      </div>
      <div className="res-foot">
        <span className="res-key"><i/>{en ? 'Best on this metric' : '该指标最优'}</span>
        <p><Info size={15} />{current.note[lang]}</p>
      </div>
    </div>
  </section>
}
