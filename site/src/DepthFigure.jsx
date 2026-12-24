import React,{useState} from 'react'
import {Figure,Panel,Box,OpNode,Line,Txt,Photo,Tokens} from './FigureKit.jsx'

function GlobalRoutes({en,photo,mode}){
 const t=(a,b)=>en?b:a
 const hasDepth=mode>=2
 const isMetric=mode===3
 const isWarm=mode>=1
 return <>
  <Panel x={6} y={6} w={390} h={402} title={t('①  冻结 7B 视觉塔与单目深度分支','①  Frozen 7B vision & monocular depth')} badge={hasDepth?(isMetric?'RGB + DA3 Metric':'RGB + V2 Rel'):'RGB Only'}/>
  <Panel x={414} y={6} w={420} h={402} title={t('②  序列拼接与 28 层 QLoRA 语言主干','②  Sequence concat & 28-layer QLoRA LLM')} badge={isWarm?t('从第 1 组续训 4 轮','Warm-start +4 ep'):t('从原始 7B 训 8 轮','From scratch 8 ep')}/>
  <Panel x={852} y={6} w={342} h={402} title={t('③  提示词末位五项整盘回归','③  Prompt-end whole-plate regression')} badge={mode===3?'W2 · 23.4558%':'ℝ⁵ Totals'}/>

  {/* Shared Row 1: RGB -> Frozen 7B Vision Tower */}
  <Photo x={22} y={54} w={102} h={80} src={photo} label="640×480 RGB"/>
  <Line d="M124 94 H148" tone="blue"/>
  <Box x={148} y={50} w={232} h={88} tone="blue" title="Qwen2.5-VL-7B 视觉编码器" sub={t('32 层 ViT + 2×2 Merger · 全程冻结','32L ViT + 2×2 Merger · Frozen')}
   info={t('在 2,338 张训练样本规模下，冻结 7B 原生视觉塔与 Merger 比解冻微调视觉端泛化更稳，作为任务三极限挑战的统一视觉基座。','On 2,338 training dishes, keeping the 7B vision tower & Merger frozen generalizes more reliably than visual fine-tuning.')}/>

  {/* Shared Row 2: Geometry branch (or Pure RGB control) */}
  {hasDepth?<>
   <Line d="M73 154 V216 H94" tone="teal"/>
   <Box x={94} y={178} w={156} h={76} tone={isMetric?'teal':'blue'} size={14}
    title={isMetric?'DA3 Metric-Large (D3)':'Depth Anything V2 Small'}
    sub={isMetric?t('RGB-D 微调 · 前景高度 4.09mm','Tuned · 4.09 mm height MAE'):t('原始预训练相对深度 · 冻结','Pretrained relative · Frozen')}
    info={isMetric?t('经 Nutrition5k 传感器深度微调（解冻末 4 层 + 预测头）：验证集全图 MAE 3.01 mm、前景高度 MAE 4.09 mm，直接从单张 RGB 预测真实米制距离 Z(y,x)。','Fine-tuned on Nutrition5k RGB-D (last 4 blocks + head): 3.01 mm full-image MAE and 4.09 mm foreground height MAE from a single RGB image.'):t('未做领域微调的原始 Depth Anything V2 Small，仅输出无物理单位的相对远近顺序。','Off-the-shelf Depth Anything V2 Small outputting unitless relative depth ordering.')}/>
   <Line d="M250 216 H266" tone="teal"/>
   <Box x={266} y={178} w={116} h={76} tone={isMetric?'teal':'gray'} size={13}
    title={isMetric?t('全局固定标准化','Fixed train stats'):t('逐图分位拉伸','Per-image p2–p98')}
    sub={isMetric?'(μ_tr − Z)/σ_tr':'[p2, p98] → [0,1]'}
    info={isMetric?t('关键改进：所有图片共用训练集统计的同一对常数 (μ_train, σ_train) 标准化并重采样至 64×64，严格保留跨餐盘的真实物理厚度差异。','Key design: normalizes every dish with the exact same training-set constants (μ_train, σ_train) into 64×64, preserving cross-dish physical height scale.'):t('每张图单独按自身 2% 和 98% 分位点拉伸到 [0,1]，虽然对比度固定，但平盘薄菜与高堆满盘菜的跨图绝对高度差被抹平。','Stretches each image independently by its own 2nd–98th percentiles to [0,1], erasing absolute cross-dish height differences.')}/>
   <Line d="M238 254 V290" tone="orange"/>
   <Box x={94} y={290} w={288} h={84} tone="orange" title="DepthAdapter (可训练卷积投影)" sub={t('Conv2d×2 + Pool(4×4) → Linear(3584) · 零初始化','2×Conv + 4×4 Pool → 3584-D · Zero-init')}
    info={t('末层权重零初始化：续训第 0 步输出与第 1 组 W1 完全等价，随后以 2e-4 学习率渐进融入全局几何条件向量 d ∈ ℝ³⁵⁸⁴。','Zero-initialized last layer preserves exact W1 predictions at step 0, smoothly learning a 3584-D global depth vector at lr=2e-4.')}/>
  </>:<>
   <Box x={34} y={196} w={332} h={154} tone="gray" dashed title={mode===0?t('无几何分支（纯 RGB 基准起点 W1）','No geometry branch (Pure RGB anchor W1)'):t('无几何分支（同预算纯 RGB 续训对照）','No geometry branch (Matched-budget RGB control)')}
    sub={mode===0?t('确立冻结视觉端第 5 轮共享起点权重 W1','Establishes epoch-5 checkpoint W1'):t('隔离“多训 4 轮”本身带来的 0.33 pp 误差下降','Isolates the −0.33 pp gain from +4 epochs of continued training')}
    info={mode===0?t('第 1 组仅靠单张 RGB 训练 8 轮（第 5 轮验证最优），测试 PMAE 23.8396%，总重量 MAE 30.324 g，作为第 2–5 组的共同初始化起点 W1。','Group 1 trains on RGB only (best epoch 5, test PMAE 23.8396%), serving as shared warm-start checkpoint W1.'):t('从第 1 组第 5 轮出发，按第 3–5 组完全相同的批次（4×2）与学习率再训 4 轮纯 RGB（测试 PMAE 23.5125%），用于严格剥离额外训练轮数的收益。','Continues training W1 for 4 pure-RGB epochs under identical hyperparameters (test PMAE 23.5125%) to control for extra training steps.')}/>
  </>}

  {/* Shared Panel 2: Visual Tokens || Prompt Tokens + Injection Point + 28L QLoRA LLM */}
  <Line d="M380 94 H404 V79 H434" tone="blue"/>
  <Tokens x={434} y={62} w={172} h={34} n={4} labels={['v₁','v₂','…','vₘ']} tone="blue"/>
  <Tokens x={622} y={62} w={176} h={34} n={3} labels={['p₁','…','p_end']} tone="gray"/>
  <Txt x={520} y={110} size={12} tone="blue">{t('合并视觉 Token (3584维)','Merged visual tokens')}</Txt>
  <Txt x={710} y={110} size={12} tone="gray">{t('整盘营养提示词','Plate prompt')}</Txt>

  <Line d="M474 96 V206" tone="blue"/>
  {hasDepth?<>
   <Line d="M382 332 H404 V162 H746" tone="orange"/>
   <Txt x={614} y={145} size={12} bold tone="orange">{t('全局深度向量残差注入 p_end','Global depth added at p_end')}</Txt>
   <OpNode x={758} y={162} r={12} symbol="+" tone="orange" info={t('将 DepthAdapter 输出的 3584 维几何向量精确残差加在最后一个提示词位置 prompt_position 的嵌入上。','Adds the 3584-D DepthAdapter vector onto the final prompt token embedding (prompt_position).')}/>
   <Line d="M758 96 V150" tone="gray"/>
   <Line d="M758 174 V206" tone="orange"/>
  </>:<Line d="M758 96 V206" tone="gray"/>}

  <Box x={434} y={206} w={380} h={168} tone="orange" title="Qwen2.5-VL-7B 解码器 (×28 层 · NF4 QLoRA)" sub={t('GQA + SwiGLU · 语言 LoRA r=16, α=32 (lr = 2e-5)','28L LLM · NF4 + LoRA r=16 on q/k/v/o & MLP')}
   info={t('7B 语言主干隐藏维度 3584，采用 4-bit NF4 双重量化加载，仅微调 28 层语言注意力与 MLP 的低秩适配器（有效批次 4×2=8）。','28-layer 3584-D LLM in 4-bit NF4 with r=16 LoRA adapters on all attention and MLP projections (effective batch 8).')}/>

  {/* Shared Panel 3: h_end -> global_head -> 5 plate predictions */}
  <Line d="M814 290 H843 V90 H874" tone="orange"/>
  <Box x={874} y={56} w={298} h={68} tone="blue" title={t('提取末位隐状态  h_end ∈ ℝ³⁵⁸⁴','Final prompt hidden state  h_end ∈ ℝ³⁵⁸⁴')} sub={t('汇聚全盘视觉与全局几何特征','Aggregates full-plate visual & depth cues')}/>
  <Line d="M1023 124 V158" tone="orange"/>
  <Box x={874} y={158} w={298} h={84} tone="orange" title={t('整盘回归头  global_head','Trainable global_head')} sub="LayerNorm → Linear(3584,256) → GELU → Softplus(5)"
   info={t('输出经 Softplus 乘以训练集标准差保证严格非负；损失函数为五项各自除以训练标准差后的均方误差之和。','Softplus output scaled by training std ensures non-negativity; trained with standardized 5-target MSE.')}/>
  <Line d="M1023 242 V276" tone="orange"/>
  <Box x={874} y={276} w={298} h={98} tone={mode===3?'navy':'teal'}
   title={t('整盘五项营养预测  ŷ ∈ ℝ⁵','Five whole-plate predictions  ŷ ∈ ℝ⁵')}
   sub={[
    t('测试 PMAE 23.8396% · 重量 30.32 g','Test PMAE 23.8396% · Mass 30.32 g'),
    t('测试 PMAE 23.5125% · 续训第 3 轮最优','Test PMAE 23.5125% · Epoch 3 best'),
    t('测试 PMAE 23.4634% · 热量 50.16 kcal','Test PMAE 23.4634% · 50.16 kcal'),
    t('胜出 W2 · 测试 PMAE 23.4558% · 热量 50.01 kcal','Winner W2 · Test PMAE 23.4558% · 50.01 kcal')
   ][mode]}/>
 </>
}

