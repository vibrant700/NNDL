import React,{useState} from 'react'
import {Figure,Panel,Box,OpNode,Pill,Line,Txt,Photo,Tokens} from './FigureKit.jsx'

function DualHead({en,photo,bf16}){
 const t=(a,b)=>en?b:a
 return <>
  {/* Three numbered academic panels modeled directly after Reference Image 2 */}
  <Panel x={6} y={6} w={374} h={434} tone="blue" title={t('①  视觉·深度编码与序列拼接','①  Vision, depth & sequence concat')} badge="M-RoPE"/>
  <Panel x={394} y={6} w={410} h={434} tone={bf16?'teal':'orange'} title={bf16?t('②  解码器与 BF16 LoRA (第 8 组)','②  Decoder & BF16 LoRA (Group 8)'):t('②  解码器与 4-bit QLoRA (第 7 组)','②  Decoder & 4-bit QLoRA (Group 7)')} badge="×36 Layers"/>
  <Panel x={818} y={6} w={376} h={434} tone="blue" title={t('③  名称生成与双回归头解耦','③  Constrained names & dual heads')} badge="100% Schema"/>

  {/* Panel 1: Vision + Depth + Concat */}
  <Photo x={22} y={48} w={92} h={74} src={photo}/>
  <Txt x={68} y={136} size={12.5} bold tone="gray">{t('食物图像','Food RGB')}</Txt>
  <Line d="M114 85 H136" tone="blue"/>
  <Box x={136} y={48} w={118} h={74} tone="blue" size={14.5} title={t('ViT 视觉编码器','ViT encoder')} sub={t('32 层 · 冻结','32L · Frozen')}
   info={t('Qwen2.5-VL 视觉主干（32 层，hidden=1280，patch=14），在任务二第 7、8 组中全程冻结以严格控制语言量化变量。','32-layer Qwen2.5-VL vision backbone (hidden 1280, patch 14), kept frozen in Groups 7 & 8 for a strict quantization control.')}/>
  <Line d="M254 85 H274" tone="blue"/>
  <Box x={274} y={48} w={92} h={74} tone="blue" size={13.5} title="Visual Merger" sub={t('2×2→2048·冻结','2×2→2048')}
   info={t('将相邻 2×2 视觉 Patch 合并映射至语言隐藏维度 2048，固定输入像素预算 384×28×28。','Merges 2×2 spatial patches into 2048-D visual tokens at fixed 384×28×28 pixel budget.')}/>

  <Box x={22} y={156} w={132} h={58} tone="purple" size={13.5} title={t('文本 Embedding','Text Embedding')} sub={t('词表冻结 (151,936)','Frozen vocab')}
   info={t('词嵌入层映射系统指令与食材名称 token，权重冻结。','Frozen token embedding lookup for system prompt and generated ingredient names.')}/>
  <Box x={170} y={156} w={196} h={58} tone="orange" size={13.5} title="DepthAdapter (Conv×2)" sub={t('V2 相对深度 64² → 2048','Relative depth → 2048')}
   info={t('冻结 Depth Anything V2 Small 提取逐图 [p2,p98] 相对深度图，经两层可训练卷积与自适应池化投影为 2048 维条件向量，注入提示词末位。','Frozen Depth Anything V2 Small [p2,p98] depth map projected by a trainable 2-conv DepthAdapter into the final prompt token.')}/>
  <Line d="M320 122 V146 H100 V232" tone="blue"/>
  <Line d="M88 214 V232" tone="purple"/>
  <Line d="M268 214 V232" tone="orange"/>

  <Panel x={20} y={232} w={346} h={194} tone="blue" title={t('序列维拼接 Concat','Sequence Concat')}/>
  <Tokens x={32} y={272} w={134} h={30} n={4} labels={['v₁','v₂','…','vₘ']} tone="blue"/>
  <Txt x={175} y={287} bold size={15} tone="gray">||</Txt>
  <Tokens x={186} y={272} w={104} h={30} n={3} labels={['p₁','…','pₖ+d']} tone="purple"/>
  <Tokens x={296} y={272} w={58} h={30} n={1} labels={['t₁..tₙ']} tone="orange"/>
  <Txt x={99} y={316} size={12} tone="blue">{t('视觉 Token','Visual V')}</Txt>
  <Txt x={268} y={316} size={12} tone="purple">{t('提示词 + 深度 + 名称','Prompt + Depth + Names')}</Txt>
  <Box x={32} y={334} w={322} h={40} tone="gray" size={13} title="X = Concat(V, T)   ·   3D M-RoPE → Q / K"
   info={t('多模态旋转位置编码（M-RoPE）保留原图二维空间坐标与文本一维序列索引；自定义 inputs_embeds 推理时显式对齐 rope_deltas。','3D Multimodal RoPE preserves 2D spatial grid coordinates for visual tokens and 1D positions for text tokens.')}/>
  <Txt x={193} y={398} size={12.5} tone="gray">{t('提示词固定要求按估计重量降序输出唯一英文食材名','Prompt enforces unique lowercase names in descending mass')}</Txt>

  {/* Panel 2: LoRA / QLoRA Linear Callout + 36-Layer Decoder Stack */}
  <Panel x={408} y={46} w={382} h={144} tone="orange" dashed title={bf16?t('BF16 LoRA 线性层（无量化损精度）','BF16 LoRA linear layer (full precision)'):t('4-bit QLoRA 线性层（双重量化省显存）','4-bit QLoRA linear layer (NF4 quantized)')}/>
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

  <Panel x={408} y={202} w={382} h={224} tone="gray" title={t('解码器单层结构 (×36 层)','Decoder layer stack (×36 layers)')}/>
  <Line d="M366 354 H398 V250 H422" tone="gray"/>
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

  {/* Panel 3: Dual Regression Heads + Constrained Name Decoding */}
  <Line d="M778 408 H804 V80 H834" tone="gray"/>
  <Line d="M804 196 H834" tone="gray"/>
  <Line d="M804 320 H834" tone="gray"/>

  <Box x={834} y={50} w={154} h={58} tone="blue" size={13.5} title={t('h_prompt 提示词末位','h_prompt (prefix end)')} sub={t('生成名称前读取','Read before names')}
   info={t('取生成任何食材名称之前的最后一个提示词位置隐状态（已融合视觉与 DepthAdapter 特征），避免名称错误直接污染整盘预测。','Extracts hidden state at the final prompt position prior to name generation.')}/>
  <Line d="M988 79 H1014" tone="orange"/>
  <Box x={1014} y={50} w={166} h={58} tone="orange" size={13.5} title={t('整盘回归头 MLP','Global PositiveHead')} sub={t('Softplus 输出 5 项总量','Outputs 5 plate totals')}
   info={t('两层 MLP + Softplus 非负激活（按训练集均值与标准差初始化偏置），直接输出连续的整盘总重、热量与三大营养素。','2-layer MLP with Softplus activation scaled by training statistics, directly regressing the 5 plate totals.')}/>
  <Line d="M1097 108 V126" tone="orange"/>
  <Box x={974} y={126} w={206} h={42} tone="teal" size={12.5} title={t('总重量 · 热量 · 蛋白质 · 脂肪 · 碳水','Mass · kcal · Protein · Fat · Carbs')}/>

  <Box x={834} y={174} w={162} h={52} tone="blue" size={13.5} title={t('LM Head 词表解码','LM Head (Frozen)')} sub="Beam-5 + JSON Schema"
   info={t('使用 lm-format-enforcer 前缀状态机严格约束生成合法的 {"items":["name1","name2"]} JSON，不让语言头直接猜数字，Schema 通过率 100%。','Constrained by lm-format-enforcer to emit valid {"items":[...]} JSON names only (100% schema validity).')}/>
  <Txt x={1092} y={200} size={12.5} bold tone="teal">{t('语法前缀强制 100% 合法','Prefix-enforced JSON')}</Txt>
  <Line d="M915 226 V246" tone="blue"/>
  <Box x={834} y={246} w={346} h={42} tone="gray" size={13} title='{"items": ["eggs", "broccoli", "bacon"]}'/>
  <Line d="M912 288 V304" tone="blue"/>

  <Box x={834} y={304} w={164} h={54} tone="blue" size={13} title={t('名称末尾引号隐状态','End-quote hidden hᵢ')} sub="h₁, h₂, … ∈ ℝ²⁰⁴⁸"
   info={t('利用 Fast Tokenizer offset_mapping 精确定位每个生成食材名称结束引号处的隐状态 hᵢ，对齐该食材的上下文语义与视觉注意力。','Uses fast-tokenizer character offsets to locate the exact closing-quote hidden state hᵢ for each predicted ingredient.')}/>
  <Line d="M998 331 H1018" tone="orange"/>
  <Box x={1018} y={304} w={162} h={54} tone="orange" size={13} title={t('共享单品重量回归头','Shared Item Head')} sub="MLP → w₁, w₂… (g)"
   info={t('所有食材共享同一个 PositiveHead MLP，对每个 hᵢ 独立回归对应克数 wᵢ (g)，相比字符生成大幅降低单品估重误差。','Shared PositiveHead MLP regresses each ingredient mass wᵢ (g) continuously from its hidden state hᵢ.')}/>

  <Line d="M1099 358 V384" tone="orange"/>
  <Line d="M1180 147 H1188 V404 H1180" tone="teal"/>
  <Box x={834} y={384} w={346} h={44} tone="navy" size={13.5} title={t('组装完整结构化 JSON：食材名称 + 逐项克数 + 五项总量','Assemble complete JSON: items[{name, weight_g}] + 5 plate totals')}/>

  {/* Bottom Loss & Comparison Strip */}
  <Box x={6} y={452} w={1188} h={42} tone="gray" size={13.5}
   title={bf16
    ?t('联合损失：L_CE(名称) + MSE_norm(单品克数) + MSE_norm(五项总量)  ·  第 8 组 (BF16 LoRA)：单品 MAE 16.48 g（优于 4-bit 的 17.58 g），整盘 PMAE 24.15%','Joint loss: L_CE + normalized item MSE + global MSE · Group 8 (BF16 LoRA): lower item MAE 16.48 g vs 17.58 g, mean PMAE 24.15%')
    :t('联合损失：L_CE(名称) + MSE_norm(单品克数) + MSE_norm(五项总量)  ·  第 7 组 (4-bit QLoRA)：食材 F1 0.5227，单品 MAE 17.58 g，整盘 PMAE 24.05%','Joint loss: L_CE + normalized item MSE + global MSE · Group 7 (4-bit QLoRA): item F1 0.5227, item MAE 17.58 g, mean PMAE 24.05%')}/>
 </>
}

