import React,{useState} from 'react'
import {Figure,Panel,Box,Pill,Line,Txt,Photo,Tokens} from './FigureKit.jsx'

function Inference({en}){
 const t=(a,b)=>en?b:a
 const tools=[
  ['inspect_geometry',t('自动首步 · SAM 掩码 + DA3 盘面体积','Auto step 1 · SAM mask & DA3 plane'),t('自动读取离线几何缓存：给出 cm³ 食物体积、P90 高度与前景占比。仅当 SAM 掩码分数 ≥ 0.85、RANSAC 盘面内点率 ≥ 0.5 且体积有效时才放行后续估重。','Reads cached SAM ViT-H mask and DA3 RANSAC support-plane volume. Requires mask score ≥ 0.85, plane inliers ≥ 0.5, and positive volume.')],
  ['lookup_foods',t('查训练集知识库 · 167 营养 / 83 密度','Training KB · 167 profiles / 83 densities'),t('Qwen 提交目测英文食材列表；工具经 aliases.json 归一后检索训练集营养档案与非负最小二乘拟合的表观密度 (g/cm³)，未命中时最多允许换名重试 1 次。','Normalizes Qwen’s food names via aliases.json and queries the training KB for per-100g nutrients and fitted apparent densities (at most 1 retry).')],
  ['check_recipe',t('V × 占比 × 密度 → 克数 → 五项候选 r','V × share × density → grams → r ∈ ℝ⁵'),t('程序确定性计算：整盘体积乘以体积占比和表观密度得各食材克数，再按每 100g 营养汇总出配方预测 r ∈ ℝ⁵，并逐一核查物理守恒与幅度越界。','Deterministic math: multiplies volume × share × apparent density for item grams, sums per-100g macros into r ∈ ℝ⁵, and runs physical gate checks.')],
  ['commit',t('受约束二选一 · keep_expert / blend','Constrained commit · keep_expert / blend'),t('Agent 绝不能手写任何营养数字：只能提交 keep_expert（保留 W2）或已通过三道安检的 blend 候选，并附简短审计理由；超时未提交自动回退 W2。','The LLM can never emit raw numbers—only select keep_expert or a gate-verified blend candidate with an audit reason (timeout falls back to W2).')]
 ]
 const files=[
  ['SKILL.md',t('准入护栏规则 · v0 为空','Routing guardrails · Empty in v0'),t('外置 Markdown 策略：既注入系统提示词，也被内核编译为结构化候选拦截规则。初始版本 v0 不附加额外限制。','Externalized Markdown policy injected into prompt and compiled into kernel checks. Version v0 starts with no extra restrictions.')],
  ['aliases.json',t('食材同义词映射表','Food synonym mapping'),t('供 lookup_foods 将开放词表名称对齐到训练集标准名。三轮 RSI 均无满足统计频次门槛的新别名写入。','Maps surface food names to canonical training KB entries during lookup_foods. No new aliases met threshold in RSI.')],
  ['calibration.json',t('83 种表观密度 + 步长 α=0.12','83 densities + α = 0.12'),t('保存训练集最小二乘拟合的食材表观密度 (g/cm³)，以及总重、热量、蛋白质、脂肪、碳水五项独立的融合权重 α（v0 均为 0.12）。','Stores training-fitted apparent densities (g/cm³) plus per-target blend weights α (all five initialized to 0.12 in v0).')]
 ]
 return <>
  <Panel x={6} y={6} w={224} h={426} title={t('①  输入与物理证据','①  Inputs & evidence')} badge="RGB + W2"/>
  <Panel x={246} y={6} w={298} h={426} title={t('②  Pi-Core · 极简固定内核','②  Pi-Core · Minimal kernel')} badge="312 / <500 tok"/>
  <Panel x={568} y={6} w={318} h={426} title={t('③  四个正交原子工具','③  Four orthogonal tools')} badge={t('零幻觉程序核算','Deterministic')}/>
  <Panel x={902} y={6} w={292} h={426} title={t('④  三道安检与受控融合','④  Safety gates & output')} badge="159 / 506 Blend"/>

  <Photo x={46} y={46} w={144} h={96} src={window.DEMO_DATA.dishes[0].image}/>
  <Line d="M190 94 H264" tone="blue"/>
  <Line d="M118 142 V164" tone="blue"/>
  <Box x={22} y={164} w={192} h={64} tone="blue" size={14.5} title={t('W2 营养回归专家','W2 regression expert')} sub={t('第 4 组 · DA3 绝对深度','Group 4 · Metric depth')}
   info={t('固定权重的第 4 组模型（测试 PMAE 23.4558%）先从图片给出五项稳健基准预测 e ∈ ℝ⁵；它与负责调工具复核的 Qwen 组件职责严格解耦。','Frozen Group 4 regressor (23.4558% test PMAE) predicts the 5 baseline totals e ∈ ℝ⁵, decoupled from the tool-calling Qwen component.')}/>
  <Line d="M118 228 V250" tone="blue"/>
  <Tokens x={42} y={250} w={152} h={26} n={5} labels={['W','Cal','P','F','C']} tone="gray"/>
  <Txt x={118} y={291} size={12.5} tone="gray">{t('专家基准初值  e ∈ ℝ⁵','Expert baseline  e ∈ ℝ⁵')}</Txt>
  <Line d="M194 263 H238 V114 H264" tone="gray"/>

  <Box x={22} y={314} w={192} h={98} tone="teal" dashed size={13.5} title={t('离线几何与知识库证据','Cached geometry & food KB')} sub={t('SAM+DA3 体积 · 167 营养 / 83 密度','SAM+DA3 cm³ · 167 foods / 83 ρ')}
   info={t('工具层直接读取的确定性外部数据源：① SAM ViT-H 掩码 + DA3 盘面拟合体积；② 仅从训练集统计的 167 种每 100g 营养均值与 83 种表观密度。','Deterministic evidence read by tools: (1) SAM ViT-H + DA3 RANSAC cm³ volume; (2) training-only KB with 167 nutrient profiles and 83 densities.')}/>

  {/* Panel 2: Pi-Core */}
  <Box x={264} y={52} w={262} h={86} tone="navy" size={17} title="Qwen2.5-VL-7B (语义组件)" sub={t('看图识菜 + 估体积占比 · 禁报数','Visual naming & shares · No raw math')}
   info={t('在 Pi-Agent 中退居“语义视觉观察员”：系统提示词仅 312 tokens（严控 <500），只负责辨认盘中食材、估计相对体积占比并发出单步 JSON 工具指令。','Acts strictly as a semantic observer under a 312-token (<500) system prompt: identifies visible foods, estimates volume shares, and emits 1 JSON tool call.')}/>
  <Line d="M395 138 V176" tone="blue"/>
  <Txt x={408} y={157} size={12.5} anchor="start" bold tone="blue">{t('单步 JSON 动作','1 JSON action')}</Txt>
  <Box x={264} y={176} w={262} h={76} tone="blue" size={15} title={t('Session · 状态机与参数校验','Session · State & schema check')} sub={t('每轮限 1 动作 · 每图最多 7 步','1 call/turn · Max 7 steps/dish')}
   info={t('极简确定性状态机：首步自动运行几何检查；严格校验工具名、字段合法性与占比求和 (=1)，拒绝非法调用并将报错原因拼回历史供模型修正。','Deterministic loop (≤7 steps including auto geometry): validates tool names, schema, and share sum (=1), returning structured errors on invalid calls.')}/>
  <Line d="M395 252 V288" tone="blue"/>
  <Box x={264} y={288} w={262} h={72} tone="gray" size={15} title={t('单图审计轨迹 · JSONL','Per-dish audit trace · JSONL')} sub={t('完整记录输入、观测、拦截与裁决','Logs calls, observations & gates')}
   info={t('每道菜生成独立 JSONL 轨迹文件，支持下方 2,338 张图逐帧回放，也是外部验证器 verifier.py 离线重算的唯一依据。','Every dish writes a complete JSONL trajectory powering the 2,338-dish interactive replay below and offline verifier.py auditing.')}/>
  <Pill x={276} y={380} w={238} h={28} tone="blue" text={t('内核代码与模型权重全程冻结','Frozen kernel code & LLM weights')}/>

  {/* Clean separated channels in Panel 2-3 gap (x=544..568): return dashed at x=551, dispatch solid at x=560 */}
  <Line d="M526 214 H560 V84 H586" tone="teal"/>
  <Line d="M560 174 H586" tone="teal"/>
  <Line d="M560 264 H586" tone="teal"/>
  <Line d="M560 214 V354 H586" tone="teal"/>
  <Line d="M586 98 H551 V95 H526" tone="teal" dashed/>
  <Line d="M586 188 H551 V95" tone="teal" dashed arrow={false}/>
  <Line d="M586 278 H551 V188" tone="teal" dashed arrow={false}/>

  {[84,174,264,354].map((y,i)=><Box key={i} x={586} y={y-34} w={282} h={68} tone="teal" size={15} subSize={12} title={tools[i][0]} sub={tools[i][1]} info={tools[i][2]}/>)}
  <Txt x={727} y={410} size={12} tone="teal">{t('实线：Session 分派执行   ·   虚线：观测结果回传 Qwen','Solid: Session dispatch   ·   Dashed: observation returned')}</Txt>

  {/* Offline evidence connects neatly into Panel 3 bottom at y=438 without crossing ANY dispatch lines! */}
  <Line d="M118 412 V438 H727 V432" tone="teal" dashed/>

  {/* Panel 4: 3 Safety Gates & Constrained Output */}
  <Line d="M868 264 H894 V94 H920" tone="orange"/>
  <Box x={920} y={48} w={256} h={92} tone="red" size={14.5} subSize={12} title={t('三道硬性安全安检门控','Three deterministic safety gates')} sub={t('①几何关(43) ②知识关(267) ③幅度关(37)','①Geometry(43) ②KB(267) ③Bounds(37)')}
   info={t('506 张测试图逐关过滤：① 几何关（SAM<0.85 或盘面拟合不足，拦 43 张）；② 知识关（含未登录食材或缺拟合密度，拦 267 张）；③ 幅度关（营养热量守恒异常或偏离 W2 超 ±25%，拦 37 张）。仅 159 张放行融合。','Filters 506 test dishes: Gate 1 unreliable mask/plane (43 blocked); Gate 2 missing KB density (267 blocked); Gate 3 macro bounds or >25% shift from W2 (37 blocked) → 159 safe blends.')}/>
  <Line d="M1048 140 V166" tone="orange"/>
  <Box x={920} y={166} w={256} h={70} tone="orange" size={15} subSize={13.5} title={t('保守残差融合候选','Conservative residual blend')} sub="ŷ = e + α ⊙ (r − e)   (α = 0.12)"
   info={t('仅对三关全过的样本生成融合候选：在 W2 专家初值 e 基础上，向白盒物理配方核算值 r 迈出 α=12% 的受控修正步长。','For dishes passing all 3 gates, nudges W2 baseline e by α=12% toward the physics-based recipe estimate r.')}/>
  <Line d="M1048 236 V260" tone="orange"/>
  <Line d="M868 354 H895 V293 H920" tone="teal"/>
  <Box x={920} y={260} w={256} h={66} tone="orange" size={14.5} title={t('受约束裁决输出','Gated decision')} sub={t('放行 → blend  |  拦截 → 保底 W2','Pass → blend  |  Block → keep W2')}
   info={t('任何一关未通过时强制锁定 keep_expert（零负向破坏风险）；通过安检时由 commit 确认融合并写入可解释理由。','Any gate failure locks output to W2 (zero downside corruption); passing dishes commit the verified blend with rationale.')}/>
  <Line d="M1048 326 V348" tone="orange"/>
  <Box x={920} y={348} w={256} h={66} tone="navy" size={14.5} title={t('整盘五项最终预测','Final 5 plate totals')} sub={t('第 6 组 · 测试 PMAE 23.3585%','Group 6 · Test PMAE 23.3585%')}
   info={t('测试集 506 张总平均 PMAE 从第 4 组 W2 的 23.4558% 降至 23.3585%（5 项指标全线改善，零异常回退）。','Reduces 506-dish test mean PMAE from 23.4558% (Group 4 W2) to 23.3585% with improvements across all 5 targets and 0% fallback.')}/>

  {/* Bottom Panels: Workspace (5) + External Verifier (6) — Workspace feeds Session cleanly via left gutter x=254! */}
  <Line d="M254 456 V214 H264" tone="purple" dashed/>
  <Panel x={6} y={456} w={880} h={124} title={t('⑤  Workspace · 外置只读策略配置（与固定内核解耦）','⑤  Workspace · Externalized read-only policy files')} badge="v0 · Read-Only"/>
  {files.map(([title,sub,info],i)=><Box key={title} x={22+i*286} y={496} w={270} h={68} title={title} sub={sub} info={info} tone="purple" size={14.5} subSize={12}/>)}

  <Line d="M526 324 H541 V446 H1048 V456" tone="teal" dashed/>
  <Panel x={902} y={456} w={292} h={124} title={t('⑥  外部验证与 RSI','⑥  External verifier & RSI')} badge="verifier.py"/>
  <Box x={920} y={496} w={256} h={68} tone="teal" size={14} subSize={12} title={t('独立重放校验 · 门控回滚','Deterministic replay & gate')} sub={t('96 图配对核验 · 切换视图看版本树','96-dish gate · See RSI tab')}
   info={t('verifier.py 在进程外独立重放每条工具轨迹、复算融合公式，并在 96 张验证图上决定候选 Workspace 是晋升还是回滚至 v0。','Decoupled verifier.py replays tool math from scratch and enforces the 96-dish paired gate before any Workspace update can be promoted.')}/>
  <Line d="M902 530 H886" tone="purple" dashed/>
 </>
}

