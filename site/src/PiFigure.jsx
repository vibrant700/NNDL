import React from 'react'
import {Figure,Panel,Box,Pill,Line,Txt,Photo} from './FigureKit.jsx'

function Inference({en}){
 const t=(a,b)=>en?b:a
 return <>
  {/* Top strip: External Policy Workspace (v1 promoted via Case-Driven RSI) */}
  <Panel x={6} y={6} w={1188} h={58} dashed title={t('外置策略配置  Workspace (v1 · 错题本已晋升)','External Policy Config · Workspace (v1 · Promoted)')} badge={t('错题本驱动 · 权重冻结','Case-driven · Frozen weights')}/>
  <Box x={346} y={15} w={278} h={40} tone="purple" size={13} subSize={11} title="SKILL.md (v1)" sub={t('具体错例复盘经验 · 注入 Prompt','Case-grounded error lessons → Prompt')}
   info={t('由 RSI 从 80 张训练图真实错例归纳（如 dish_1567110631 生菜空隙体积虚高、dish_1565210009 鸡肉叠放低估），经 414 张验证集门控正式晋升为 v1 并注入提示词。','Synthesized by RSI from concrete training failure cases (e.g. dish_1567110631 lettuce air gaps, dish_1565210009 overlapping chicken), promoted on 414 val dishes to v1.')}/>
  <Box x={640} y={15} w={236} h={40} tone="purple" size={13} subSize={11} title="aliases.json" sub={t('食材同义词映射表','Food synonym mapping')}
   info={t('将 Qwen 输出的食材名称规范映射到训练集知识库的标准名称，未命中时触发单步候选消歧。','Maps detected food names to canonical training KB keys with 1-step candidate disambiguation.')}/>
  <Box x={892} y={15} w={286} h={40} tone="purple" size={13} subSize={11} title="calibration.json" sub={t('83 种拟合密度 + 融合档位 8% / 16%','83 fitted densities + 8% / 16% tiers')}
   info={t('保存训练集最小二乘拟合的 83 种食材表观密度 (g/cm³)，以及轻度 (8%) / 中度 (16%) 两档动态融合权重。','Stores 83 training-fitted apparent densities (g/cm³) and light (8%) / medium (16%) blend tiers.')}/>

  {/* Clean 4-step left-to-right modular workflow */}
  <Panel x={6} y={80} w={236} h={346} title={t('①  端到端辅助专家','①  End-to-end expert')} badge="G5 · e ∈ ℝ⁵"/>
  <Panel x={258} y={80} w={374} h={346} title={t('②  逐食材掩码测体积工作流','②  Per-food mask-volume workflow')} badge="Bbox → SAM → V_k"/>
  <Panel x={648} y={80} w={262} h={346} title={t('③  三重条件校验','③  Three validity checks')} badge={t('异常过滤','Filter invalid')}/>
  <Panel x={926} y={80} w={268} h={346} title={t('④  动态档位融合 (commit)','④  Dynamic tier commit')} badge="Keep / 8% / 16%"/>

  {/* Step 1: Photo -> Group 5 Spatial Volume Expert e */}
  <Photo x={48} y={132} w={152} h={104} src={window.DEMO_DATA.dishes[0].image}/>
  <Line d="M124 236 V278" tone="blue"/>
  <Box x={24} y={278} w={200} h={78} tone="blue" title={t('第 5 组专家 · 空间体积','Group 5 · Spatial Volume')} sub="e ∈ ℝ^{5}"
   info={t('冻结的新版第 5 组空间体积融合模型（原版 SAM ViT-H + RGB 正负提示，测试 PMAE 23.4206%）提供整盘五项辅助初值 e。','Frozen Group 5 spatial-volume model (original SAM ViT-H + RGB prompts, 23.4206% test PMAE) provides auxiliary baseline e.')}/>
  <Pill x={44} y={376} w={160} h={30} tone="gray" size={12} text={t('辅助基线初值','Auxiliary baseline')}/>

  {/* Photo feeds Step 2 Qwen; Group 5 baseline e routes as solid blue line into Step 4 decision boxes */}
  <Line d="M200 176 H276" tone="blue"/>
  <Line d="M224 317 H250 V438 H1186 V274 H1176" tone="blue"/>
  <Line d="M1186 274 V164 H1176" tone="blue"/>

  {/* Step 2: Qwen bbox grounding -> SAM ViT-H per-food mask M_k -> DA3 volume integral V_k -> KB m_k = V_k * rho_k */}
  <Line d="M445 64 V80" tone="purple" dashed/>
  <Box x={276} y={120} w={338} h={64} tone="navy" size={14.5} title="1. localize_foods · Qwen2.5-VL-7B" sub={t('结合 SKILL.md 识菜与 2D 框定位  →  bbox_{k}','Detects foods & 2D boxes with SKILL.md → bbox_{k}')}
   info={t('Qwen2.5-VL-7B 读入 v1 错题本，输出盘中每种食材的名称与 640×480 像素坐标框 bbox_k；若后续 3D 体积覆盖率 < 65%，自动根据未覆盖区域坐标打回补框。','Qwen2.5-VL-7B reads SKILL.md (v1) to output per-food names and 640×480 pixel bboxes; automatically refines boxes if 3D volume coverage < 65%.')}/>
  <Line d="M445 184 V206" tone="teal"/>

  <Box x={276} y={206} w={338} h={52} tone="teal" size={13.5} subSize={12} title="2. segment_and_measure (SAM + DA3)" sub={t('逐框分割互斥掩码 M_{k}  →  积分体积 V_{k} (cm^{3})','Per-box SAM mask M_{k} → volume V_{k} (cm^{3})')}
   info={t('SAM ViT-H 对每个 bbox_k 生成精细掩码（按小区域优先互斥分配像素），直接在缓存 DA3 逐像素体积图上积分得到各食材真实体积 V_k，测试集平均覆盖率达 78.2%。','SAM ViT-H segments each bbox_k with exclusive pixel assignment and integrates cached DA3 volume map directly into V_k (78.2% mean test coverage).')}/>
  <Line d="M445 258 V276" tone="teal"/>
  <Box x={276} y={276} w={338} h={52} tone="teal" size={13.5} subSize={12} title="3. lookup_foods (训练集知识库)" sub={t('名称消歧并查表  →  ρ_{k}, u_{k}','Disambiguates & queries KB → ρ_{k}, u_{k}')}
   info={t('查询训练集统计的 167 种营养档案与 83 种拟合密度；遇到口语化未命中名称时自动触发单步候选消歧（测试集修正 225 张）。','Queries training-only KB (167 profiles, 83 fitted densities) with 1-step candidate disambiguation (225 test dishes resolved).')}/>
  <Line d="M445 328 V346" tone="teal"/>
  <Box x={276} y={346} w={338} h={62} tone="teal" size={13.5} subSize={12.5} title="4. compute_recipe (白盒物理汇总)" sub="r = ∑_{k} (V_{k} · ρ_{k}) · u_{k} ∈ ℝ^{5}"
   info={t('彻底告别目测比例：直接按各食材掩码体积 V_k × 表观密度 ρ_k 得克重 m_k，累加单位营养 u_k 得到白盒整盘估算向量 r ∈ ℝ⁵。','No guessed shares: computes exact item mass m_k = V_k · ρ_k from per-food mask volumes and sums with u_k into r ∈ ℝ⁵.')}/>

  {/* Step 2 -> Step 3 */}
  <Line d="M614 377 H640 V260 H666" tone="teal"/>
  <Line d="M779 64 V80" tone="purple" dashed/>

  {/* Step 3: Three Clear Validity Checks */}
  <Box x={666} y={120} w={226} h={76} tone="red" size={13.5} subSize={11.5} title={t('1. 几何与覆盖率校验','1. Geometry & coverage')} sub={t('盘面可靠 & 覆盖 ≥65% · 过滤 52 张','Reliable & cov ≥65% · 52 filtered')}
   info={t('检查 SAM+DA3 盘面几何可靠且已框选掩码覆盖至少 65% 的三维食物体积，覆盖不足自动触发补框仍不达标则过滤（52/506 张）。','Requires reliable geometry and ≥65% 3D volume coverage even after box refinement (filters 52/506 test dishes).')}/>
  <Line d="M779 196 V218" tone="red"/>
  <Box x={666} y={218} w={226} h={76} tone="red" size={13.5} subSize={11.5} title={t('2. 密度完整性校验','2. Density coverage')} sub={t('未命中/缺密度体积 ≤15% · 过滤 110 张','Missing ρ vol ≤15% · 110 filtered')}
   info={t('要求绝大多数已测体积均命中训练集拟合密度表，缺密度体积占比超过 15% 时过滤不融合（110/506 张）。','Blocks blending if unresolved or density-missing ingredients exceed 15% of plate volume (110/506 test dishes).')}/>
  <Line d="M779 294 V316" tone="red"/>
  <Box x={666} y={316} w={226} h={76} tone="red" size={13.5} title=""
   info={t('检查两项物理边界：① 4P+9F+4C ≈ 热量、P+F+C ≤ 总重且表观密度在合理区间；② 融合后相对第 5 组偏移 |ŷ−e|/e ≤ 25%，过滤 73/506 张。','Checks (1) 4P+9F+4C ≈ kcal, P+F+C ≤ M, valid density; (2) blended shift |ŷ−e|/e ≤ 25% vs. Group 5 (73/506 filtered).')}>
   <Txt x={779} y={335} bold size={13.5} tone="red">{t('3. 基本物理常识检查','3. Physical sanity check')}</Txt>
   <Txt x={779} y={356} size={11.2} tone="red">{t('4P+9F+4C ≈ 热量 · P+F+C ≤ 总重','4P+9F+4C ≈ kcal · P+F+C ≤ M')}</Txt>
   <Txt x={779} y={375} size={11.2} tone="red">{t('|ŷ − e| / e ≤ 25% · 过滤 73 张','|ŷ − e| / e ≤ 25% · 73 filtered')}</Txt>
  </Box>

  {/* Step 3 -> Step 4 */}
  <Line d="M892 178 H918 V164 H944" tone="gray"/>
  <Line d="M892 354 H918 V274 H944" tone="orange"/>

  <Box x={944} y={120} w={232} h={88} tone="gray" size={14} title={t('未通过校验 (235 / 506)','Checks fail (235/506)')} sub={t('keep_expert → 沿用初值  e','keep_expert → keep G5  e')}
   info={t('235 张测试图未通过校验，原样保留第 5 组空间体积专家预测 e，异常回退率 0%。','235/506 test dishes keep Group 5 baseline intact with 0% fallback rate.')}/>
  <Box x={944} y={228} w={232} h={92} tone="orange" size={13.5} title={t('动态档位融合 (271 / 506)','Dynamic blend (271/506)')} sub="α ∈ {0.08 (143), 0.16 (128)}"
   info={t('Qwen 结合 SKILL.md 错题本与掩码证据自主选档：143 张轻度融合 (α=0.08)、128 张中度融合 (α=0.16)，测试平均 PMAE 由 23.4206% 降至 23.2333%。','Qwen selects blend_light (8%, 143 dishes) or blend_medium (16%, 128 dishes), cutting test PMAE from 23.4206% to 23.2333%.')}/>
  <Line d="M944 190 H934 V377 H944" tone="gray"/>
  <Line d="M1060 320 V344" tone="orange"/>
  <Box x={944} y={344} w={232} h={66} tone="navy" size={14.5} title={t('最终五项整盘预测','Final 5 plate totals')} sub={t('总重量 · 热量 · 蛋白质 · 脂肪 · 碳水','Mass · Calories · Macros')}
   info={t('相比新版第 5 组 (23.4206%)，第 6 组逐食材掩码工作流 Pi-Agent (v1) 测试平均 PMAE 降至 23.2333% (−0.1873 pp)。','Cuts test mean PMAE from Group 5 (23.4206%) to 23.2333% (−0.1873 pp).')}/>
 </>
}

export default function PiFigure({en}){
 const t=(a,b)=>en?b:a
 return <Figure en={en}
  title={t('第 6 组：逐食材掩码工作流 Pi-Agent + 错题本 RSI','Group 6: Per-Food Mask Workflow Pi-Agent + Case-Driven RSI')}
  height={452}
  legend={[['blue',t('第 5 组辅助基线','G5 baseline path')],['teal',t('逐食材掩码与白盒工具','Mask-volume & KB tools')],['red',t('三重条件校验','3 validity checks')],['orange',t('动态档位融合','Dynamic tier blend')],['purple',t('外置错题本 v1','Promoted SKILL v1')]]}
  intro={t('按 ①→②→③→④ 从左到右阅读：Qwen 读入 v1 错题本框出各食材 → SAM ViT-H 分割互斥掩码并直接积分 DA3 体积 V_k → 查密度汇总白盒配方 r → 过三重校验后与第 5 组专家动态融合。','Read left to right (①→④): Qwen localizes foods with SKILL v1 → SAM ViT-H integrates per-food volume V_k → KB computes white-box r → dynamic blend with Group 5.')}>
  <Inference en={en}/>
 </Figure>
}
