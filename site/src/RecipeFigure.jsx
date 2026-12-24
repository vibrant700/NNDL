import React,{useState} from 'react'
import {Figure,Panel,Box,OpNode,Line,Txt,Photo,Tokens} from './FigureKit.jsx'

function VitStage({en,photo}){
 const t=(a,b)=>en?b:a
 return <>
  {/* Left frozen ViT cleanly forks horizontally into Top Track (Group 1) and Bottom Track (Group 2) — ZERO crossing! */}
  <Panel x={6} y={6} w={336} h={358} title={t('①  冻结 ViT-B/16 特征','①  Frozen ViT-B/16')} badge="196 × 768"/>
  <Panel x={360} y={6} w={834} h={172} title={t('②  第 1 组：纯 JSON 自回归生成（无回归头解耦）','②  Group 1: Pure JSON autoregressive tokens')} badge="F1 0.0776"/>
  <Panel x={360} y={192} w={834} h={172} title={t('③  第 2 组：名称生成 + 双回归头首次解耦','③  Group 2: Constrained names + dual regression heads')} badge="F1 0.3216"/>

  <Photo x={24} y={64} w={106} h={84} src={photo} label="RGB"/>
  <Line d="M130 106 H156" tone="blue"/>
  <Box x={156} y={60} w={168} h={92} tone="blue" title="ViT-B / 16 (冻结)" sub={t('沿用任务一 196 Patch','Frozen 196 patches')}
   info={t('任务二早期探索直接沿用任务一的冻结 ViT-B/16 特征与轻量级自建 Transformer 解码器（无预训练语言先验）。','Early Task 2 baselines reuse Task 1’s frozen ViT-B/16 features with a small from-scratch Transformer decoder.')}/>
  <Box x={24} y={208} w={300} h={134} tone="gray" size={13.5} title={t('小词表从头训解码器的共性局限','Small scratch decoder limitation')} sub={t('在 2,338 张多食材图上缺乏食物语义先验','Lacks pretrained culinary language prior')}
   info={t('从零训练小解码器容易产生拼写失真与漏检，但第 1→2 组证明了连续回归头解耦是决定性第一步。','Small decoders trained from scratch struggle with food vocabulary, yet G1→G2 proves continuous head decoupling is critical.')}/>

  {/* Clean fork in gap x=348 */}
  <Line d="M324 106 H380" tone="blue"/>
  <Line d="M348 106 V282 H380" tone="blue"/>

  {/* Top Track: Group 1 */}
  <Box x={380} y={64} w={218} h={88} tone="orange" title={t('轻量 Transformer 解码器','Small Transformer')} sub={t('逐字符拼写名称与浮点数','Spells names & floats via CE')}/>
  <Line d="M598 108 H624" tone="gray"/>
  <Tokens x={624} y={90} w={224} h={36} n={4} labels={['"name"','"120"','"cal"','...']} tone="gray"/>
  <Line d="M848 108 H874" tone="red"/>
  <Box x={874} y={64} w={302} h={88} tone="red" title={t('第 1 组瓶颈：数值离散崩溃','Group 1: numeric blow-up')} sub={t('F1 0.0776 · 总重 MAE 150.1 g','F1 0.0776 · Mass MAE 150.1 g')}
   info={t('交叉熵无法感知数字大小，单字符偏差导致热量预测极端发散（热量 MAE 4435.9 kcal）。','Discrete cross-entropy has no Euclidean magnitude scale, causing severe calorie outliers (4435.9 kcal MAE).')}/>

  {/* Bottom Track: Group 2 */}
  <Box x={380} y={240} w={218} h={88} tone="orange" title={t('解耦解码器（只生成名称）','Decoupled LM (Names only)')} sub={t('隐状态分流至两个连续 MLP 头','Hidden states routed to MLP heads')}/>
  <Line d="M598 284 H624" tone="orange"/>
  <Box x={624} y={232} w={224} h={46} tone="orange" size={13.5} title={t('单品克数头：hᵢ → wᵢ (g)','Item head: hᵢ → wᵢ (g)')}/>
  <Box x={624} y={290} w={224} h={46} tone="orange" size={13.5} title={t('整盘总量头：h_prompt → ℝ⁵','Plate head: h_prompt → ℝ⁵')}/>
  <Line d="M848 255 H861 V284 H874" tone="orange"/>
  <Line d="M848 313 H861 V284" tone="orange" arrow={false}/>
  <Box x={874} y={240} w={302} h={88} tone="navy" title={t('第 2 组跃升：解耦架构成立','Group 2: decoupling works')} sub={t('F1 0.3216 · 总重 MAE 39.8 g','F1 0.3216 · Mass MAE 39.8 g')}/>

  <Box x={6} y={376} w={1188} h={42} tone="gray" size={13.5} title={t('第 1–2 组结论：双回归头彻底根治离散拼数字崩溃 (150.1 → 39.8 g)，但小解码器识别上限 (F1 0.32) 促使升级 Qwen2.5-VL-3B','Groups 1–2 takeaway: dual regression heads eliminate numeric blow-up (150.1 → 39.8 g), motivating pretrained Qwen2.5-VL-3B')}/>
 </>
}