function Policy({en}){
 const t=(a,b)=>en?b:a
 const data=window.PI_DATA
 const rounds=data?.rounds||[]
 return <>
  <Panel x={6} y={6} w={282} h={378} title={t('①  父节点与分批反馈','①  Parent v0 & 3 batches')} badge="tree.jsonl"/>
  <Panel x={304} y={6} w={522} h={378} title={t('②  Workspace 候选树 · 均从 v0 独立派生','②  Candidate branches · All forked from v0')} badge={t('拒绝链式漂移','Star branching')}/>
  <Panel x={842} y={6} w={352} h={378} title={t('③  外部验证器 · verifier.py 重放','③  External verifier · verifier.py')} badge="96 Val Dishes"/>

  <Box x={24} y={54} w={246} h={76} tone="blue" title="Pi-Core + W2 + Tools" sub={t('内核 312 tok · 权重与工具冻结','Frozen kernel, weights & tools')}
   info={t('Pi 架构自进化铁律：RSI 严禁修改模型参数、工具代码与验证脚本，只允许提议新的 Workspace 文本/JSON 配置分支。','Core Pi principle: RSI never mutates LLM weights, tool code, or verifier logic—only proposes new Workspace config branches.')}/>
  <Line d="M147 130 V166" tone="blue"/>
  <Box x={24} y={166} w={246} h={80} tone="navy" title="Root v0 · α = [0.12 × 5]" sub={t('96 图门控 PMAE  26.8817%','96-dish gate PMAE  26.8817%')}
   info={t('根节点 v0：五项融合步长全为 0.12，SKILL.md 无附加限制。由于后续候选均未过关，v1、v2、v3 在 tree.jsonl 中均以 v0 为直接父节点。','Root node v0: uniform α=0.12 and empty SKILL.md. Because no child passed the gate, v1, v2, and v3 all branch directly from parent v0.')}/>
  <Line d="M147 246 V282" tone="blue"/>
  <Box x={24} y={282} w={246} h={80} tone="gray" title={t('2,338 条训练轨迹汇总','2,338 training dish traces')} sub={t('三折批次 · 780 / 779 / 779 张','3 partitions · 780 / 779 / 779')}
   info={t('绝不按单图噪声改策略：每跑完一整批（约 780 张图），才聚合可核算样本的残差最小二乘搜索新 α，并归纳高频受损模式写入 SKILL.md。','Never updates on single-dish noise: aggregates a full ~780-dish batch to fit per-target α via grid search and mine failure rules for SKILL.md.')}/>

  <Line d="M270 206 H295 V94 H324" tone="purple"/>
  <Line d="M295 206 H324" tone="purple"/>
  <Line d="M295 206 V318 H324" tone="purple"/>
  {rounds.map((r,i)=>{
    const y=94+112*i
    return <React.Fragment key={r.version}>
      <Box x={324} y={y-41} w={482} h={82} tone="purple" size={15} subSize={13}
       title={`${r.version} (parent: ${r.parent})  ·  `+(i===0?t('规则：重量冲突 >35% 保底 W2','Rule: mass conflict >35% → W2'):t('规则：多食材混合盘保底 W2','Rule: mixed plate → W2'))}
       sub={'α = ['+r.alpha.map(a=>a.toFixed(2)).join(', ')+']   ·   '+t(`本批可校准 ${r.eligible}/${r.n_train} 张`,`${r.eligible}/${r.n_train} eligible`)}
       info={t(`第 ${r.round} 轮候选 (${r.version})：在 ${r.eligible} 张通过三关的训练图上按五项分别搜索最优 α，并向 SKILL.md 写入一条拦截规则；aliases.json 无新增。`,`Round ${r.round} (${r.version}): searches 5 target-specific α weights on ${r.eligible} eligible dishes and appends 1 guardrail rule to SKILL.md.`)}/>
      <Line d={`M806 ${y} H862`} tone="purple"/>
      <Box x={862} y={y-41} w={312} h={82} tone="red" size={15} subSize={13}
       title={`Gate PMAE  ${r.gate_pmae.toFixed(4)}%`}
       sub={t('未达标 · 回滚至 v0','Rejected · Rewind to v0')+`  (+${(r.gate_pmae-data.baseline.gate_pmae).toFixed(4)} pp)`}
       info={t(`verifier.py 在固定 96 张验证图上独立重算：PMAE 比父版本 v0 (26.8817%) 上升 ${(r.gate_pmae-data.baseline.gate_pmae).toFixed(4)} pp，触发自动回滚，指针退回 v0。`,`verifier.py replay on 96 held-out validation dishes: PMAE rose by +${(r.gate_pmae-data.baseline.gate_pmae).toFixed(4)} pp vs v0, triggering automatic rewind.`)}/>
    </React.Fragment>
  })}

  <Line d="M1018 384 V416" tone="teal"/>
  <Box x={842} y={416} w={352} h={86} tone="teal" size={14.5} subSize={12.5} title={t('verifier.py 双重硬门槛','verifier.py paired acceptance gate')} sub={t('轨迹重放一致 & ΔPMAE ≤ −0.05 pp & 回退 ≤ 5%','Exact replay + ΔPMAE ≤ −0.05 pp + fallback ≤ 5%')}
   info={t('训练折残差分布与未见验证图存在偏移——独立门控成功拦住了过拟合更新，防止策略漂移。','Because W2 was already trained on the training split, batch residual statistics slightly overfit; the independent 96-dish gate prevented degradation.')}/>
  <Line d="M842 459 H826" tone="teal"/>
  <Box x={304} y={416} w={522} h={86} tone="orange" size={15} subSize={12.5} title={t('三轮候选全部回滚 · 最终锁定冻结 v0','All three candidates rewound · Freeze root v0')} sub={t('科学结论：验证门控防止了策略退化，测试集收益来自 v0 白盒工具核验','Takeaway: gate prevented policy drift; test gain comes purely from v0 tool auditing')}
   info={t('如实报告负向演化结果：RSI 在该数据设定下起到“安全保险丝”而非额外刷分作用，绝不挑选未过门控的候选去碰测试集。','Honest reporting: RSI acted as a safety fuse rather than an extra score booster; only the gate-approved v0 was evaluated on test.')}/>
  <Line d="M304 459 H288" tone="orange"/>
  <Box x={6} y={416} w={282} h={86} tone="navy" size={15} subSize={13} title={t('测试集独立评测 · 506 张','Final test evaluation · 506 dishes')} sub={t('第 6 组 (v0) · PMAE 23.3585%','Group 6 (v0) · PMAE 23.3585%')}
   info={t('冻结 v0 在 506 张测试图上融合 159 张、保留专家 347 张、异常回退 0 张，相比第 4 组 W2 (23.4558%) 平均 PMAE 下降 0.0973 pp。','Frozen v0 blends 159/506 test dishes (347 keep W2, 0 fallback), lowering mean PMAE from 23.4558% to 23.3585% (−0.0973 pp).')}/>
 </>
}