function VolumeRoute5({en,photo}){
 const t=(a,b)=>en?b:a
 // Identical 3-panel coordinates & vertical anchor positions as GlobalRoutes (G1-G4)
 // so switching between Group 4 and Group 5 keeps Vision Tower, 7B Decoder, and Output locked in place!
 return <>
  <Panel x={6} y={6} w={390} h={402} title={t('①  冻结 7B 视觉塔与空间体积积分','①  Frozen 7B vision & volume integral')} badge="SAM + DA3 cm³"/>
  <Panel x={414} y={6} w={420} h={402} title={t('②  逐 Patch 局部体积注入 + 28 层 QLoRA','②  Per-patch volume + 28-layer QLoRA LLM')} badge={t('从第 1 组续训 4 轮','Warm-start +4 ep')}/>
  <Panel x={852} y={6} w={342} h={402} title={t('③  整盘回归头 + 总体积线性旁路','③  Global head + total-volume bypass')} badge="Val Best 26.28%"/>

  {/* Same Row 1 as G1-G4: RGB -> Frozen 7B Vision Tower */}
  <Photo x={22} y={54} w={102} h={80} src={photo} label="640×480 RGB"/>
  <Line d="M124 94 H148" tone="blue"/>
  <Box x={148} y={50} w={232} h={88} tone="blue" title="Qwen2.5-VL-7B 视觉编码器" sub={t('32 层 ViT + 2×2 Merger · 全程冻结','32L ViT + 2×2 Merger · Frozen')}
   info={t('与第 1–4 组完全相同的冻结 7B 视觉塔与合并网格 H_m × W_m。','Identical frozen 7B vision tower and H_m × W_m merged patch grid as Groups 1–4.')}/>

  {/* Same Row 2 position as G3-G4 depth branch: SAM+DA3 -> RANSAC cm³ -> volume_mlp */}
  <Line d="M73 154 V216 H94" tone="teal"/>
  <Box x={94} y={178} w={146} h={76} tone="teal" size={13.5} title="SAM + DA3 深度" sub={t('食物掩码 + 米制点云','Mask + metric 3D')}
   info={t('SAM ViT-H 提取食物前景掩码剔除桌面背景，结合微调后的 DA3 米制深度反投影为三维点云。','SAM ViT-H isolates food pixels while tuned DA3 metric depth backprojects 3D coordinates.')}/>
  <Line d="M240 216 H256" tone="teal"/>
  <Box x={256} y={178} w={126} h={76} tone="teal" size={13} title={t('RANSAC 体积积分','RANSAC integral')} sub="Σ V_{r,c} ≡ V_total"
   info={t('拟合餐盘支撑平面并积分盘面以上柱体体积，按视觉网格面积分摊求和得到逐 Patch 局部体积 V_{r,c} 与总体积 V_total (cm³)。','Fits the plate support plane via RANSAC and sum-pools cm³ volume into patch volumes V_{r,c} and scalar V_total.')}/>
  <Line d="M238 254 V290" tone="orange"/>
  <Box x={94} y={290} w={288} h={84} tone="orange" title="volume_mlp (逐 Patch 局部体积投影)" sub={t('V_{r,c} (cm³) → 3584 维 · 末层零初始化','Per-patch cm³ → 3584-D · Zero-init')}
   info={t('与第 3/4 组把深度压成 1 个全局向量不同，这里保留二维空间体积分布，逐块映射为 3584 维残差向量。','Unlike G3/G4’s single global vector, preserves 2D spatial volume distribution per merged visual token.')}/>

  {/* Same Panel 2 layout as G1-G4, highlighting the exact delta: injection moves from p_end -> visual tokens! */}
  <Line d="M380 94 H404 V79 H434" tone="blue"/>
  <Tokens x={434} y={62} w={172} h={34} n={4} labels={['v₁','v₂','…','vₘ']} tone="blue"/>
  <Tokens x={622} y={62} w={176} h={34} n={3} labels={['p₁','…','p_end']} tone="gray"/>
  <Txt x={520} y={110} size={12} tone="blue">{t('合并视觉 Token (3584维)','Merged visual tokens')}</Txt>
  <Txt x={710} y={110} size={12} tone="gray">{t('整盘营养提示词','Plate prompt')}</Txt>

  {/* Visual token injection (+) at x=520, y=162; prompt goes straight down at x=758 */}
  <Line d="M520 120 V150" tone="blue"/>
  <Line d="M382 332 H404 V162 H508" tone="orange"/>
  <OpNode x={520} y={162} r={12} symbol="+" tone="orange" info={t('差异 1：改在每个视觉 Patch 位置逐一叠加局部 cm³ 体积，而不是只加在末尾提示词。','Delta 1: injects local cm³ volume directly onto every visual patch token instead of a single prompt token.')}/>
  <Txt x={636} y={162} size={12} bold tone="orange">{t('差异①：逐 Patch 注入视觉 Token','Delta 1: patch-level visual +')}</Txt>
  <Line d="M520 174 V206" tone="orange"/>
  <Line d="M758 120 V206" tone="gray"/>

  {/* Same 7B QLoRA Decoder position (y=206..374) as G1-G4 */}
  <Box x={434} y={206} w={380} h={168} tone="orange" title="Qwen2.5-VL-7B 解码器 (×28 层 · NF4 QLoRA)" sub={t('GQA + SwiGLU · 视觉 Token 已携带局部 cm³ 体积','28L LLM · Volume-aware visual tokens')}
   info={t('与第 1–4 组完全相同的 28 层 QLoRA 语言主干，从第 1 组 W1 续训 4 轮。','Identical 28-layer QLoRA LLM warm-started from Group 1 (W1) for 4 epochs.')}/>

  {/* Clean V_total bypass along bottom gutter y=394 & right gutter x=1182 into total_head right edge (ZERO box crossing!) */}
  <Line d="M319 254 V272 H396 V394 H1182 V200 H1172" tone="teal"/>
  <Txt x={630} y={385} size={11.5} bold tone="teal">{t('差异②：总体积 V_total (cm³) 旁路直连回归头（绕开 LLM RMSNorm 压缩）','Delta 2: scalar V_total bypasses LLM RMSNorm directly into head')}</Txt>

  {/* Same Panel 3 skeleton as G1-G4: h_end (top) -> global_head (left) + total_head (right) -> 5 totals (bottom) */}
  <Line d="M814 290 H843 V90 H874" tone="orange"/>
  <Box x={874} y={56} w={298} h={68} tone="blue" title={t('提取末位隐状态  h_end ∈ ℝ³⁵⁸⁴','Final prompt hidden state  h_end ∈ ℝ³⁵⁸⁴')} sub={t('汇聚外观与空间局部体积特征','Aggregates RGB & local volume cues')}/>
  <Line d="M950 124 V158" tone="orange"/>
  <Box x={874} y={158} w={152} h={84} tone="orange" size={14} title="global_head" sub={t('语义主干 (h_end)','MLP(3584→5)')}
   info={t('与第 1–4 组相同的语义回归主干，从 h_end 预测五项基准 logits。','Same semantic regression MLP as Groups 1–4.')}/>
  <Box x={1044} y={158} w={128} h={84} tone="teal" size={14} title="total_head" sub={t('V_total 旁路','Linear(1→5)')}
   info={t('差异 2：将整盘总体积 V_total (cm³) 通过零初始化线性层直接加到 Softplus 前的 logits 上，防止 Transformer RMSNorm 抹平绝对尺度。','Delta 2: adds Linear(V_total) directly before Softplus so LLM RMSNorm cannot wash out absolute volume scale.')}/>
  <Line d="M950 242 V259 H1014" tone="orange"/>
  <Line d="M1108 242 V259 H1038" tone="teal"/>
  <OpNode x={1026} y={259} r={11} symbol="+" tone="orange"/>
  <Line d="M1026 270 V284" tone="orange"/>
  <Box x={874} y={284} w={298} h={90} tone="navy"
   title={t('整盘五项营养预测  ŷ ∈ ℝ⁵','Five whole-plate predictions  ŷ ∈ ℝ⁵')}
   sub={t('验证 PMAE 26.2773% (最优) · 测试 23.5331%','Val PMAE 26.2773% (best) · Test 23.5331%')}/>
 </>
}