function QwenEarly({en,photo}){
 const t=(a,b)=>en?b:a
 const cards=[
  ['3','red',t('第 3 组 · Qwen-3B 零样本','G3 · Qwen-3B Zero-Shot'),t('不微调直接 Prompt 输出 JSON','Zero-shot JSON prompting'),'F1 0.1749 · 总重 MAE 100.5 g',t('具备基础食物词汇（100% 合法 JSON），但未校准 Nutrition5k 菜品命名与克重标尺。','Valid JSON out of the box, yet uncalibrated for Nutrition5k naming and portion scales (dish MAE 100.5 g).')],
  ['4','orange',t('第 4 组 · QLoRA 纯 JSON','G4 · QLoRA Pure JSON'),t('4-bit QLoRA 微调 · 无回归头','4-bit QLoRA · Digit tokens'),'F1 0.4806 · 总重 MAE 57.5 g',t('语言微调将食材 F1 拉升至 0.4806，但仍靠字符拼浮点数，整盘 MAE 仍高达 57.54 g。','QLoRA lifts ingredient F1 to 0.4806, yet spelling floats via token CE leaves dish MAE high at 57.54 g.')],
  ['5','blue',t('第 5 组 · 冻结主干 + 双头','G5 · Frozen LLM + Dual Heads'),t('冻结 Qwen · 仅训双回归头','Freeze Qwen · Heads only'),'F1 0.2108 · 总重 MAE 61.5 g',t('仅挂外部回归头而不微调语言主干远远不够：上游名称漏检导致单品对齐失效（F1 0.2108）。','Proves regression heads alone cannot compensate for a frozen unadapted backbone (F1 0.2108).')],
  ['6','navy',t('第 6 组 · QLoRA + 双回归头','G6 · QLoRA + Dual Heads'),t('语言微调与连续回归联合训练','Joint QLoRA + dual heads'),'F1 0.5166 · 单品 MAE 16.47 g',t('融合 QLoRA 识别力与双回归头连续估重：F1 突破 0.5166，整盘总重 MAE 压低至 34.13 g、单品 MAE 16.47 g。','Combines QLoRA recognition with continuous dual heads: F1 jumps to 0.5166, dish MAE drops to 34.13 g, item MAE 16.47 g.')]
 ]
 return <>
  <Panel x={6} y={6} w={1188} h={362} title={t('任务二期中演进 · 第 3–6 组 Qwen2.5-VL-3B 架构消融（纯 RGB，未加深度）','Task 2 midterm ablation · Groups 3–6 Qwen2.5-VL-3B (pure RGB)')} badge="2×2 Controlled Matrix"/>
  <Photo x={24} y={50} w={100} h={78} src={photo}/>
  <Box x={142} y={50} w={1034} h={78} tone="blue" title="Qwen2.5-VL-3B-Instruct 共享多模态基座（32 层 ViT 冻结 + 36 层语言解码器）" sub={t('严格按「是否 QLoRA 微调」×「纯 JSON 生成 vs 双回归头解耦」构建第 3–6 组 2×2 对照矩阵','Strict 2×2 ablation: (Zero-shot/Frozen vs. 4-bit QLoRA) × (Pure JSON digits vs. Dual regression heads)')}/>
  {cards.map(([id,tone,title,sub,score,info],i)=>{
   const x=24+i*292
   return <React.Fragment key={id}>
    <Line d={`M${x+138} 128 V174`} tone={tone==='navy'?'orange':tone}/>
    <Box x={x} y={174} w={276} h={176} tone={tone} title="" info={info}>
     <Txt x={x+138} y={202} bold size={14.5} tone={tone}>{title}</Txt>
     <Txt x={x+138} y={230} size={12.5} tone={tone}>{sub}</Txt>
     <rect x={x+18} y={256} width={240} height={74} rx={7} fill="var(--paper)" stroke={'var(--fig-'+(tone==='navy'?'blue':tone)+'-line)'}/>
     <Txt x={x+138} y={282} bold size={13} tone={tone==='navy'?'blue':tone}>{score}</Txt>
     <Txt x={x+138} y={310} size={12} tone="gray">{i===3?t('纯 RGB 最优 · 下步加入深度','Best pure RGB → add depth in G7'):t('点选查看消融分析','Click for ablation note')}</Txt>
    </Box>
   </React.Fragment>
  })}
  <Box x={6} y={380} w={1188} h={42} tone="gray" size={13.5} title={t('2×2 消融结论：QLoRA 解决“认得准” (F1 0.17→0.52)，双回归头解决“估得稳” (总重 MAE 57.5→34.1 g)，第 7/8 组进一步引入单目深度','2×2 ablation takeaway: QLoRA drives recognition (F1 0.17→0.52) and dual heads stabilize mass (57.5→34.1 g); G7/G8 next add depth')}/>
 </>
}

