import React,{useState} from 'react'
import {Figure,Panel,Box,Pill,Line,Txt,Photo} from './FigureKit.jsx'

function Inference({en}){
 const t=(a,b)=>en?b:a
 return <>
  {/* Compact top strip: External read-only Workspace (decoupled from fixed kernel) */}
  <Panel x={6} y={6} w={1188} h={58} dashed title={t('外置策略配置  Workspace (v0)','External Policy Config · Workspace (v0)')} badge={t('只读加载 · 权重冻结','Read-only · Frozen weights')}/>
  <Box x={346} y={15} w={252} h={40} tone="purple" size={13} subSize={11} title="SKILL.md" sub={t('条件约束规则（v0 为空）','Conditional rules (empty in v0)')}
   info={t('外置 Markdown 规则文件，用于限定不执行融合的餐盘条件。v0 初始为空，后续 RSI 提出的 3 轮候选规则均未通过验证集门控而回滚。','External Markdown rules specifying when blending is skipped. Empty in v0; all 3 RSI proposals failed validation and rewound.')}/>
  <Box x={614} y={15} w={252} h={40} tone="purple" size={13} subSize={11} title="aliases.json" sub={t('食材同义词映射表','Food synonym mapping')}
   info={t('将模型输出的食材名称规范映射到训练集知识库的标准名称，供 lookup_foods 检索使用。','Maps predicted food names to canonical training KB keys during lookup_foods.')}/>
  <Box x={882} y={15} w={296} h={40} tone="purple" size={13} subSize={11} title="calibration.json" sub={t('83 种拟合密度 + 融合权重 α = 0.12','83 fitted densities + α = 0.12')}
   info={t('保存训练集最小二乘拟合的 83 种食材表观密度 (g/cm³)，以及五项营养各自的融合权重 α（v0 均为 0.12）。','Stores 83 training-fitted apparent densities (g/cm³) and per-target blending weights α (0.12 in v0).')}/>

  {/* Clean 4-step left-to-right causal pipeline */}
  <Panel x={6} y={80} w={236} h={346} title={t('①  专家模型基线预测','①  Expert baseline')} badge="W2 · e ∈ ℝ⁵"/>
  <Panel x={258} y={80} w={374} h={346} title={t('②  工具链营养估算','②  Tool-chain estimate')} badge="Pi-Core · 312 tok"/>
  <Panel x={648} y={80} w={262} h={346} title={t('③  三重条件校验','③  Three validity checks')} badge={t('异常过滤','Filter invalid')}/>
  <Panel x={926} y={80} w={268} h={346} title={t('④  门控融合输出 (commit)','④  Gated output (commit)')} badge="Keep / Blend"/>

  {/* Step 1: Photo -> W2 baseline (top track) & Pi-Agent review (bottom track) */}
  <Photo x={48} y={132} w={152} h={104} src={window.DEMO_DATA.dishes[0].image}/>
  <Line d="M124 236 V278" tone="blue"/>
  <Box x={24} y={278} w={200} h={78} tone="blue" title={t('第 4 组专家 W2','Group 4 Expert W2')} sub="e ∈ ℝ^{5}"
   info={t('冻结的第 4 组绝对深度模型（测试 PMAE 23.4558%）预测整盘五项初始值 e，作为默认基准输出。','Frozen Group 4 metric-depth regressor (23.4558% PMAE) computes the baseline vector e as the default prediction.')}/>
  <Pill x={44} y={376} w={160} h={30} tone="gray" size={12} text={t('基线初值','Baseline anchor')}/>

  {/* Photo feeds Step 2 Qwen; W2 baseline e routes cleanly along bottom gutter y=438 directly into Step 4 output box */}
  <Line d="M200 176 H276" tone="blue"/>
  <Line d="M224 317 H250 V438 H1060 V410" tone="blue" dashed/>

  {/* Step 2: Qwen semantic component -> sequential 3-tool recipe calculation */}
  <Line d="M445 64 V80" tone="purple" dashed/>
  <Box x={276} y={120} w={338} h={64} tone="navy" size={15} title="Pi-Core · Qwen2.5-VL-7B" sub={t('输出食材与体积占比  →  s_{k}','Outputs foods & volume shares → s_{k}')}
   info={t('由 312-token 精简提示词驱动的状态机（单图 ≤7 步）：Qwen 仅输出食材名称与相对体积占比 s_k，数值汇总全部交由下方确定性工具完成。','312-token fixed loop (≤7 steps/dish): Qwen only identifies foods and volume shares s_k while deterministic tools perform all numerical calculation.')}/>
  <Line d="M445 184 V206" tone="teal"/>

  <Box x={276} y={206} w={338} h={52} tone="teal" size={14} subSize={12.5} title="1. inspect_geometry" sub={t('输出整盘体积  →  V (cm^{3})','Outputs plate volume → V (cm^{3})')}
   info={t('首步自动执行：读取 SAM+DA3 几何缓存，返回掩码分数、盘面内点率及盘面以上总体积 V (cm³)。','Runs first automatically: reads SAM+DA3 cache and returns mask score, plane inlier ratio, and plate volume V (cm³).')}/>
  <Line d="M445 258 V276" tone="teal"/>
  <Box x={276} y={276} w={338} h={52} tone="teal" size={14} subSize={12.5} title="2. lookup_foods" sub={t('查库输出密度与营养  →  ρ_{k}, u_{k}','Queries KB → density ρ_{k}, nutrition u_{k}')}
   info={t('经 aliases.json 归一食材名，从训练集知识库查出每种食材的表观密度 ρ_k 与单位营养向量 u_k（未命中允许重试 1 次）。','Queries training-only KB via aliases.json for apparent density ρ_k and per-gram nutrition vector u_k (at most 1 retry).')}/>
  <Line d="M445 328 V346" tone="teal"/>
  <Box x={276} y={346} w={338} h={62} tone="teal" size={14} subSize={12.5} title="3. check_recipe" sub="r = ∑_{k} (V · s_{k} · ρ_{k}) · u_{k} ∈ ℝ^{5}"
   info={t('确定性汇总：先算各食材重量 m_k = V · s_k · ρ_k，再乘以单位营养向量 u_k 求和得到整盘估算向量 r ∈ ℝ⁵。','Deterministic aggregation: computes item mass m_k = V · s_k · ρ_k and sums with u_k to get plate vector r ∈ ℝ⁵.')}/>

  {/* Step 2 -> Step 3 */}
  <Line d="M614 377 H640 V260 H666" tone="teal"/>
  <Line d="M779 64 V80" tone="purple" dashed/>

  {/* Step 3: Three Clear Validity Checks */}
  <Box x={666} y={120} w={226} h={76} tone="red" size={14} subSize={12} title={t('1. 几何有效性校验','1. Geometry check')} sub={t('SAM ≥ 0.85 & 盘面达标 · 过滤 43 张','Mask ≥ 0.85 & plane · 43 filtered')}
   info={t('若 SAM 前景分割分数低于 0.85 或盘面拟合内点率低于 0.5，体积 V 不可靠，跳过融合。','Skips blending when SAM mask quality or RANSAC plate plane fit is unreliable (43/506 test dishes).')}/>
  <Line d="M779 196 V218" tone="red"/>
  <Box x={666} y={218} w={226} h={76} tone="red" size={14} subSize={12} title={t('2. 密度完整性校验','2. Density coverage')} sub={t('全部食材均命中密度库 · 过滤 267 张','All foods have fitted ρ · 267 filtered')}
   info={t('若餐盘中存在未收录或缺少拟合密度的食材，体积换算克重不完整，跳过融合。','Skips blending if any detected ingredient lacks a fitted density in the training KB (267/506 test dishes).')}/>
  <Line d="M779 294 V316" tone="red"/>
  <Box x={666} y={316} w={226} h={76} tone="red" size={13.5} title=""
   info={t('具体检查两项物理边界：① 配方估算值满足 蛋白质+脂肪+碳水 ≤ 总重 且 4P+9F+4C ≈ 热量；② 融合后相对 W2 初值偏移 |ŷ−e|/e 不超过 25%，过滤 37/506 张异常样本。','Checks two concrete constraints: (1) P+F+C ≤ mass and 4P+9F+4C ≈ kcal; (2) blended shift |ŷ−e|/e ≤ 25% vs. W2 (filters 37/506 test dishes).')}>
   <Txt x={779} y={335} bold size={13.5} tone="red">{t('3. 基本物理常识检查','3. Physical sanity check')}</Txt>
   <Txt x={779} y={356} size={11.2} tone="red">{t('4P+9F+4C ≈ 热量 · P+F+C ≤ 总重','4P+9F+4C ≈ kcal · P+F+C ≤ M')}</Txt>
   <Txt x={779} y={375} size={11.2} tone="red">{t('|ŷ − e| / e ≤ 25% · 过滤 37 张','|ŷ − e| / e ≤ 25% · 37 filtered')}</Txt>
  </Box>

  {/* Step 3 -> Step 4: Clean 2-way split (Block -> keep_expert, Pass -> blend) */}
  <Line d="M892 178 H918 V164 H944" tone="gray"/>
  <Line d="M892 354 H918 V274 H944" tone="orange"/>

  <Box x={944} y={120} w={232} h={88} tone="gray" size={14.5} title={t('任一条件未通过 (347 / 506)','Any check fails (347/506)')} sub={t('keep_expert → 沿用初值  e','keep_expert → keep W2  e')}
   info={t('347 张测试图未通过校验，沿用第 4 组专家预测值 e，测试集异常回退率为 0%。','347/506 test dishes fail checks and keep W2 intact (0% fallback rate).')}/>
  <Box x={944} y={228} w={232} h={92} tone="orange" size={14.5} title={t('全部校验通过 (159 / 506)','All checks pass (159/506)')} sub="ŷ = (1 − α) e + α r   (α = 0.12)"
   info={t('仅对 159 张高置信餐盘执行残差融合（α=0.12），其中 105 张误差下降，并记录完整 JSONL 轨迹。','Blends only the 159 validated dishes with α=0.12 toward recipe r (105 improved), logging full JSONL traces.')}/>
  <Line d="M1060 208 V228" tone="gray" dashed arrow={false}/>
  <Line d="M1060 320 V344" tone="orange"/>
  <Box x={944} y={344} w={232} h={66} tone="navy" size={14.5} title={t('最终五项整盘预测','Final 5 plate totals')} sub={t('总重量 · 热量 · 蛋白质 · 脂肪 · 碳水','Mass · Calories · Macros')}
   info={t('相比第 4 组 W2 (23.4558%)，第 6 组 Pi-Agent 五项指标均有改善，测试平均 PMAE 降至 23.3585%。','Improves all five targets over Group 4 W2 (23.4558% → 23.3585% mean PMAE).')}/>
 </>
}