export default function DepthFigure({en,initialMode=3}){
 const [mode,setMode]=useState(initialMode)
 const t=(a,b)=>en?b:a
 const photo=window.DEMO_DATA.dishes[1].image
 const titles=[
  [t('任务三极限挑战 · 第 1 组：Qwen2.5-VL-7B 纯 RGB 基线 (W1)','Task 3 Challenge · Group 1: Qwen2.5-VL-7B Pure RGB Baseline (W1)'),t('冻结 32 层 ViT 与 Merger，仅训练 28 层语言 QLoRA 与整盘五项回归头','Freezes 32-layer ViT & Merger; trains 28-layer LLM QLoRA and 5-target global regression head')],
  [t('任务三极限挑战 · 第 2 组：纯 RGB 续训对照','Task 3 Challenge · Group 2: Continued Pure-RGB Control'),t('从第 1 组第 5 轮出发按相同 4 轮预算续训纯 RGB，严格剥离多训轮数的收益','Continues training W1 for 4 pure-RGB epochs to isolate training-budget effects from geometry')],
  [t('任务三极限挑战 · 第 3 组：相对深度全局向量注入','Task 3 Challenge · Group 3: Relative Depth Global Injection'),t('V2 Small 预测深度经逐图 [p2, p98] 归一化后，由 DepthAdapter 注入提示词末位','Depth Anything V2 Small [p2, p98] normalized depth projected into final prompt position')],
  [t('任务三极限挑战 · 第 4 组：DA3 绝对深度全局注入（胜出专家 W2）','Task 3 Challenge · Group 4: DA3 Metric Depth Injection (Expert W2)'),t('领域微调 DA3 米制深度按训练集固定统计量标准化，保留跨餐盘真实物理高度尺度','Domain-tuned DA3 metric depth standardized by fixed training stats, preserving cross-plate physical scale')],
  [t('任务三极限挑战 · 第 5 组：SAM 前景 + 盘面空间体积双路融合','Task 3 Challenge · Group 5: SAM + Support-Plane Spatial Volume Fusion'),t('沿用相同 7B 主干，将几何注入改为逐 Patch 局部体积，并增加总体积线性旁路','Same 7B backbone; shifts geometry to per-patch cm³ volume injection plus a total-volume bypass')]
 ]
 const deltas=[
  t('第 1 组起点基线：测试平均 PMAE 23.8396%（重量 MAE 30.324 g），确立冻结 7B 视觉塔的共同初始化起点 W1。','Group 1 baseline: 23.8396% test PMAE; establishes shared frozen-vision checkpoint W1.'),
  t('第 2 组同预算对照：相比第 1 组降低 0.3271 pp（至 23.5125%），作为衡量第 3–5 组几何特征净增益的严格标尺。','Group 2 control: drops 0.3271 pp from W1 to 23.5125%, isolating net geometric gains in Groups 3–5.'),
  t('第 3 组相对深度：相比第 2 组纯 RGB 续训再降 0.0491 pp（测试 23.4634%），但逐图分位拉伸丢失了绝对厚度尺度。','Group 3 vs. Group 2: adds −0.0491 pp (test 23.4634%), though per-image percentile stretching discards absolute height scale.'),
  t('第 4 组绝对深度 (W2)：DA3 米制深度（前景误差 4.09 mm）+ 固定统计量标准化取得最低回归测试 PMAE 23.4558%，定为第 6 组专家 W2。','Group 4 (W2): DA3 metric depth (4.09 mm height MAE) + fixed training stats achieves lowest regressor test PMAE (23.4558%).'),
  t('相比第 4 组仅改两处：① 局部体积改为逐 Patch 注入视觉 Token；② 总体积 V_total 旁路直连回归头。验证集 PMAE 最低 (26.2773%)，测试 23.5331%。','Two changes vs. Group 4: (1) per-patch volume injected into visual tokens; (2) V_total bypasses LLM into head. Best val PMAE (26.2773%), test 23.5331%.')
 ]
 return <Figure {...{en,mode}} onMode={setMode}
  modes={[t('第 1 组 · 纯 RGB','G1 · RGB'),t('第 2 组 · RGB 续训','G2 · RGB+'),t('第 3 组 · 相对深度','G3 · Rel Depth'),t('第 4 组 · 绝对深度 W2','G4 · Metric W2'),t('第 5 组 · 空间体积','G5 · Spatial Vol')]}
  title={titles[mode][0]} subtitle={titles[mode][1]} delta={deltas[mode]}
  height={416}
  legend={[['blue',t('冻结视觉主干','Frozen vision')],['teal',t('几何 / 体积测量','Metric depth / cm³')],['orange',t('可训练适配器与回归头','Trainable adapters & heads')],['gray',t('提示词与对照信息','Prompt & notes')],['navy',t('胜出 / 核心输出','Winner / output')]]}
  intro={t('第 1–5 组共用同一套三栏骨架，切换按钮或点击“并排对比”可直观对照深度与空间体积的注入位置差异。','All five groups share an aligned 3-panel layout—switch tabs or click Compare to spot the exact architectural delta.')}>
  {mode===4?<VolumeRoute5 en={en} photo={photo}/>:<GlobalRoutes en={en} photo={photo} mode={mode}/>}
 </Figure>
}