function DualHead({en,photo,bf16}){
 const t=(a,b)=>en?b:a
 return <>
  <Panel x={6} y={6} w={374} h={434} title={t('①  视觉·深度编码与序列拼接','①  Vision, depth & sequence concat')} badge="M-RoPE"/>
  <Panel x={394} y={6} w={410} h={434} title={bf16?t('②  解码器与 BF16 LoRA (第 8 组)','②  Decoder & BF16 LoRA (Group 8)'):t('②  解码器与 4-bit QLoRA (第 7 组)','②  Decoder & 4-bit QLoRA (Group 7)')} badge="×36 Layers"/>
  <Panel x={818} y={6} w={376} h={434} title={t('③  名称生成与双回归头解耦','③  Constrained names & dual heads')} badge="100% Schema"/>

  {/* Panel 1: Top row Photo -> ViT -> Visual Merger, cleanly dropping down LEFT empty column x=76 to Concat(Visual V) */}
  <Photo x={22} y={46} w={88} h={68} src={photo}/>
  <Line d="M110 80 H130" tone="blue"/>
  <Box x={130} y={46} w={116} h={68} tone="blue" size={14} title={t('ViT 视觉编码','ViT encoder')} sub={t('32 层 · 冻结','32L · Frozen')}
   info={t('Qwen2.5-VL 视觉主干（32 层，hidden=1280，patch=14），在任务二第 7、8 组中全程冻结以严格控制语言量化变量。','32-layer Qwen2.5-VL vision backbone (hidden 1280, patch 14), kept frozen in Groups 7 & 8 for a strict quantization control.')}/>
  <Line d="M246 80 H266" tone="blue"/>
  <Box x={266} y={46} w={100} h={68} tone="blue" size={13.5} title="Visual Merger" sub={t('2×2→2048·冻结','2×2→2048')}
   info={t('将相邻 2×2 视觉 Patch 合并映射至语言隐藏维度 2048，固定输入像素预算 384×28×28。','Merges 2×2 spatial patches into 2048-D visual tokens at fixed 384×28×28 pixel budget.')}/>

  {/* Clean non-crossing channels: Visual Merger drops via y=130 -> x=76 -> y=232; Text & Depth sit right of x=122 */}
  <Line d="M316 114 V130 H76 V232" tone="blue"/>
  <Box x={122} y={146} w={112} h={60} tone="gray" size={13} title={t('文本 Embedding','Text Embed')} sub={t('词表冻结','Frozen vocab')}
   info={t('词嵌入层映射系统指令与食材名称 token，权重冻结。','Frozen token embedding lookup for system prompt and generated ingredient names.')}/>
  <Box x={246} y={146} w={122} h={60} tone="orange" size={12.5} title="DepthAdapter" sub={t('相对深度→2048','Rel depth→2048')}
   info={t('冻结 Depth Anything V2 Small 提取逐图 [p2,p98] 相对深度图，经两层可训练卷积与自适应池化投影为 2048 维条件向量，注入提示词末位。','Frozen Depth Anything V2 Small [p2,p98] depth map projected by a trainable 2-conv DepthAdapter into the final prompt token.')}/>
  <Line d="M178 206 V232" tone="gray"/>
  <Line d="M307 206 V232" tone="orange"/>

  <Panel x={20} y={232} w={348} h={194} title={t('序列维拼接 Concat','Sequence Concat')}/>
  <Tokens x={32} y={272} w={132} h={30} n={4} labels={['v₁','v₂','…','vₘ']} tone="blue"/>
  <Txt x={173} y={287} bold size={15} tone="gray">||</Txt>
  <Tokens x={184} y={272} w={106} h={30} n={3} labels={['p₁','…','pₖ+d']} tone="gray"/>
  <Tokens x={296} y={272} w={58} h={30} n={1} labels={['t₁..tₙ']} tone="orange"/>
  <Txt x={98} y={316} size={12} tone="blue">{t('视觉 Token','Visual V')}</Txt>
  <Txt x={268} y={316} size={12} tone="gray">{t('提示词 + 深度 + 名称','Prompt + Depth + Names')}</Txt>
  <Box x={32} y={334} w={322} h={40} tone="gray" size={13} title="X = Concat(V, T)   ·   3D M-RoPE → Q / K"
   info={t('多模态旋转位置编码（M-RoPE）保留原图二维空间坐标与文本一维序列索引；自定义 inputs_embeds 推理时显式对齐 rope_deltas。','3D Multimodal RoPE preserves 2D spatial grid coordinates for visual tokens and 1D positions for text tokens.')}/>
  <Txt x={193} y={398} size={12.5} tone="gray">{t('提示词约束按估计重量降序输出唯一英文食材名','Prompt enforces unique lowercase names in descending mass')}</Txt>

  {/* Panel 2: LoRA / QLoRA Callout + 36-layer stack */}
  <Panel x={408} y={46} w={382} h={144} dashed title={bf16?t('BF16 LoRA 线性层（无量化损精度）','BF16 LoRA linear layer (full precision)'):t('4-bit QLoRA 线性层（双重量化省显存）','4-bit QLoRA linear layer (NF4 quantized)')}/>
  <Box x={420} y={100} w={42} h={38} tone="gray" size={14} title="x"/>
  <Line d="M462 112 L494 86" tone="blue"/>
  <Line d="M462 126 L494 152" tone="orange"/>
  <Box x={494} y={66} w={184} h={40} tone={bf16?'teal':'blue'} size={13.5}
   title={bf16?t('W₀ (BF16 原生16位·冻结)','W₀ (BF16 native · Frozen)'):t('W₀ (NF4 4-bit·冻结)','W₀ (NF4 4-bit · Frozen)')}
   info={bf16?t('第 8 组关键差异：基座权重保持原生 BF16 精度（不做 NF4 4-bit 分块量化），消除了主干激活的量化舍入噪声，单品重量 MAE 从 17.58 g 降至 16.48 g。','Group 8 delta: keeps frozen base weights in native BF16 without 4-bit NF4 quantization noise, reducing item mass MAE from 17.58 g to 16.48 g.'):t('第 7 组采用 4-bit NormalFloat (NF4) + 双重量化冻结 W₀，前向时动态反量化至 BF16 计算，显存占用大幅降低且整盘 PMAE 达 24.05%。','Group 7 stores W₀ in 4-bit NF4 with double quantization, dequantizing on-the-fly to BF16 during compute (24.05% mean PMAE).')}/>
  <Box x={494} y={134} w={76} h={38} tone="orange" size={14} title="A" sub="d → 16"
   info={t('低秩降维矩阵 A（rank r=16, dropout=0.05），可训练。','Trainable low-rank down-projection A (r=16, dropout=0.05).')}/>
  <Line d="M570 153 H596" tone="orange"/>
  <Box x={596} y={134} w={82} h={38} tone="orange" size={14} title="B" sub="16 → d'"
   info={t('低秩升维矩阵 B（零初始化，缩放系数 α/r = 32/16 = 2.0），与冻结主干并行相加。','Zero-initialized low-rank up-projection B scaled by α/r = 32/16 = 2.0.')}/>
  <Line d="M678 86 L706 110" tone="blue"/>
  <Line d="M678 153 L706 128" tone="orange"/>
  <Txt x={690} y={168} size={12} bold tone="orange">× α/r</Txt>
  <OpNode x={716} y={119} r={12} symbol="+" tone="orange"/>
  <Line d="M728 119 H742" tone="gray"/>
  <Box x={742} y={100} w={38} h={38} tone="gray" size={14} title="h'"/>

  <Panel x={408} y={202} w={382} h={224} title={t('解码器单层结构 (×36 层)','Decoder layer stack (×36 layers)')}/>
  <Line d="M368 354 H387 V250 H422" tone="gray"/>
  <Box x={422} y={236} w={236} h={28} tone="gray" size={12.5} title="RMSNorm"/>
  <Line d="M540 264 V276" tone="gray" arrow={false}/>
  <Box x={422} y={276} w={236} h={42} tone="blue" size={14} title={t('因果自注意力 (GQA 16Q / 2KV)','Causal Self-Attention (GQA)')}
   info={t('分组查询注意力（16 个 Query 头共享 2 个 KV 头），配合因果掩码建模图像 Patch 与食材序列依赖。','Grouped-Query Attention (16 Q / 2 KV heads) attends across visual tokens and prefix text.')}/>
  <Box x={674} y={274} w={104} h={46} tone="orange" size={13} title={bf16?'LoRA':'QLoRA'} sub="q / k / v / o"
   info={t('自注意力四组投影矩阵 q_proj, k_proj, v_proj, o_proj 全部挂载 r=16 低秩适配器。','r=16 adapters attached to q_proj, k_proj, v_proj, and o_proj.')}/>
  <Line d="M674 297 H658" tone="orange"/>
  <Box x={422} y={326} w={236} h={24} tone="gray" size={12} title={t('残差 (+)  →  RMSNorm','Residual (+)  →  RMSNorm')}/>
  <Box x={422} y={356} w={236} h={36} tone="blue" size={14} title="SwiGLU MLP (11008)"
   info={t('前馈门控网络（intermediate_size=11008），同样在 gate/up/down 三个投影层挂载适配器。','SwiGLU feed-forward network (dim 11008) adapted via gate/up/down LoRA modules.')}/>
  <Box x={674} y={352} w={104} h={44} tone="orange" size={13} title={bf16?'LoRA':'QLoRA'} sub="gate/up/down"/>
  <Line d="M674 374 H658" tone="orange"/>
  <Box x={422} y={396} w={356} h={24} tone="navy" size={12.5} title={t('输出隐状态  H ∈ ℝ^{(M+L)×2048}','Last hidden states  H ∈ ℝ^{(M+L)×2048}')}/>

  {/* Clean centered gap rail x=811 between Panel 2 (804) and Panel 3 (818) */}
  <Line d="M778 408 H811 V79 H834" tone="gray"/>
  <Line d="M811 200 H834" tone="gray"/>
  <Line d="M811 331 H834" tone="gray"/>

  <Box x={834} y={50} w={154} h={58} tone="blue" size={13.5} title={t('h_prompt 提示词末位','h_prompt (prefix end)')} sub={t('生成名称前读取','Read before names')}
   info={t('取生成任何食材名称之前的最后一个提示词位置隐状态（已融合视觉与 DepthAdapter 特征），避免名称错误直接污染整盘预测。','Extracts hidden state at the final prompt position prior to name generation.')}/>
  <Line d="M988 79 H1014" tone="orange"/>
  <Box x={1014} y={50} w={166} h={58} tone="orange" size={13.5} title={t('整盘回归头 MLP','Global PositiveHead')} sub={t('Softplus 输出 5 项总量','Outputs 5 plate totals')}
   info={t('两层 MLP + Softplus 非负激活（按训练集均值与标准差初始化偏置），直接输出连续的整盘总重、热量与三大营养素。','2-layer MLP with Softplus activation scaled by training statistics, directly regressing the 5 plate totals.')}/>
  <Line d="M1097 108 V126" tone="orange"/>
  <Box x={974} y={126} w={206} h={42} tone="gray" size={12.5} title={t('总重量 · 热量 · 蛋白质 · 脂肪 · 碳水','Mass · kcal · Protein · Fat · Carbs')}/>

  <Box x={834} y={174} w={162} h={52} tone="teal" size={13.5} title={t('LM Head 语法解码','LM Head (Schema)')} sub="Beam-5 + JSON Schema"
   info={t('使用 lm-format-enforcer 前缀状态机严格约束生成合法的 {"items":["name1","name2"]} JSON，不让语言头直接猜数字，Schema 通过率 100%。','Constrained by lm-format-enforcer to emit valid {"items":[...]} JSON names only (100% schema validity).')}/>
  <Txt x={1088} y={200} size={12.5} bold tone="teal">{t('语法前缀强制 100% 合法','Prefix-enforced JSON')}</Txt>
  <Line d="M915 226 V246" tone="teal"/>
  <Box x={834} y={246} w={346} h={42} tone="gray" size={13} title='{"items": ["eggs", "broccoli", "bacon"]}'/>
  <Line d="M915 288 V304" tone="gray"/>

  <Box x={834} y={304} w={164} h={54} tone="blue" size={13} title={t('名称末尾引号隐状态','End-quote hidden hᵢ')} sub="h₁, h₂, … ∈ ℝ²⁰⁴⁸"
   info={t('利用 Fast Tokenizer offset_mapping 精确定位每个生成食材名称结束引号处的隐状态 hᵢ，对齐该食材的上下文语义与视觉注意力。','Uses fast-tokenizer character offsets to locate the exact closing-quote hidden state hᵢ for each predicted ingredient.')}/>
  <Line d="M998 331 H1018" tone="orange"/>
  <Box x={1018} y={304} w={162} h={54} tone="orange" size={13} title={t('共享单品重量回归头','Shared Item Head')} sub="MLP → w₁, w₂… (g)"
   info={t('所有食材共享同一个 PositiveHead MLP，对每个 hᵢ 独立回归对应克数 wᵢ (g)，相比字符生成大幅降低单品估重误差。','Shared PositiveHead MLP regresses each ingredient mass wᵢ (g) continuously from its hidden state hᵢ.')}/>

  <Line d="M1099 358 V384" tone="orange"/>
  <Line d="M1180 147 H1188 V406 H1180" tone="gray"/>
  <Box x={834} y={384} w={346} h={44} tone="navy" size={13.5} title={t('组装完整结构化 JSON：食材名称 + 逐项克数 + 五项总量','Assemble complete JSON: items[{name, weight_g}] + 5 plate totals')}/>

  <Box x={6} y={452} w={1188} h={42} tone="gray" size={13.5}
   title={bf16
    ?t('联合损失：L_CE(名称) + MSE_norm(单品克数) + MSE_norm(五项总量)  ·  第 8 组 (BF16 LoRA)：单品 MAE 16.48 g（优于 4-bit 的 17.58 g），整盘 PMAE 24.15%','Joint loss: L_CE + normalized item MSE + global MSE · Group 8 (BF16 LoRA): lower item MAE 16.48 g vs 17.58 g, mean PMAE 24.15%')
    :t('联合损失：L_CE(名称) + MSE_norm(单品克数) + MSE_norm(五项总量)  ·  第 7 组 (4-bit QLoRA)：食材 F1 0.5227，单品 MAE 17.58 g，整盘 PMAE 24.05%','Joint loss: L_CE + normalized item MSE + global MSE · Group 7 (4-bit QLoRA): item F1 0.5227, item MAE 17.58 g, mean PMAE 24.05%')}/>
 </>
}