export default function PiFigure({en,initialMode=0}){
 const [mode,setMode]=useState(initialMode)
 const t=(a,b)=>en?b:a
 return <Figure {...{en,mode}} onMode={setMode}
  modes={[t('单图受控工具环 (Pi-Loop)','Per-Dish Pi-Loop'),t('RSI 版本树与独立验证器','RSI Tree & Verifier')]}
  title={mode?t('任务三极限挑战 · 第 6 组：RSI 策略演化与外部验证器 (tree.jsonl + verifier.py)','Task 3 Challenge · Group 6: Branching RSI Tree & External Verifier'):t('任务三极限挑战 · 第 6 组：Pi-Agent 极简内核 + 四原子工具 + 三道门控','Task 3 Challenge · Group 6: Pi-Agent Minimal Kernel, 4 Tools & 3 Gates')}
  subtitle={mode?t('只演化外置 Workspace 文件；三轮候选均从 v0 独立分支并经 96 图配对重放回滚','Mutates external Workspace files only; v1–v3 branch from v0 and rewind under 96-dish paired replay'):t('312-token 极简内核调度 Qwen 语义观察与程序化物理体积密度核算，受控修正第 4 组专家 W2','312-token fixed kernel pairs Qwen visual semantics with deterministic cm³×density math to audit Group 4 W2')}
  delta={mode
   ?t('相比无门控自更新 Agent：将策略限制在 3 个只读文件，由进程外 verifier.py 在 96 张验证图上确定性重放；三轮候选 (+0.015~+0.033 pp) 均被诚实回滚至 v0，杜绝策略漂移。','vs. Unchecked self-modifying agents: restricts updates to 3 Workspace files audited out-of-process by verifier.py on 96 dishes; all 3 overfit branches safely rewound to v0.')
   :t('相比第 4 组黑盒专家 W2 (23.4558%)：Qwen 只认菜估占比、工具查表算克数，经三道硬门控筛出 159/506 张高置信餐盘做 α=0.12 保守融合，测试 PMAE 降至 23.3585%。','vs. Group 4 black-box W2 (23.4558%): Qwen names foods while tools compute cm³×density math across 3 safety gates (159/506 blended), reaching 23.3585% test PMAE.')}
  height={mode?516:592}
  legend={mode
   ?[['blue',t('固定内核与根节点','Frozen core & root v0')],['purple',t('Workspace 候选分支','Candidate branches')],['red',t('未过门控回滚','Rejected & rewound')],['teal',t('外部独立验证器','External verifier')]]
   :[['blue',t('固定内核 / W2 专家','Fixed core & W2')],['teal',t('原子工具 / 证据 / 验证','Tools & verifier')],['orange',t('保守残差融合','Residual blend')],['red',t('三道硬安检','3 safety gates')],['purple',t('外置只读 Workspace','Workspace policy')]]}
  intro={mode
   ?t('点选 v1–v3 候选分支或右侧红色回滚节点，可查看每轮搜索出的五项 α 权重、新增 SKILL.md 规则及在 96 张验证图上的精确 PMAE 差值。','Click v1–v3 branches or red rejection boxes to inspect searched α vectors, proposed SKILL.md rules, and paired 96-dish PMAE deltas.')
   :t('点选任一模块查看 Pi 四大设计支柱（312-token 极简内核、4 个正交工具、三道硬安检门控、外置只读 Workspace）；下滑可逐帧回放 2,338 张真实训练轨迹。','Click any block to inspect the four Pi pillars (312-token kernel, 4 orthogonal tools, 3 safety gates, read-only Workspace); scroll down to replay 2,338 dish traces.')}>
  {mode?<Policy en={en}/>:<Inference en={en}/>}
 </Figure>
}