function TokenJsonBaseline({en,photo}){
 const t=(a,b)=>en?b:a
 return <>
  <Panel x={6} y={6} w={350} h={340} tone="blue" title={t('①  纯 RGB 视觉与提示输入','①  Pure RGB & JSON prompt')} badge="Frozen ViT"/>
  <Panel x={372} y={6} w={370} h={340} tone="orange" title={t('②  4-bit QLoRA 语言解码器','②  4-bit QLoRA LLM decoder')} badge="×36 Layers"/>
  <Panel x={758} y={6} w={436} h={340} tone="red" title={t('③  纯字符 Token 生成数字（无回归头解耦）','③  Autoregressive digit tokens (no regression head)')} badge={t('数值梯度断裂','Discrete digits')}/>

  <Photo x={24} y={66} w={110} h={84} src={photo} label="RGB"/>
  <Line d="M134 108 H162" tone="blue"/>
  <Box x={162} y={64} w={174} h={88} tone="blue" title="ViT + Visual Merger" sub={t('32 层冻结 → 视觉 Token','Frozen vision tokens')}
   info={t('与双回归头路线使用完全相同的冻结视觉塔与像素预算，唯一区别在于下游如何输出克数与营养值。','Identical frozen vision tower and pixel budget; differs purely in how numeric weights and nutrients are produced.')}/>
  <Box x={24} y={208} w={312} h={86} tone="purple" title={t('完整 JSON 指令提示词','Full JSON schema prompt')} sub={t('要求同时逐字生成名称与全部浮点数','Asks LLM to spell out both names and floats')}/>
  <Line d="M249 152 V208" tone="blue"/>

  <Line d="M336 251 H396 V152" tone="gray"/>
  <Box x={396} y={76} w={322} h={152} tone="orange" title="Qwen2.5-VL-3B (4-bit QLoRA)" sub={t('语言层 r=16 适配器 · 仅受交叉熵监督','Language QLoRA · Cross-entropy only')}
   info={t('所有参数只通过词表交叉熵训练：把 "120.5" 预测成 "920.5" 与预测成 "121.5" 在首个数字 token 上的交叉熵惩罚几乎无尺度区分。','Trained solely with token cross-entropy: predicting "920.5" instead of "120.5" carries no continuous Euclidean magnitude penalty.')}/>

  <Line d="M718 152 H782" tone="red"/>
  <Box x={782} y={64} w={388} h={74} tone="blue" title="LM Head → 逐字符拼接数字与文本" sub={t('"...weight_g": "1", "8", "0", ".", "0"...','Digit-by-digit token emission')}/>
  <Line d="M976 138 V174" tone="red"/>
  <Tokens x={782} y={174} w={388} h={34} n={7} labels={['"eggs"','"weight_g"',':','"1"','"8"','"0"','...']} tone="red"/>
  <Line d="M976 208 V242" tone="red"/>
  <Box x={782} y={242} w={388} h={78} tone="red" title={t('瓶颈：离散交叉熵不感知数值大小，整盘 MAE 高达 57.54 g','Bottleneck: discrete CE ignores numeric scale (dish MAE 57.54 g)')} sub={t('双回归头解耦后：整盘 MAE 降至 33.29 g，单品 MAE 降至 16.48 g','Dual regression heads cut dish MAE to 33.29 g & item MAE to 16.48 g')}/>

  <Box x={6} y={360} w={1188} h={42} tone="gray" size={13.5} title={t('架构解耦动机：语言头专职离散符号（食材名 F1 从 0.4806 升至 0.5227），连续物理量交由专用回归头用标准化 MSE 优化','Decoupling rationale: LM head specializes in discrete names (F1 0.4806 → 0.5227) while continuous heads optimize metric MSE')}/>
 </>
}

