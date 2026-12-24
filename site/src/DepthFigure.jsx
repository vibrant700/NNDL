import React,{useState} from 'react'
import {Figure,Panel,Box,Cube3D,OpNode,Line,Txt,Photo,Tokens} from './FigureKit.jsx'

function GlobalRoutes({en,photo,mode}){
 const t=(a,b)=>en?b:a
 const hasDepth=mode>=2
 const isMetric=mode===3
 const isWarm=mode>=1
 return <>
  <Panel x={6} y={6} w={390} h={396} title={t('①  冻结 7B 视觉塔与单目深度分支','①  Frozen 7B vision & monocular depth')} badge={hasDepth?(isMetric?'RGB + DA3 Metric':'RGB + V2 Rel'):'RGB Only'}/>
  <Panel x={414} y={6} w={420} h={396} title={t('②  序列拼接与 28 层 QLoRA 语言主干','②  Sequence concat & 28-layer QLoRA LLM')} badge={isWarm?t('从第 1 组续训 4 轮','Warm-start +4 ep'):t('从原始 7B 训 8 轮','From scratch 8 ep')}/>
  <Panel x={852} y={6} w={342} h={396} title={t('③  提示词末位五项整盘回归','③  Prompt-end whole-plate regression')} badge={mode===3?'W2 · 23.4558%':'ℝ⁵ Totals'}/>

  <Photo x={22} y={54} w={102} h={80} src={photo} label="640×480 RGB"/>
  <Line d="M124 94 H148" tone="blue"/>
  <Box x={148} y={50} w={232} h={88} tone="blue" title="Qwen2.5-VL-7B 视觉编码器" sub={t('32 层 ViT + 2×2 Merger · 全程冻结','32L ViT + 2×2 Merger · Frozen')}
   info={t('在 2,338 张训练样本规模下，冻结 7B 原生视觉塔与 Merger 比解冻微调视觉端泛化更稳，成为任务三极限挑战的统一视觉基座。','On 2,338 training dishes, keeping the 7B vision tower & Merger frozen generalizes more reliably than visual fine-tuning.')}/>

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

  {/* Panel 2: Clean non-crossing visual + depth injection */}
  <Line d="M380 94 H404 V79 H434" tone="blue"/>
  <Tokens x={434} y={62} w={172} h={34} n={4} labels={['v₁','v₂','…','vₘ']} tone="blue"/>
  <Tokens x={622} y={62} w={176} h={34} n={3} labels={['p₁','…','p_end']} tone="gray"/>
  <Txt x={520} y={110} size={12} tone="blue">{t('合并视觉 Token (3584维)','Merged visual tokens')}</Txt>
  <Txt x={710} y={110} size={12} tone="gray">{t('整盘营养提示词','Plate prompt')}</Txt>

  {/* Visual stream goes straight down at x=474, leaving x=494..726 completely clear for depth label above y=162! */}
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

  {/* Clean gap routing x=843 between Panel 2 (834) and Panel 3 (852) */}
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

  <Box x={6} y={414} w={1188} h={42} tone="gray" size={13.5}
   title={[
    t('第 1 组基准：冻结 7B 视觉塔避免小样本过拟合，确立纯 RGB 基线 (23.8396%) 并提供第 2–5 组共享起点 W1','Group 1 anchor: freezing 7B vision avoids overfitting (23.8396% PMAE) and provides shared checkpoint W1'),
    t('第 2 组对照：证明第 1→4 组的总提升 (−0.3838 pp) 中，约 −0.3271 pp 来自继续训练，−0.0566 pp 来自绝对深度特征','Group 2 control: isolates −0.3271 pp from continued training vs. −0.0566 pp from metric depth'),
    t('第 3 组相对深度：逐图 [p2, p98] 归一化抹除了跨图真实高低差，相比第 2 组纯 RGB 续训仅微降 0.0491 pp','Group 3 relative depth: per-image [p2, p98] stretching erases cross-plate physical height scale (−0.0491 pp vs G2)'),
    t('第 4 组 W2 选型：DA3 绝对深度 + 固定训练集统计量取得全部回归组最低测试 PMAE (23.4558%)，作为第 6 组 Pi-Agent 的预测专家','Group 4 (W2): DA3 metric depth with fixed training stats achieves lowest regressor test PMAE (23.4558%), serving as Group 6 Pi-Agent expert')
   ][mode]}/>
 </>
}