export default function RecipeFigure({en,initialMode=2}){
 const [mode,setMode]=useState(initialMode)
 const t=(a,b)=>en?b:a
 const photo=window.DEMO_DATA.dishes[0].image
 const titles=[
  [t('任务二 · 第 1–2 组：ViT + Transformer 基线与首次回归解耦','Task 2 · Groups 1–2: ViT + Transformer & Initial Decoupling'),t('对照第 1 组纯 JSON 拼数字与第 2 组双回归头解耦，验证连续数值头必要性','Contrasts Group 1 autoregressive JSON digits vs. Group 2 continuous dual heads')],
  [t('任务二 · 第 3–6 组：Qwen2.5-VL-3B 期中四组架构消融','Task 2 · Groups 3–6: Qwen2.5-VL-3B 2×2 Architecture Ablation'),t('纯 RGB 条件下交叉验证“QLoRA 微调”与“双回归头解耦”各自的净贡献','Pure-RGB 2×2 matrix isolating QLoRA recognition gains vs. dual-head regression')],
  [t('任务二 · 第 7 组：Qwen2.5-VL-3B + 相对深度 + 4-bit QLoRA 双回归头','Task 2 · Group 7: Qwen2.5-VL-3B + Depth + 4-bit QLoRA Dual Heads'),t('在第 6 组基础上加入相对深度 DepthAdapter，取得最高食材 F1 (0.5227) 与最低整盘 PMAE (24.05%)','Adds relative DepthAdapter on top of Group 6, achieving best F1 (0.5227) and lowest PMAE (24.05%)')],
  [t('任务二 · 第 8 组：BF16 LoRA 全精度基座量化对照','Task 2 · Group 8: Native BF16 LoRA Quantization Control'),t('保持双回归头与相对深度不变，基座保留原生 BF16 精度以消除 4-bit 量化舍入误差','Identical dual-head & depth architecture with native BF16 frozen base weights')]
 ]
 const deltas=[
  t('第 1→2 组跃升：双回归头将食材 F1 从 0.0776 拉至 0.3216，整盘总重 MAE 从 150.1 g 骤降至 39.8 g，根治了离散字符拼数字的灾难性误差。','G1→G2 jump: dual regression heads lift F1 from 0.0776 to 0.3216 and cut dish weight MAE from 150.1 g to 39.8 g.'),
  t('第 3–6 组 2×2 消融：零样本 (0.17) 和冻结回归 (0.21) 均不足；QLoRA 纯 JSON 提至 0.48 但总重 MAE 仍达 57.5 g；第 6 组 QLoRA+双头双双突破（F1 0.5166，总重 34.1 g）。','G3–G6 2×2 ablation: QLoRA+Dual Heads (G6) combines 0.5166 F1 with 34.1 g dish MAE & 16.47 g item MAE.'),
  t('相比第 6 组纯 RGB：加入 Depth Anything V2 相对深度后，F1 升至 0.5227，整盘总重 MAE 降至 33.29 g，五项平均 PMAE 达 24.0532%。','vs. Pure-RGB G6: adding DepthAdapter lifts F1 to 0.5227, reduces dish MAE to 33.29 g, and achieves 24.0532% mean PMAE.'),
  t('相比第 7 组唯一变化：W₀ 保留原生 BF16 精度（不做 NF4 4-bit 量化），单品重量 MAE 降低 1.09 g（17.58 → 16.48 g），整盘 PMAE 24.15% 基本持平。','Only change vs. G7: native BF16 W₀ cuts item weight MAE by 1.09 g (17.58 → 16.48 g) while dish PMAE stays within 0.09 pp.')
 ]
 return <Figure {...{en,mode}} onMode={setMode}
  modes={[t('第 1–2 组 · ViT 基线','G1–2 · ViT'),t('第 3–6 组 · Qwen 演进','G3–6 · Qwen 2×2'),t('第 7 组 · 4-bit QLoRA','G7 · QLoRA+Depth'),t('第 8 组 · BF16 LoRA','G8 · BF16+Depth')]}
  title={titles[mode][0]} subtitle={titles[mode][1]} delta={deltas[mode]}
  height={mode===0?426:mode===1?430:504}
  legend={[['blue',t('冻结主干权重','Frozen weights')],['orange',t('可训练参数 (LoRA/回归头)','Trainable (LoRA/Heads)')],['teal',t('语法约束 / BF16 精度','Schema / BF16')],['gray',t('序列与数据流','Data & tokens')],['red',t('纯 JSON 数值瓶颈','Pure JSON failure')]]}
  intro={t('切换上方四个阶段可完整回看任务二第 1–8 组从 ViT 到 Qwen2.5-VL-3B 双回归头的全部演进；点击右上角“并排对比”可同屏比较第 7 组与第 8 组。','Switch across the 4 tabs to trace all 8 Task 2 groups (G1–G8); toggle Compare for side-by-side Group 7 vs. Group 8.')}>
  {mode===0?<VitStage en={en} photo={photo}/>:mode===1?<QwenEarly en={en} photo={photo}/>:<DualHead en={en} photo={photo} bf16={mode===3}/>}
 </Figure>
}