export default function RecipeFigure({en,initialMode=0}){
 const [mode,setMode]=useState(initialMode)
 const t=(a,b)=>en?b:a
 const photo=window.DEMO_DATA.dishes[0].image
 const titles=[
  [t('任务二 · 第 7 组：Qwen2.5-VL-3B + 相对深度 + 4-bit QLoRA 双回归头','Task 2 · Group 7: Qwen2.5-VL-3B + Depth + 4-bit QLoRA Dual Heads'),t('语言头受语法约束仅生成食材名，两个独立 MLP 回归头分别预测整盘总量与逐项克数','Grammar-constrained LM head emits names only; dedicated MLP heads regress plate totals and item weights')],
  [t('任务二 · 第 8 组：BF16 LoRA 全精度基座量化对照','Task 2 · Group 8: Native BF16 LoRA Quantization Control'),t('保持双回归头与相对深度完全一致，基座不作 NF4 4-bit 量化以检验精度影响','Identical dual-head & depth architecture with native BF16 frozen base weights instead of 4-bit NF4')],
  [t('结构解耦对照 · 纯 JSON Token 自回归生成（无专用回归头）','Ablation Baseline · Pure JSON Token Generation (No Regression Heads)'),t('用语言分类头逐字符拼写浮点数，展示“名称生成 + 数值回归解耦”的必要性','Autoregressively spells numbers as text tokens under cross-entropy, illustrating why dual heads are needed')]
 ]
 const deltas=[
  t('中期后基准（4-bit NF4 QLoRA）：双重量化大幅节省显存，100% 通过 JSON Schema，食材 F1 0.5227，整盘平均 PMAE 24.0532%。','4-bit NF4 QLoRA baseline: 100% valid JSON schema, ingredient F1 0.5227, item MAE 17.58 g, dish mean PMAE 24.0532%.'),
  t('相比第 7 组唯一变化：W₀ 保留原生 BF16 精度（消除 4-bit 量化噪声），单品重量 MAE 降低 1.09 g（17.58 → 16.48 g），整盘 PMAE 24.1469% 基本持平，证明 QLoRA 性价比极高。','Only change vs. Group 7: native BF16 base W₀ cuts item mass MAE by 1.09 g (17.58 → 16.48 g) while dish PMAE stays within 0.09 pp.'),
  t('相比第 7/8 组双回归头：纯文本生成数字缺乏连续梯度，整盘重量 MAE 恶化至 57.54 g（热量 MAE 84.45 kcal），验证了符号-数值解耦设计的有效性。','vs. Dual Heads (Groups 7/8): spelling digits via CE inflates dish mass MAE to 57.54 g and calorie MAE to 84.45 kcal.')
 ]
 return <Figure {...{en,mode}} onMode={setMode}
  modes={[t('第 7 组 · 4-bit QLoRA','G7 · 4-bit QLoRA'),t('第 8 组 · BF16 LoRA','G8 · BF16 LoRA'),t('对照 · 纯 JSON 生成','Baseline · JSON Tokens')]}
  title={titles[mode][0]} subtitle={titles[mode][1]} delta={deltas[mode]}
  height={mode===2?412:504}
  legend={[['blue',t('冻结权重','Frozen weights')],['orange',t('可训练参数 (LoRA/回归头)','Trainable (LoRA/Heads)')],['teal',t('语法约束 / 全精度对比','Schema / BF16 delta')],['purple',t('文本词嵌入','Text embeddings')]]}
  intro={t('点击 QLoRA 线性层、DepthAdapter、结束引号隐状态或两个回归头查看实现细节；开启“并排对比”可直接同屏比较 4-bit QLoRA 与 BF16 LoRA。','Click the LoRA linear block, DepthAdapter, end-quote states or regression heads for details; toggle Compare for G7 vs G8.')}>
  {mode===2?<TokenJsonBaseline en={en} photo={photo}/>:<DualHead en={en} photo={photo} bf16={mode===1}/>}
 </Figure>
}