function VolumeRoute5({en,photo}){
 const t=(a,b)=>en?b:a
 return <>
  <Panel x={6} y={6} w={422} h={410} title={t('①  SAM 前景 + DA3 盘面体积积分','①  SAM mask + DA3 plane volume')} badge="cm³ Integration"/>
  <Panel x={446} y={6} w={394} h={410} title={t('②  Patch 局部体积注入 + 28 层 QLoRA','②  Patch local volume + 28L QLoRA')} badge="Token-level +"/>
  <Panel x={858} y={6} w={336} h={410} title={t('③  语义回归 + 总体积旁路汇合','③  Semantic head + volume bypass')} badge="Val Best 26.28%"/>

  <Photo x={22} y={52} w={94} h={72} src={photo} label="640×480 RGB"/>
  <Line d="M116 76 H144" tone="blue"/>
  <Box x={144} y={48} w={268} h={56} tone="blue" size={13.5} title="Qwen2.5-VL-7B 视觉塔 + Merger (冻结)" sub={t('输出 H_m × W_m 个合并视觉 Token','Outputs H_m × W_m merged visual tokens')}/>

  <Line d="M69 144 V174 H90" tone="teal"/>
  <Line d="M69 174 V248 H90" tone="teal"/>
  <Box x={90} y={148} w={148} h={52} tone="teal" size={13} title="SAM ViT-H 掩码" sub={t('160×120 食物轮廓','160×120 food mask')}
   info={t('复用 16 点提示筛选的 SAM ViT-H 食物前景掩码，剔除餐盘边缘、桌面与背景像素。','Uses 16-point prompted SAM ViT-H foreground masks to isolate food pixels from plate rim and table.')}/>
  <Box x={90} y={220} w={148} h={54} tone="teal" size={13} title="DA3 Metric-Large" sub={t('米制三维点云','Metric 3D points')}
   info={t('将 480×640 米制预测深度按 4×4 区域均值对齐至 160×120（厘米单位），结合相机内参反投影为三维点云。','Downsamples metric depth to 160×120 in cm and backprojects 3D points using camera intrinsics.')}/>
  <Line d="M238 174 H254 V198" tone="teal"/>
  <Line d="M238 247 H254 V224" tone="teal"/>
  <Box x={254} y={150} w={158} h={124} tone="teal" size={13} title={t('RANSAC 支撑面积分','RANSAC plane integral')} sub="v = max(n·p+d,0)·ΔA"
   info={t('在掩码外围环形邻域采样盘面支撑点，64 次 RANSAC（阈值 0.4 cm）拟合餐盘平面；累加前景高出盘面的柱体高度乘投影面积得到逐像素 cm³ 体积。','Fits the plate support plane on surrounding ring pixels via RANSAC (0.4 cm threshold) and integrates height × projected footprint area in cm³.')}/>

  <Cube3D x={108} y={306} size={58} depth={14} cells={4} tone="teal" label="" sub=""
   info={t('按 Qwen 合并后的视觉网格 H_m × W_m 做精确重叠面积分摊求和（Sum-Pool），保证 Σ V_{r,c} ≡ V_total (cm³)，绝不归一化抹平尺度。','Exact area-weighted block sum-pooling onto Qwen’s H_m × W_m visual token grid so Σ V_{r,c} ≡ V_total in cm³.')}/>
  <Box x={196} y={302} w={216} h={84} tone="teal" size={13} title={t('网格分块积分 Sum-Pool','Exact patch sum-pooling')} sub="Σ V_{r,c} ≡ V_total (cm³)"
   info={t('分出两条物理量通路：① H_m×W_m 个局部块体积 V_{r,c} 对齐每个视觉 Token；② 整盘总体积 V_total 直连最终回归头。','Produces two physical streams: per-patch local volumes V_{r,c} (cm³) and scalar whole-plate volume V_total (cm³).')}/>
  <Line d="M333 274 V302" tone="teal"/>

  {/* Panel 2: Local volume routed cleanly via gap x=437 (NEVER crosses LLM box!) */}
  <Line d="M412 76 H464" tone="blue"/>
  <Tokens x={464} y={58} w={214} h={34} n={5} labels={['v₁,₁','v₁,₂','…','v_{r,c}','v_M']} tone="blue"/>
  <Line d="M412 326 H437 V158 H464" tone="teal"/>
  <Box x={464} y={128} w={246} h={60} tone="orange" size={13} title={t('局部体积投影  volume_mlp','Local volume MLP (1→64→3584)')} sub={t('末层零初始化 · 逐 Patch 对齐','Zero-init · Per-patch residual')}
   info={t('将每个视觉块对应的真实局部体积 V_{r,c} (cm³) 映射为 3584 维向量，逐位置加在对应的视觉 Token 上，保留空间哪块更厚的二维分布。','Maps each patch’s cm³ volume V_{r,c} to 3584-D and adds it directly to the corresponding visual patch token.')}/>
  <OpNode x={744} y={75} r={12} symbol="+" tone="orange" info={t('逐位置融合：每个视觉 Token 同时携带 RGB 外观与该网格块的 cm³ 局部体积。','Element-wise token addition: each visual token carries both RGB appearance and local cm³ volume.')}/>
  <Line d="M678 75 H732" tone="blue"/>
  <Line d="M710 158 H744 V87" tone="orange"/>
  <Line d="M756 75 H784 V216" tone="orange"/>

  {/* LLM box stops cleanly at y=366, leaving y=370..410 completely open for the V_total bypass rail! */}
  <Box x={464} y={216} w={358} h={150} tone="orange" title="Qwen2.5-VL-7B 解码器 (×28 层 · QLoRA)" sub={t('视觉 Token 含局部体积 + 整盘提示词 → h_end','Spatially volume-aware tokens → h_end')}
   info={t('从第 1 组 W1 权重续训 4 轮：验证集五项平均 PMAE 在全部回归组中最低（26.2773%）。','Warm-started from Group 1 (W1) for 4 epochs; achieves the lowest validation mean PMAE (26.2773%) among all regressors.')}/>

  {/* Clean V_total bypass channel along y=398 strictly BELOW LLM (366) & Softplus (378), up right gutter x=1182! */}
  <Line d="M412 368 H434 V398 H1182 V169 H1170" tone="teal"/>
  <Txt x={643} y={385} size={11.5} bold tone="teal">{t('整盘总体积 V_total (cm³) 旁路直连（绕开 LLM 内部 RMSNorm）','Scalar V_total (cm³) bypass (bypasses LLM RMSNorm)')}</Txt>

  {/* Panel 3: Side-by-side semantic head (LEFT) + total_head bypass (RIGHT) merging cleanly into (+) -> Softplus! */}
  <Line d="M822 290 H849 V94 H944 V126" tone="orange"/>
  <Box x={874} y={126} w={140} h={86} tone="orange" size={13} title="global_head" sub={t('语义主干 (h_end)','MLP(3584→5)')}
   info={t('语义回归主干：读取 7B 末位隐状态 h_end，输出五项营养预测主分支。','Semantic head predicting 5 targets from the 7B final prompt state h_end.')}/>
  <Box x={1030} y={126} w={140} h={86} tone="orange" size={13} title="total_head" sub={t('体积旁路 (V_total)','Linear(1→5)')}
   info={t('关键设计：Transformer 每层 RMSNorm 会削弱绝对幅值，因此将整盘总体积 V_total (cm³) 通过零初始化无偏置线性层直接加到回归 logits 上。','Crucial bypass: directly adds Linear(V_total) to pre-Softplus logits so LLM RMSNorm layers cannot wash out absolute volume scale.')}/>
  <Line d="M944 212 V258 H1010" tone="orange"/>
  <Line d="M1100 212 V258 H1034" tone="teal"/>
  <OpNode x={1022} y={258} r={12} symbol="+" tone="orange"/>
  <Line d="M1022 270 V298" tone="orange"/>
  <Box x={874} y={298} w={296} h={80} tone="navy" size={14} title={t('Softplus × σ_train → 五项预测','Softplus × σ_train → 5 totals')} sub={t('验证 PMAE 26.2773% (最优) · 测试 23.5331%','Val PMAE 26.2773% (best) · Test 23.5331%')}/>

  <Box x={6} y={428} w={1188} h={42} tone="gray" size={13.5} title={t('对比第 4 组：第 5 组将体积显式编码进网络并在验证集夺冠 (26.28%)，但黑盒回归仍不感知具体食材密度——启发第 6 组改用 Pi-Agent 白盒查表融合','vs. Group 4: explicit spatial volume wins on validation (26.28%) yet still lacks per-food density lookup, motivating Group 6 Pi-Agent')}/>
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
  [t('任务三极限挑战 · 第 5 组：SAM 前景 + 盘面空间体积双路融合','Task 3 Challenge · Group 5: SAM + Support-Plane Spatial Volume Fusion'),t('RANSAC 拟合盘面换算 cm³ 体积，同时按视觉网格逐 Token 注入并将总体积旁路直连回归头','Integrates cm³ volume above RANSAC plate plane, injecting per-patch local volumes plus a total-volume head bypass')]
 ]
 const deltas=[
  t('第 1 组起点基线：测试平均 PMAE 23.8396%（重量 MAE 30.324 g），确立冻结 7B 视觉塔的共同初始化起点 W1。','Group 1 baseline: 23.8396% test PMAE; establishes shared frozen-vision checkpoint W1.'),
  t('第 2 组同预算对照：相比第 1 组降低 0.3271 pp（至 23.5125%），作为衡量第 3–5 组几何特征净增益的严格标尺。','Group 2 control: drops 0.3271 pp from W1 to 23.5125%, isolating net geometric gains in Groups 3–5.'),
  t('第 3 组相对深度：相比第 2 组纯 RGB 续训再降 0.0491 pp（测试 23.4634%），但逐图分位拉伸丢失了绝对厚度尺度。','Group 3 vs. Group 2: adds −0.0491 pp (test 23.4634%), though per-image percentile stretching discards absolute height scale.'),
  t('第 4 组绝对深度 (W2)：DA3 米制深度（前景误差 4.09 mm）+ 固定统计量标准化取得最低回归测试 PMAE 23.4558%，定为第 6 组专家 W2。','Group 4 (W2): DA3 metric depth (4.09 mm height MAE) + fixed training stats achieves lowest regressor test PMAE (23.4558%).'),
  t('第 5 组空间体积：显式拆分“逐 Patch 局部 cm³ 体积 + 总体积旁路”，验证集 PMAE 最低（26.2773%），测试集 23.5331%。','Group 5 spatial volume: patch-aligned cm³ volumes + linear head bypass; best validation PMAE (26.2773%), test 23.5331%.')
 ]
 return <Figure {...{en,mode}} onMode={setMode}
  modes={[t('第 1 组 · 纯 RGB','G1 · RGB'),t('第 2 组 · RGB 续训','G2 · RGB+'),t('第 3 组 · 相对深度','G3 · Rel Depth'),t('第 4 组 · 绝对深度 W2','G4 · Metric W2'),t('第 5 组 · 空间体积','G5 · Spatial Vol')]}
  title={titles[mode][0]} subtitle={titles[mode][1]} delta={deltas[mode]}
  height={mode===4?480:466}
  legend={[['blue',t('冻结视觉主干','Frozen vision')],['teal',t('几何 / 体积测量','Metric depth / cm³')],['orange',t('可训练适配器与回归头','Trainable adapters & heads')],['gray',t('提示词与对照信息','Prompt & notes')],['navy',t('胜出 / 核心输出','Winner / output')]]}
  intro={t('切换上方五个按钮可按 1–5 组顺序对比 7B 模型的几何注入位置与归一化方式；点击“并排对比”可同屏对照第 4 组绝对深度 (W2) 与第 5 组空间体积双路融合。','Switch tabs to compare Groups 1–5 geometry injection designs, or toggle Compare for Group 4 (W2) vs. Group 5 (Volume).')}>
  {mode===4?<VolumeRoute5 en={en} photo={photo}/>:<GlobalRoutes en={en} photo={photo} mode={mode}/>}
 </Figure>
}
