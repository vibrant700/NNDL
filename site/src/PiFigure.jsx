import React,{useState} from 'react'
import {Figure,Panel,Box,Pill,Line,Txt,Photo} from './FigureKit.jsx'

function Inference({en}){
 const t=(a,b)=>en?b:a
 return <>
  {/* Compact top strip: External read-only Workspace (decoupled from fixed kernel) */}
  <Panel x={6} y={6} w={1188} h={58} dashed title={t('外置只读策略  Workspace (v0)','External Read-Only Policy · Workspace (v0)')} badge={t('与固定内核解耦 · 不改模型权重','Decoupled from frozen weights')}/>
  <Box x={346} y={15} w={252} h={40} tone="purple" size={13} subSize={11} title="SKILL.md" sub={t('路由护栏规则（v0 为空）','Routing guardrails (empty in v0)')}
   info={t('外置 Markdown 策略：决定哪些高风险餐盘禁止融合。v0 初始为空，后续 RSI 提出的 3 轮新规则均未通过验证门控而回滚。','Externalized Markdown guardrails controlling when blending is blocked. Empty in v0; all 3 RSI rule proposals were rewound.')}/>
  <Box x={614} y={15} w={252} h={40} tone="purple" size={13} subSize={11} title="aliases.json" sub={t('食材同义词归一表','Food synonym mapping')}
   info={t('将 Qwen 说出的口语食材名统一映射到训练集知识库的标准英文名，供 lookup_foods 检索使用。','Maps surface food names emitted by Qwen to canonical training KB keys during lookup_foods.')}/>
  <Box x={882} y={15} w={296} h={40} tone="purple" size={13} subSize={11} title="calibration.json" sub={t('83 种拟合密度 + 步长 α = 0.12','83 fitted densities + α = 0.12')}
   info={t('保存训练集最小二乘拟合的 83 种食材表观密度 (g/cm³)，以及五项营养各自的融合权重 α（v0 均为 0.12）。','Stores 83 training-fitted apparent densities (g/cm³) and per-target blending weights α (0.12 in v0).')}/>

  {/* Clean 4-step left-to-right causal pipeline */}
  <Panel x={6} y={80} w={236} h={346} title={t('①  专家先算保底初值','①  Expert baseline')} badge="W2 · e ∈ ℝ⁵"/>
  <Panel x={258} y={80} w={374} h={346} title={t('②  白盒工具再算一版配方','②  Tool-computed recipe')} badge="Pi-Core · 312 tok"/>
  <Panel x={648} y={80} w={262} h={346} title={t('③  三道硬安检门控','③  Three safety gates')} badge={t('拦截高风险','Block unsafe')}/>
  <Panel x={926} y={80} w={268} h={346} title={t('④  受控输出 (commit)','④  Constrained output')} badge="23.3585%"/>

  {/* Step 1: Photo -> W2 baseline (top track) & Pi-Agent review (bottom track) */}
  <Photo x={48} y={128} w={152} h={104} src={window.DEMO_DATA.dishes[0].image}/>
  <Txt x={124} y={248} size={12.5} tone="gray">{t('单张 RGB 食物照片','Single RGB dish photo')}</Txt>
  <Line d="M124 260 V284" tone="blue"/>
  <Box x={24} y={284} w={200} h={74} tone="blue" title={t('第 4 组专家 W2','Group 4 Expert W2')} sub={t('先给出稳健初值  e ∈ ℝ⁵','Baseline totals  e ∈ ℝ⁵')}
   info={t('固定的第 4 组绝对深度模型（测试 PMAE 23.4558%）先算出一版整盘五项初值 e，全程作为安全保底线，绝不直接推翻。','Frozen Group 4 metric-depth regressor (23.4558% PMAE) computes the reliable baseline vector e, always kept as the fallback anchor.')}/>
  <Pill x={44} y={376} w={160} h={30} tone="gray" size={12} text={t('安全保底线 · 始终保留','Always kept as fallback')}/>

  {/* Photo feeds Step 2 Qwen; W2 baseline e routes cleanly along bottom gutter y=438 directly into Step 4 output box */}
  <Line d="M200 176 H276" tone="blue"/>
  <Line d="M224 321 H250 V438 H1060 V410" tone="blue" dashed/>
  <Txt x={630} y={452} size={12} bold tone="blue">{t('保底主线：专家初值 e 始终直达最终裁决（未通过安检直接原样输出 e，零破坏风险）','Safety anchor: expert baseline e goes straight to final output (returned intact whenever any gate blocks)')}</Txt>

  {/* Step 2: Qwen semantic component -> sequential 3-tool recipe calculation */}
  <Line d="M445 64 V80" tone="purple" dashed/>
  <Box x={276} y={120} w={338} h={64} tone="navy" size={15} title="Pi-Core · Qwen2.5-VL-7B (语义观察员)" sub={t('仅看图识菜 + 估体积占比 · 严禁手写营养数字','Names visible foods & volume shares · No raw math')}
   info={t('312-token 极简固定内核驱动的状态机（每图 ≤7 步）：Qwen 只负责识别菜品名称与相对体积占比，所有加减乘除全部交给下方确定性工具，杜绝大模型数字幻觉。','312-token fixed kernel (≤7 steps/dish): Qwen only identifies foods and volume shares while deterministic tools handle all arithmetic.')}/>
  <Line d="M445 184 V206" tone="teal"/>

  <Box x={276} y={206} w={338} h={52} tone="teal" size={14} subSize={12} title="1. inspect_geometry" sub={t('读取 SAM+DA3 缓存 → 整盘体积 V (cm³)','SAM + DA3 cache → plate volume V (cm³)')}
   info={t('自动首步执行：给出食物前景掩码分数、RANSAC 盘面内点率以及盘面以上总体积 V (cm³)。','Runs automatically first: returns SAM mask score, RANSAC plane inlier ratio, and plate volume V (cm³).')}/>
  <Line d="M445 258 V276" tone="teal"/>
  <Box x={276} y={276} w={338} h={52} tone="teal" size={14} subSize={12} title="2. lookup_foods" sub={t('查训练集知识库 → 表观密度 ρ 与每 100g 营养','Training KB → apparent density ρ & per-100g macros')}
   info={t('按 aliases.json 归一化名称，查询仅由训练集统计的 167 种营养档案与 83 种拟合密度（未命中允许换名重试 1 次）。','Queries training-only KB (167 nutrient profiles, 83 fitted densities) via aliases.json (at most 1 retry).')}/>
  <Line d="M445 328 V346" tone="teal"/>
  <Box x={276} y={346} w={338} h={62} tone="teal" size={14} subSize={12} title="3. check_recipe" sub={t('物理公式  V × 占比 × ρ → 算出白盒配方值  r ∈ ℝ⁵','Physics math  V × share × ρ → recipe estimate r ∈ ℝ⁵')}
   info={t('完全确定性程序计算：各食材克数 = 总体积 × 体积占比 × 表观密度，再按每 100g 营养表汇总得到整盘白盒配方值 r。','Deterministic calculation: item grams = V × share × ρ, summed by per-100g profiles into recipe estimate r.')}/>

  {/* Step 2 -> Step 3 */}
  <Line d="M614 377 H640 V260 H666" tone="teal"/>
  <Line d="M779 64 V80" tone="purple" dashed/>

  {/* Step 3: Three Clear Safety Gates */}
  <Box x={666} y={120} w={226} h={76} tone="red" size={14} subSize={12} title={t('安检 ①  几何可靠关','Gate 1 · Geometry')} sub={t('SAM ≥ 0.85 & 盘面达标 · 拦 43 张','Mask ≥ 0.85 & plane · Blocks 43')}
   info={t('若 SAM 前景分割不可靠或盘面拟合内点率不足 0.5，体积 V 本身不可信，直接拦截不融合。','Blocks blending when SAM mask quality or RANSAC plate plane fit is unreliable (43/506 test dishes).')}/>
  <Line d="M779 196 V218" tone="red"/>
  <Box x={666} y={218} w={226} h={76} tone="red" size={14} subSize={12} title={t('安检 ②  密度覆盖关','Gate 2 · KB coverage')} sub={t('全部食材均命中密度库 · 拦 267 张','All foods have fitted ρ · Blocks 267')}
   info={t('只要盘中存在未收录或缺拟合密度的食材，白盒体积算重就残缺，直接拦截不融合。','Blocks blending if any visible ingredient lacks a fitted apparent density in the training KB (267/506 test dishes).')}/>
  <Line d="M779 294 V316" tone="red"/>
  <Box x={666} y={316} w={226} h={76} tone="red" size={14} subSize={12} title={t('安检 ③  物理幅度关','Gate 3 · Physical bounds')} sub={t('守恒无异常 & 偏离 ≤25% · 拦 37 张','Macro bounds & ≤25% shift · Blocks 37')}
   info={t('检查三大营养素热值守恒且配方值相对 W2 偏移不超过 ±25%，拦住极端异常估计（37/506 张）。','Checks macronutrient energy consistency and caps shift vs. W2 at ±25% (blocks 37/506 test dishes).')}/>

  {/* Step 3 -> Step 4: Clean 2-way split (Block -> keep_expert, Pass -> blend) */}
  <Line d="M892 178 H918 V164 H944" tone="gray"/>
  <Line d="M892 354 H918 V274 H944" tone="orange"/>

  <Box x={944} y={120} w={232} h={88} tone="gray" size={14.5} title={t('任一关拦截 (347 / 506)','Any gate blocks (347/506)')} sub={t('keep_expert → 原样输出  e','keep_expert → keep W2  e')}
   info={t('347 张测试图未通过三道安检，系统锁定 keep_expert 原样输出第 4 组专家 W2，保证零异常回退。','347/506 test dishes stop at the gates and safely keep W2 intact (0% fallback rate).')}/>
  <Box x={944} y={228} w={232} h={92} tone="orange" size={14.5} title={t('三关全过 (159 / 506)','All gates pass (159/506)')} sub="blend: ŷ = 0.88·e + 0.12·r"
   info={t('仅对 159 张高置信餐盘执行保守残差融合（α=0.12），其中 105 张误差下降，并输出可读 JSONL 审计轨迹。','Blends only the 159 high-confidence dishes with α=0.12 toward recipe r (105 improved), logging full JSONL traces.')}/>
  <Line d="M1060 208 V228" tone="gray" dashed arrow={false}/>
  <Line d="M1060 320 V344" tone="orange"/>
  <Box x={944} y={344} w={232} h={66} tone="navy" size={14.5} title={t('最终五项整盘预测','Final 5 plate totals')} sub={t('PMAE 23.4558% → 23.3585%','PMAE 23.4558% → 23.3585%')}
   info={t('相比第 4 组 W2 (23.4558%)，第 6 组 Pi-Agent 五项指标全部改善，测试平均 PMAE 降至 23.3585%。','Improves all five targets over Group 4 W2 (23.4558% → 23.3585% mean PMAE).')}/>
 </>
}