function Policy({en}){
 const t=(a,b)=>en?b:a
 const data=window.PI_DATA
 const rounds=data?.rounds||[]
 // Mirrors Inference's exact 2-tier architecture:
 // TOP tier  (y=6..182):  External Workspace layer (the ONLY mutable layer in RSI -> tree.jsonl)
 // BOTTOM tier (y=198..444): Frozen execution engine (same Pi-Core+W2+Tools) -> Batch Proposer -> External Verifier
 return <>
  {/* TOP TIER: Mutable External Workspace (aligns with Inference's top Workspace bar) */}
  <Panel x={6} y={6} w={1188} h={176} dashed title={t('外置策略层  Workspace 版本树 (tree.jsonl · RSI 唯一可更新层)','External Policy Layer · Workspace Tree (tree.jsonl · Only Mutable Layer)')} badge={t('三轮均回滚至 v0','All 3 rewound to v0')}/>

  <Box x={24} y={52} w={218} h={108} tone="navy" size={15} subSize={12} title="Root · v0" sub="α = 0.12 · SKILL = ∅"
   info={t('初始父版本 v0：五项融合权重均为 0.12，SKILL.md 无附加约束。由于后续候选均未通过门控，v1、v2、v3 全部从 v0 独立分支。','Initial root policy v0 (uniform α=0.12, empty SKILL.md). Because no child passed the gate, v1–v3 all fork independently from v0.')}>
   <Pill x={46} y={128} w={174} h={22} tone="purple" size={11} text={t('最终保留版本','Final active version')}/>
  </Box>

  {/* Horizontal 3-branch star fork from v0 -> v1 / v2 / v3 */}
  <Line d="M242 106 H274 V68 H298" tone="purple"/>
  <Line d="M274 106 H298" tone="purple"/>
  <Line d="M274 106 V144 H298" tone="purple"/>

  {rounds.map((r,i)=>{
   const y=68+38*i
   const rule=i===0?t('规则：重量偏差 >35% 沿用 W2','Rule: mass conflict >35% → W2'):t('规则：多食材混合盘沿用 W2','Rule: mixed plate → W2')
   const diff=(r.gate_pmae-data.baseline.gate_pmae).toFixed(4)
   return <React.Fragment key={r.version}>
    <Box x={298} y={y-16} w={512} h={32} tone="purple" size={12.5}
     title={`${r.version} ← v0  ·  ${rule}  ·  α = [${r.alpha.map(a=>a.toFixed(2)).join(', ')}]`}
     info={t(`第 ${r.round} 轮候选 (${r.version})：汇总本批 ${r.eligible}/${r.n_train} 张可校准样本，分别搜索五项融合权重 α 并生成一条 SKILL.md 候选规则。`,`Round ${r.round} (${r.version}): fits per-target α on ${r.eligible}/${r.n_train} eligible dishes and proposes one SKILL.md rule.`)}/>
    <Line d={`M810 ${y} H848`} tone="purple"/>
    <Box x={848} y={y-16} w={328} h={32} tone="red" size={12.5}
     title={t(`96 图验证 +${diff} pp  →  拒绝 · 回滚 v0`,`96-dish gate +${diff} pp  →  Rewind to v0`)}
     info={t(`独立验证进程 verifier.py 在固定 96 张验证图重放：PMAE 由 26.8817% 升至 ${r.gate_pmae.toFixed(4)}% (+${diff} pp)，未达门控阈值，自动回滚至 v0。`,`verifier.py replay on 96 validation dishes: PMAE rose from 26.8817% to ${r.gate_pmae.toFixed(4)}% (+${diff} pp), triggering rewind to v0.`)}/>
   </React.Fragment>
  })}

  {/* BOTTOM TIER: Aligns 1-to-1 with Inference's execution pipeline (frozen) + RSI feedback loop */}
  <Panel x={6} y={204} w={374} h={238} title={t('①  冻结推理流程（同单图 Pi-Agent）','①  Frozen inference (same Pi-Agent)')} badge={t('权重与代码冻结','Frozen weights')}/>
  <Panel x={398} y={204} w={374} h={238} title={t('②  批次残差统计与候选生成','②  Batch residual proposer')} badge="feedback.py"/>
  <Panel x={790} y={204} w={404} h={238} title={t('③  独立验证集重放与裁决','③  External verifier & gate')} badge="verifier.py"/>

  {/* Box 1: Frozen Pi-Agent running 2,338 dishes */}
  <Line d="M133 182 V204" tone="purple" dashed/>
  <Box x={24} y={250} w={338} h={74} tone="blue" size={14.5} subSize={12} title="W2 + Pi-Core (312 tok) + 4 Tools" sub={t('与单图推理架构一致 · 全程不改权重','Identical to per-dish loop · Frozen')}
   info={t('RSI 阶段直接复用相同的冻结推理流程，不微调 7B 权重，也不修改工具代码。','Reuses the exact frozen per-dish pipeline without mutating LLM weights or tool code.')}/>
  <Line d="M193 324 V348" tone="blue"/>
  <Box x={24} y={348} w={338} h={74} tone="gray" size={14} subSize={12} title={t('分 3 批运行 2,338 张训练图','Run 3 batches (2,338 dishes)')} sub={t('780 / 779 / 779 张 → 记录 JSONL 轨迹','780 / 779 / 779 → JSONL traces')}
   info={t('每张图独立输出 JSONL 轨迹（含 W2 初值、工具返回值与融合候选），按批次汇总而不按单图噪声实时更新。','Logs per-dish JSONL trajectories across 3 partitions; aggregates by batch rather than single-dish noise.')}/>

  {/* Box 2: Batch proposer -> writes upward to Workspace candidates */}
  <Line d="M362 385 H389 V288 H416" tone="gray"/>
  <Box x={416} y={250} w={338} h={74} tone="orange" size={14} subSize={12} title={t('统计可校准样本残差','Aggregate batch residuals')} sub={t('网格搜索五项权重 α · 归纳高误差模式','Grid-search α ∈ ℝ^{5} · Mine error patterns')}
   info={t('仅对通过三重校验的样本统计残差，分别搜索五项融合权重 α，并归纳高频误差盘型写入 SKILL.md 候选。','Aggregates validated dishes in the batch to search per-target α and extract high-error patterns for SKILL.md.')}/>
  <Line d="M585 324 V348" tone="orange"/>
  <Box x={416} y={348} w={338} h={74} tone="purple" size={14} subSize={12} title={t('生成新 Workspace 分支','Propose new Workspace branch')} sub="v0 → v1 / v2 / v3  (SKILL + α)"
   info={t('将候选规则与权重写成新的外置版本分支提交验证，不覆盖父版本 v0。','Writes candidate config files as a new tree branch without overwriting parent v0.')}/>
  <Line d="M585 204 V182" tone="purple"/>

  {/* Box 3: External Verifier -> replays & judges upward */}
  <Line d="M754 385 H781 V288 H808" tone="purple"/>
  <Box x={808} y={250} w={368} h={74} tone="teal" size={14} subSize={12} title={t('96 张独立验证图 · 确定性重放','96 held-out dishes · Exact replay')} sub={t('离线复算工具公式与融合结果','Replays tool math & blend formula')}
   info={t('独立进程 verifier.py 重新核验每条轨迹与五项融合计算，确保结果可复现且无格式异常。','Out-of-process verifier.py recomputes every tool step and checks numeric consistency.')}/>
  <Line d="M992 324 V348" tone="teal"/>
  <Box x={808} y={348} w={368} h={74} tone="orange" size={14} subSize={12} title={t('配对验证门控 → 晋升或回滚','Paired gate → Promote or Rewind')} sub="ΔPMAE ≤ −0.05 pp  &  Fallback ≤ 5%"
   info={t('三轮候选均未达标，全部自动回滚至 v0，避免训练集过拟合，最终冻结 v0 用于 506 张测试集。','All 3 proposals failed the paired threshold and rewound to v0, preventing overfitting before testing on 506 dishes.')}/>
  <Line d="M992 204 V182" tone="red"/>
 </>
}