function Policy({en}){
 const t=(a,b)=>en?b:a
 const data=window.PI_DATA
 const rounds=data?.rounds||[]
 return <>
  <Panel x={6} y={6} w={274} h={370} title={t('①  冻结内核与初始 v0','①  Frozen core & root v0')} badge="tree.jsonl"/>
  <Panel x={296} y={6} w={506} h={370} title={t('②  分批汇总训练轨迹 → 独立提出候选','②  Batch traces → independent proposals')} badge={t('均从 v0 分支','Forked from v0')}/>
  <Panel x={818} y={6} w={376} h={370} title={t('③  外部验证器重放 → 未达标回滚','③  External verifier → rewind')} badge="96 Val Dishes"/>

  <Box x={24} y={58} w={238} h={72} tone="blue" title="Pi-Core + W2 + Tools" sub={t('权重与工具全程冻结','Frozen weights & tools')}
   info={t('RSI 严禁修改模型参数与工具代码，只允许提议新的外置 Workspace 配置文件（SKILL.md / calibration.json）。','RSI never mutates model weights or tool code—only proposes new external Workspace configs.')}/>
  <Line d="M143 130 V166" tone="blue"/>
  <Box x={24} y={166} w={238} h={76} tone="navy" title="Root v0 · α = 0.12" sub={t('96 图门控 PMAE 26.8817%','96-dish gate 26.8817%')}
   info={t('初始策略 v0：五项步长均为 0.12，无额外限制规则。后续 v1、v2、v3 均直接从 v0 派生。','Initial policy v0: uniform α=0.12 and empty SKILL.md. All three proposals branch directly from v0.')}/>
  <Line d="M143 242 V276" tone="blue"/>
  <Box x={24} y={276} w={238} h={78} tone="gray" title={t('2,338 条训练反馈轨迹','2,338 training traces')} sub={t('分 3 批 · 780 / 779 / 779 张','3 batches · 780 / 779 / 779')}
   info={t('按整批误差搜索最优步长 α 并归纳高受损拦截规则，避免单张图噪声干扰策略。','Aggregates full ~780-dish batches to search α and propose guardrail rules rather than reacting to single dishes.')}/>

  <Line d="M262 204 H288 V94 H316" tone="purple"/>
  <Line d="M288 204 H316" tone="purple"/>
  <Line d="M288 204 V314 H316" tone="purple"/>
  {rounds.map((r,i)=>{
    const y=94+110*i
    return <React.Fragment key={r.version}>
      <Box x={316} y={y-40} w={468} h={80} tone="purple" size={14.5} subSize={12.5}
       title={`${r.version} (父节点 ${r.parent})  ·  `+(i===0?t('新增规则：重量冲突 >35% 保底 W2','Rule: mass conflict >35% → W2'):t('新增规则：多食材混合盘保底 W2','Rule: mixed plate → W2'))}
       sub={'α = ['+r.alpha.map(a=>a.toFixed(2)).join(', ')+']  ·  '+t(`可校准 ${r.eligible}/${r.n_train} 张`,`${r.eligible}/${r.n_train} eligible`)}
       info={t(`第 ${r.round} 轮候选 (${r.version})：在 ${r.eligible} 张通过安检的训练图上拟合五项步长 α，并向 SKILL.md 写入一条拦截规则。`,`Round ${r.round} (${r.version}): fits 5 α weights on ${r.eligible} eligible dishes and proposes 1 SKILL.md rule.`)}/>
      <Line d={`M784 ${y} H838`} tone="purple"/>
      <Box x={838} y={y-40} w={336} h={80} tone="red" size={14.5} subSize={12.5}
       title={`Gate PMAE  ${r.gate_pmae.toFixed(4)}%`}
       sub={t('未达标 · 回滚至 v0','Rejected · Rewind to v0')+`  (+${(r.gate_pmae-data.baseline.gate_pmae).toFixed(4)} pp)`}
       info={t(`独立验证器 verifier.py 在 96 张验证图重放：PMAE 比 v0 (26.8817%) 上升 ${(r.gate_pmae-data.baseline.gate_pmae).toFixed(4)} pp，自动拒绝并回滚至 v0。`,`verifier.py replay on 96 held-out dishes: PMAE rose +${(r.gate_pmae-data.baseline.gate_pmae).toFixed(4)} pp vs v0; rejected and rewound.`)}/>
    </React.Fragment>
  })}

  <Line d="M1006 376 V404" tone="teal"/>
  <Box x={818} y={404} w={376} h={74} tone="teal" size={14} subSize={12} title={t('verifier.py 验收门槛','verifier.py paired gate')} sub={t('轨迹重放一致 & ΔPMAE ≤ −0.05 pp','Exact replay & ΔPMAE ≤ −0.05 pp')}
   info={t('独立进程重算每条轨迹并校验验证集提升，拦住因训练折分布偏移带来的过拟合策略。','Out-of-process replay catches overfit batch updates before they can touch the test split.')}/>
  <Line d="M818 441 H802" tone="teal"/>
  <Box x={296} y={404} w={506} h={74} tone="orange" size={14.5} subSize={12} title={t('三轮候选全部回滚 · 锁定冻结 v0','All 3 proposals rewound · Freeze v0')} sub={t('验证门控起到“安全保险丝”作用，杜绝策略漂移','Gate acts as a safety fuse preventing policy drift')}/>
  <Line d="M296 441 H280" tone="orange"/>
  <Box x={6} y={404} w={274} h={74} tone="navy" size={14.5} subSize={12.5} title={t('最终测试集评测 (506 张)','Test evaluation (506 dishes)')} sub={t('第 6 组 (v0) · PMAE 23.3585%','Group 6 (v0) · PMAE 23.3585%')}/>
 </>
}