export default function PiFigure({en,initialMode=0}){
 const [mode,setMode]=useState(initialMode)
 const t=(a,b)=>en?b:a
 return <Figure {...{en,mode}} onMode={setMode}
  modes={[t('单图决策流水线 (Pi-Loop)','Per-Dish Pipeline'),t('RSI 策略验证与回滚','RSI Gate & Rewind')]}
  title={mode?t('第 6 组：RSI 外置策略演化与验证回滚','Group 6: RSI Policy Gate & Rewind'):t('第 6 组：Pi-Agent 工具调用与门控融合','Group 6: Pi-Agent Tool Loop & Gated Blend')}
  height={452}
  legend={mode
   ?[['blue',t('冻结推理与工具','Frozen core & tools')],['purple',t('Workspace 候选','Workspace proposals')],['red',t('未达标回滚','Rejected & rewound')],['teal',t('外部验证器','External verifier')]]
   :[['blue',t('W2 基线预测','W2 baseline path')],['teal',t('确定性计算工具','Deterministic tools')],['red',t('三重条件校验','3 validity checks')],['orange',t('残差融合输出','Residual blend')],['purple',t('外置策略配置','External policy')]]}
  intro={mode
   ?t('点选 v1–v3 候选或红色回滚节点查看每轮搜索权重与 96 图验证差值。','Click v1–v3 candidates or red rewind boxes to inspect searched α weights and 96-dish gate deltas.')
   :t('按 ①→②→③→④ 从左到右阅读：W2 输出基线初值 e，Qwen 经 3 个工具计算配方值 r，通过三重校验后按 α=0.12 融合；下方可回放 2,338 条轨迹。','Read left to right (①→④): W2 computes baseline e, Qwen runs 3 deterministic tools for recipe r, and validated dishes blend with α=0.12.')}>
  {mode?<Policy en={en}/>:<Inference en={en}/>}
 </Figure>
}