export default function PiFigure({en,initialMode=0}){
 const [mode,setMode]=useState(initialMode)
 const t=(a,b)=>en?b:a
 return <Figure {...{en,mode}} onMode={setMode}
  modes={[t('单图决策流水线 (Pi-Loop)','Per-Dish Pipeline'),t('RSI 策略验证与回滚','RSI Gate & Rewind')]}
  title={mode?t('任务三极限挑战 · 第 6 组：RSI 策略验证与回滚闭环','Task 3 Challenge · Group 6: RSI Policy Gate & Rewind'):t('任务三极限挑战 · 第 6 组：Pi-Agent 白盒复核与受控融合','Task 3 Challenge · Group 6: Pi-Agent White-Box Audit & Gated Blend')}
  subtitle={mode?t('仅更新外置 Workspace 配置；三轮候选均从 v0 分支并经 96 图独立验证回滚','Mutates external Workspace only; v1–v3 branch from v0 and rewind under 96-dish verification'):t('W2 先算保底初值 e → Qwen 调工具查表算白盒配方 r → 过三道安检才融合 12%，不过关直接保底 e','W2 computes fallback e → Qwen calls deterministic tools for recipe r → 3 safety gates allow 12% blend or keep e')}
  delta={mode
   ?t('核心逻辑：绝不让 Agent 在无监督下改自己代码；只演化 3 个外置配置文件并由外部 verifier.py 重放验收。三轮候选均未达标，全部诚实回滚至 v0。','Core logic: only 3 external config files may evolve, audited out-of-process by verifier.py. All 3 candidates failed the 96-dish gate and rewound to v0.')
   :t('核心逻辑：大模型只负责“看图识菜与估占比”，物理加减乘除全交确定性工具，再经三道硬安检过滤掉 347 张高风险餐盘，仅对 159 张高置信样本融合 12%，PMAE 降至 23.3585%。','Core logic: Qwen handles visual naming/shares while tools do deterministic math; 3 hard gates filter 347 risky dishes and safely blend 159 (23.4558% → 23.3585%).')}
  height={mode?490:466}
  legend={mode
   ?[['blue',t('固定内核与工具','Frozen core & tools')],['purple',t('Workspace 候选','Workspace proposals')],['red',t('未达标回滚','Rejected & rewound')],['teal',t('外部验证器','External verifier')]]
   :[['blue',t('W2 保底主线','W2 fallback path')],['teal',t('确定性白盒工具','Deterministic tools')],['red',t('三道硬安检','3 safety gates')],['orange',t('保守残差融合','Conservative blend')],['purple',t('外置只读策略','Read-only policy')]]}
  intro={mode
   ?t('点选 v1–v3 候选或红色回滚节点查看每轮搜索出的权重与 96 图验证差值。','Click v1–v3 candidates or red rewind boxes to inspect searched α weights and 96-dish gate deltas.')
   :t('按 ①→②→③→④ 从左到右阅读：先由 W2 算保底初值 e，再由 Qwen 调 3 个工具算出白盒配方 r，三道安检全过才执行 12% 融合；下方可逐帧回放 2,338 张真实轨迹。','Read left to right (①→④): W2 sets fallback e, Qwen runs 3 deterministic tools for recipe r, and only dishes passing all 3 gates blend by 12%.')}>
  {mode?<Policy en={en}/>:<Inference en={en}/>}
 </Figure>
}
