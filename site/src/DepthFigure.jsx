import React,{useState} from 'react'
import {Figure,Panel,Box,Cube3D,OpNode,Pill,Line,Txt,Photo,Tokens} from './FigureKit.jsx'

function GlobalRoutes({en,photo,mode}){
 const t=(a,b)=>en?b:a
 // mode: 0 = G6 RGB baseline, 1 = rgb-extra, 2 = G9 relative depth, 3 = G10 metric depth (W2)
 const hasDepth=mode>=2
 const isMetric=mode===3
 const isWarm=mode>=1
 return <>
  <Panel x={6} y={6} w={392} h={396} tone="blue" title={t('①  冻结 7B 视觉塔与单目深度分支','①  Frozen 7B vision & monocular depth')} badge={hasDepth?(isMetric?'RGB + DA3 Metric':'RGB + V2 Rel'):'RGB Only'}/>
  <Panel x={412} y={6} w={424} h={396} tone="orange" title={t('②  序列拼接与 28 层 QLoRA 语言主干','②  Sequence concat & 28-layer QLoRA LLM')} badge={isWarm?t('从第 6 组续训 4 轮','Warm-start +4 ep'):t('从原始 7B 训 8 轮','From scratch 8 ep')}/>
  <Panel x={850} y={6} w={344} h={396} tone="teal" title={t('③  提示词末位五项整盘回归','③  Prompt-end whole-plate regression')} badge={mode===3?'W2 · 23.4558%':' ℝ⁵ Totals'}/>

  {/* RGB Branch */}
  <Photo x={22} y={54} w={104} h={80} src={photo} label="640×480 RGB"/>
  <Line d="M126 94 H150" tone="blue"/>
  <Box x={150} y={50} w={232} h={88} tone="blue" title="Qwen2.5-VL-7B 视觉编码器" sub={t('32 层 ViT + 2×2 Merger · 全程冻结','32L ViT + 2×2 Merger · Frozen')}
   info={t('实验对比证明：在 2,338 张训练样本规模下，冻结 7B 原生视觉塔与 Merger 比微调视觉端泛化更稳（测试 PMAE 全线下降 0.35–0.94 pp）。','Empirical finding: on 2,338 training dishes, keeping the 7B vision tower & Merger frozen generalizes better than visual fine-tuning (−0.35 to −0.94 pp test PMAE).')}/>

  {/* Depth Branch (active in Mode 2 & 3, contrasted as disabled control in Mode 0 & 1) */}
  {hasDepth?<>
   <Line d="M74 152 V216 H96" tone={isMetric?'teal':'purple'}/>
   <Box x={96} y={178} w={156} h={76} tone={isMetric?'teal':'blue'} size={14}
    title={isMetric?'DA3 Metric-Large (D3)':'Depth Anything V2 Small'}
    sub={isMetric?t('RGB-D 微调 · 前景高度 4.09mm','Tuned · 4.09 mm height MAE'):t('原始预训练相对深度 · 冻结','Pretrained relative · Frozen')}
    info={isMetric?t('经 Nutrition5k 传感器深度微调（解冻末 4 层 + 预测头）：验证集全图 MAE 3.01 mm、前景高度 MAE 4.09 mm，直接从单张 RGB 预测真实米制距离 Z(y,x)。','Fine-tuned on Nutrition5k RGB-D (last 4 blocks + head): 3.01 mm full-image MAE and 4.09 mm foreground height MAE from a single RGB image.'):t('未做领域微调的原始 Depth Anything V2 Small，仅输出无物理单位的相对远近顺序。','Off-the-shelf Depth Anything V2 Small outputting unitless relative depth ordering.')}/>
   <Line d="M252 216 H268" tone={isMetric?'teal':'purple'}/>
   <Box x={268} y={178} w={116} h={76} tone={isMetric?'teal':'purple'} size={13}
    title={isMetric?t('全局固定标准化','Fixed train stats'):t('逐图分位拉伸','Per-image p2–p98')}
    sub={isMetric?'(μ_tr − Z)/σ_tr':'[p2, p98] → [0,1]'}
    info={isMetric?t('关键改进：所有图片共用训练集统计的同一对常数 (μ_train, σ_train) 标准化并重采样至 64×64，严格保留跨餐盘的真实物理厚度差异。','Key design: normalizes every dish with the exact same training-set constants (μ_train, σ_train) into 64×64, preserving cross-dish physical height scale.'):t('每张图单独按自身 2% 和 98% 分位点拉伸到 [0,1]，虽然对比度固定，但平盘薄菜与高堆满盘菜的跨图绝对高度差被抹平。','Stretches each image independently by its own 2nd–98th percentiles to [0,1], erasing absolute cross-dish height differences.')}/>
   <Line d="M240 254 V290" tone="orange"/>
   <Box x={96} y={290} w={288} h={84} tone="orange" title="DepthAdapter (可训练卷积投影)" sub={t('Conv2d×2 + Pool(4×4) → Linear(3584) · 零初始化','2×Conv + 4×4 Pool → 3584-D · Zero-init')}
    info={t('末层权重零初始化：续训第 0 步输出与第 6 组 W1 完全等价，随后以 2e-4 学习率渐进融入全局几何条件向量 d ∈ ℝ³⁵⁸⁴。','Zero-initialized last layer preserves exact W1 predictions at step 0, smoothly learning a 3584-D global depth vector at lr=2e-4.')}/>
  </>:<>
   <Box x={36} y={196} w={332} h={154} tone="gray" dashed title={mode===0?t('无几何分支（纯 RGB 基准起点 W1）','No geometry branch (Pure RGB anchor W1)'):t('无几何分支（同预算纯 RGB 续训对照）','No geometry branch (Matched-budget RGB control)')}
    sub={mode===0?t('确定冻结视觉端最佳第 5 轮权重','Establishes epoch-5 checkpoint W1'):t('隔离“多训 4 轮”本身带来的 0.33 pp 误差下降','Isolates the −0.33 pp gain from +4 epochs of continued training')}
    info={mode===0?t('第 6 组仅靠单张 RGB 训练 8 轮（第 5 轮验证最优），测试 PMAE 23.8396%，总重量 MAE 30.324 g，作为后续所有路线的共同初始化起点 W1。','Group 6 trains on RGB only (best epoch 5, test PMAE 23.8396%), serving as shared warm-start checkpoint W1.'):t('从第 6 组第 5 轮出发，按第 9–11 组完全相同的批次（4×2）与学习率再训 4 轮纯 RGB（测试 PMAE 23.5125%），用于严格剥离额外训练轮数的收益。','Continues training W1 for 4 pure-RGB epochs under identical hyperparameters (test PMAE 23.5125%) to control for extra training steps.')}/>
  </>}

  {/* Panel 2: Sequence & QLoRA LLM */}
  <Line d="M382 94 H432" tone="blue"/>
  <Tokens x={432} y={66} w={172} h={34} n={4} labels={['v₁','v₂','…','vₘ']} tone="blue"/>
  <Tokens x={614} y={66} w={132} h={34} n={3} labels={['p₁','…','p_end']} tone="purple"/>
  <Txt x={518} y={114} size={12} tone="blue">{t('合并视觉 Token (3584维)','Merged visual tokens')}</Txt>
  <Txt x={680} y={114} size={12} tone="purple">{t('整盘营养提示词','Plate prompt')}</Txt>

  {hasDepth&&<>
   <Line d="M384 332 H404 V154 H714" tone="orange"/>
   <OpNode x={726} y={154} r={12} symbol="+" tone="orange" info={t('将 DepthAdapter 输出的 3584 维几何向量精确残差加在最后一个提示词位置 prompt_position 的嵌入上。','Adds the 3584-D DepthAdapter vector onto the final prompt token embedding (prompt_position).')}/>
   <Line d="M726 100 V142" tone="purple"/>
   <Line d="M726 166 V206" tone="orange"/>
   <Txt x={570} y={154} size={12.5} bold tone="orange">{t('全局深度向量注入 p_end','Global depth added at p_end')}</Txt>
  </>}
  {!hasDepth&&<Line d="M718 100 V206" tone="purple"/>}
  <Line d="M518 100 V206" tone="blue"/>

  <Box x={432} y={206} w={384} h={168} tone="orange" title="Qwen2.5-VL-7B 解码器 (×28 层 · NF4 QLoRA)" sub={t('GQA + SwiGLU · 语言 LoRA r=16, α=32 (lr = 2e-5)','28L LLM · NF4 + LoRA r=16 on q/k/v/o & MLP')}
   info={t('7B 语言主干隐藏维度 3584，采用 4-bit NF4 双重量化加载，仅微调 28 层语言注意力与 MLP 的低秩适配器（有效批次 4×2=8）。','28-layer 3584-D LLM in 4-bit NF4 with r=16 LoRA adapters on all attention and MLP projections (effective batch 8).')}/>

  {/* Panel 3: Global Regression Head */}
  <Line d="M816 290 H872 V96" tone="orange"/>
  <Box x={872} y={56} w={300} h={68} tone="blue" title={t('提取末位隐状态  h_end ∈ ℝ³⁵⁸⁴','Final prompt hidden state  h_end ∈ ℝ³⁵⁸⁴')} sub={t('汇聚全盘视觉与全局几何特征','Aggregates full-plate visual & depth cues')}/>
  <Line d="M1022 124 V158" tone="orange"/>
  <Box x={872} y={158} w={300} h={84} tone="orange" title={t('整盘回归头  global_head','Trainable global_head')} sub="LayerNorm → Linear(3584,256) → GELU → Softplus(5)"
   info={t('输出经 Softplus 乘以训练集标准差保证严格非负；损失函数为五项各自除以训练标准差后的均方误差之和。','Softplus output scaled by training std ensures non-negativity; trained with standardized 5-target MSE.')}/>
  <Line d="M1022 242 V276" tone="teal"/>
  <Box x={872} y={276} w={300} h={98} tone={mode===3?'navy':'teal'}
   title={t('整盘五项营养预测  ŷ ∈ ℝ⁵','Five whole-plate predictions  ŷ ∈ ℝ⁵')}
   sub={[
    t('测试 PMAE 23.8396% · 重量 30.32 g','Test PMAE 23.8396% · Mass 30.32 g'),
    t('测试 PMAE 23.5125% · 续训第 3 轮最优','Test PMAE 23.5125% · Epoch 3 best'),
    t('测试 PMAE 23.4634% · 热量 50.16 kcal','Test PMAE 23.4634% · 50.16 kcal'),
    t('胜出 W2 · 测试 PMAE 23.4558% · 热量 50.01 kcal','Winner W2 · Test PMAE 23.4558% · 50.01 kcal')
   ][mode]}/>

  <Box x={6} y={414} w={1188} h={42} tone="gray" size={13.5}
   title={[
    t('起点基准：冻结 7B 视觉塔避免小样本过拟合，确立纯 RGB 基线 (23.8396%) 并提供后续各组共享起点权重 W1','Anchor baseline: freezing 7B vision avoids overfitting (23.8396% PMAE) and provides shared checkpoint W1'),
    t('严格对照：证明第 6→10 组的总提升 (−0.3838 pp) 中，约 −0.3271 pp 来自继续训练，−0.0566 pp 来自绝对深度特征','Controlled ablation: isolates −0.3271 pp from continued training vs. −0.0566 pp from metric depth'),
    t('相对深度局限：逐图 [p2, p98] 归一化抹除了跨图真实高低差，相比同预算纯 RGB 续训仅微降 0.0491 pp','Relative depth limitation: per-image [p2, p98] stretching erases cross-plate physical height scale (−0.0491 pp vs RGB+)'),
    t('W2 选型结论：DA3 绝对深度 + 固定训练集统计量取得全部回归组最低测试 PMAE (23.4558%)，作为第 12 组 Pi-Agent 的预测专家','W2 selection: DA3 metric depth with fixed training stats achieves lowest regressor test PMAE (23.4558%), serving as Pi-Agent expert')
   ][mode]}/>
 </>
}

function VolumeRoute11({en,photo}){
 const t=(a,b)=>en?b:a
 return <>
  <Panel x={6} y={6} w={424} h={408} tone="teal" title={t('①  SAM 前景 + DA3 盘面拟合体积积分','①  SAM mask + DA3 support-plane volume')} badge="cm³ Integration"/>
  <Panel x={444} y={6} w={406} h={408} tone="orange" title={t('②  Patch 局部体积对齐注入 + 28 层 QLoRA','②  Patch-aligned local volume + 28L QLoRA')} badge="Token-level +"/>
  <Panel x={864} y={6} w={330} h={408} tone="orange" title={t('③  总体积线性旁路 + 整盘回归头','③  Total-volume bypass + global head')} badge="Val Best 26.28%"/>

  <Photo x={22} y={54} w={96} h={74} src={photo} label="640×480 RGB"/>
  <Line d="M118 76 H146" tone="blue"/>
  <Box x={146} y={48} w={266} h={56} tone="blue" size={14} title="Qwen2.5-VL-7B 视觉塔 + Merger (冻结)" sub={t('输出 H_m × W_m 个合并视觉 Token','Outputs H_m × W_m merged visual tokens')}/>

  <Line d="M70 144 V178 H92" tone="teal"/>
  <Line d="M70 178 V256 H92" tone="teal"/>
  <Box x={92} y={150} w={150} h={56} tone="teal" size={13.5} title="SAM ViT-H 前景掩码" sub={t('160×120 食物轮廓 M','160×120 food mask M')}
   info={t('复用 16 点提示筛选的 SAM ViT-H 食物前景掩码，剔除餐盘边缘、桌面与背景像素。','Uses 16-point prompted SAM ViT-H foreground masks to isolate food pixels from plate rim and table.')}/>
  <Box x={92} y={226} w={150} h={58} tone="teal" size={13.5} title="DA3 Metric-Large" sub={t('米制三维反投影点云','Metric 3D point cloud')}
   info={t('将 480×640 米制预测深度按 4×4 区域均值对齐至 160×120（厘米单位），结合相机内参反投影为三维点云。','Downsamples metric depth to 160×120 in cm and backprojects 3D points using camera intrinsics.')}/>
  <Line d="M242 178 H262 V204" tone="teal"/>
  <Line d="M242 255 H262 V226" tone="teal"/>
  <Box x={256} y={154} w={158} h={128} tone="teal" size={13.5} title={t('RANSAC 支撑面积分','RANSAC plane & integral')} sub="v = max(n·p+d, 0)·ΔA"
   info={t('在掩码外围环形邻域采样盘面支撑点，64 次 RANSAC（阈值 0.4 cm）拟合餐盘平面；累加前景高出盘面的柱体高度乘投影面积得到逐像素 cm³ 体积。','Fits the plate support plane on surrounding ring pixels via RANSAC (0.4 cm threshold) and integrates height × projected footprint area in cm³.')}/>

  <Cube3D x={122} y={308} size={62} depth={15} cells={4} tone="teal" label="" sub=""
   info={t('按 Qwen 合并后的视觉网格 H_m × W_m 做精确重叠面积分摊求和（Sum-Pool），保证 Σ V_{r,c} ≡ V_total (cm³)，绝不归一化抹平尺度。','Exact area-weighted block sum-pooling onto Qwen’s H_m × W_m visual token grid so Σ V_{r,c} ≡ V_total in cm³.')}/>
  <Box x={208} y={306} w={206} h={86} tone="teal" size={13} title={t('网格分块积分 Sum-Pool','Exact patch sum-pooling')} sub="Σ V_{r,c} ≡ V_total (cm³)"
   info={t('分出两条物理量通路：① H_m×W_m 个局部块体积 V_{r,c} 对齐每个视觉 Token；② 整盘总体积 V_total 直连最终回归头。','Produces two physical streams: per-patch local volumes V_{r,c} (cm³) and scalar whole-plate volume V_total (cm³).')}/>
  <Line d="M335 282 V306" tone="teal"/>

  {/* Panel 2: Token-level local volume injection */}
  <Line d="M412 76 H466" tone="blue"/>
  <Tokens x={466} y={58} w={224} h={34} n={5} labels={['v₁,₁','v₁,₂','…','v_{r,c}','v_M']} tone="blue"/>
  <Line d="M414 334 H498 V192" tone="orange"/>
  <Box x={466} y={132} w={248} h={60} tone="orange" size={13.5} title={t('局部体积投影  volume_mlp','Local volume MLP (1→64→3584)')} sub={t('末层零初始化 · 逐 Patch 对齐','Zero-init · Per-patch residual')}
   info={t('将每个视觉块对应的真实局部体积 V_{r,c} (cm³) 映射为 3584 维向量，逐位置加在对应的视觉 Token 上，保留空间哪块更厚的二维分布。','Maps each patch’s cm³ volume V_{r,c} to 3584-D and adds it directly to the corresponding visual patch token.')}/>
  <OpNode x={744} y={75} r={12} symbol="+" tone="orange" info={t('逐位置融合：每个视觉 Token 同时携带 RGB 外观与该网格块的 cm³ 局部体积。','Element-wise token addition: each visual token carries both RGB appearance and local cm³ volume.')}/>
  <Line d="M690 75 H732" tone="blue"/>
  <Line d="M714 162 H744 V87" tone="orange"/>
  <Line d="M756 75 H784 V224" tone="orange"/>

  <Box x={466} y={224} w={364} h={160} tone="orange" title="Qwen2.5-VL-7B 解码器 (×28 层 · NF4 QLoRA)" sub={t('视觉 Token 含局部体积 + 整盘提示词 → h_end','Spatially volume-aware tokens → h_end')}
   info={t('从第 6 组 W1 权重续训 4 轮：验证集五项平均 PMAE 在所有重跑组中最低（26.2773%）。','Warm-started from W1 for 4 epochs; achieves the lowest validation mean PMAE (26.2773%) among all groups.')}/>

  {/* Panel 3: Total volume linear bypass */}
  <Line d="M830 304 H884 V116" tone="orange"/>
  <Box x={884} y={66} w={290} h={78} tone="orange" title={t('语义回归主干  global_head(h_end)','Semantic global_head(h_end)')} sub="LayerNorm → MLP(3584→256→5)"/>
  <Line d="M414 372 H952 V246" tone="teal"/>
  <Box x={884} y={182} w={290} h={64} tone="orange" title={t('总体积线性旁路  total_head(V_total)','Direct volume bypass  Linear(1 → 5)')} sub={t('绕开 LLM 内部 RMSNorm 幅值压缩','Bypasses LLM RMSNorm scale compression')}
   info={t('关键设计：Transformer 每层 RMSNorm 会削弱绝对幅值，因此将整盘总体积 V_total (cm³) 通过零初始化无偏置线性层直接加到回归 logits 上。','Crucial bypass: directly adds Linear(V_total) to pre-Softplus logits so LLM RMSNorm layers cannot wash out absolute volume scale.')}/>
  <Line d="M1029 144 V268" tone="orange"/>
  <Line d="M1029 246 V268" tone="teal"/>
  <OpNode x={1029} y={280} r={13} symbol="+" tone="orange"/>
  <Line d="M1029 293 V316" tone="teal"/>
  <Box x={884} y={316} w={290} h={78} tone="teal" title={t('Softplus × σ_train → 五项整盘预测','Softplus × σ_train → 5 plate totals')} sub={t('验证 PMAE 26.2773% (最优) · 测试 23.5331%','Val PMAE 26.2773% (best) · Test 23.5331%')}/>

  <Box x={6} y={426} w={1188} h={42} tone="gray" size={13.5} title={t('对比第 10 组：第 11 组将体积显式编码进网络并在验证集夺冠 (26.28%)，但黑盒回归仍不感知具体食材密度——启发第 12 组改用 Pi-Agent 白盒查表融合','vs. Group 10: explicit spatial volume wins on validation (26.28%) but still lacks per-food density lookup, motivating Group 12 Pi-Agent')}/>
 </>
}

export default function DepthFigure({en,initialMode=3}){
 const [mode,setMode]=useState(initialMode)
 const t=(a,b)=>en?b:a
 const photo=window.DEMO_DATA.dishes[1].image
 const titles=[
  [t('任务三 · 第 6 组：Qwen2.5-VL-7B 纯 RGB 冻结视觉基线 (W1)','Task 3 · Group 6: Qwen2.5-VL-7B Pure RGB Frozen-Vision Baseline (W1)'),t('冻结 32 层 ViT 与 Merger，仅训练 28 层语言 QLoRA 与整盘五项回归头','Freezes 32-layer ViT & Merger; trains 28-layer LLM QLoRA and 5-target global regression head')],
  [t('任务三 · 纯 RGB 续训对照 (rgb-extra)：控制额外训练预算','Task 3 · Continued Pure-RGB Control (rgb-extra)'),t('从第 6 组第 5 轮出发按相同 4 轮预算续训纯 RGB，严格剥离多训轮数的收益','Continues training W1 for 4 pure-RGB epochs to isolate training-budget effects from geometry')],
  [t('任务三 · 第 9 组：相对深度全局向量注入','Task 3 · Group 9: Per-Image Normalized Relative Depth Injection'),t('V2 Small 预测深度经逐图 [p2, p98] 归一化后，由 DepthAdapter 注入提示词末位','Depth Anything V2 Small [p2, p98] normalized depth projected into final prompt position')],
  [t('任务三 · 第 10 组：DA3 绝对深度全局注入（胜出回归专家 W2）','Task 3 · Group 10: DA3 Metric Depth Global Injection (Selected Expert W2)'),t('领域微调 DA3 米制深度按训练集固定统计量标准化，保留跨餐盘真实物理高度尺度','Domain-tuned DA3 metric depth standardized by fixed training stats, preserving cross-plate physical scale')],
  [t('任务三 · 第 11 组：SAM 前景 + 盘面空间体积双路融合','Task 3 · Group 11: SAM Foreground + Support-Plane Spatial Volume Fusion'),t('RANSAC 拟合盘面换算 cm³ 体积，同时按视觉网格逐 Token 注入并将总体积旁路直连回归头','Integrates cm³ volume above RANSAC plate plane, injecting per-patch local volumes plus a total-volume head bypass')]
 ]
 const deltas=[
  t('7B 起点基线：测试平均 PMAE 23.8396%（重量 MAE 30.324 g），比微调视觉端（第 7 组 24.3234%）低 0.4838 pp，选为共同起点 W1。','7B baseline: 23.8396% test PMAE, outperforming visual fine-tuning (24.3234%) by 0.48 pp; chosen as shared checkpoint W1.'),
  t('同预算控制组：相比第 6 组降低 0.3271 pp（至 23.5125%），作为衡量第 9、10、11 组几何特征净增益的严格标尺。','Matched-budget control: drops 0.3271 pp from W1 to 23.5125%, serving as the strict yardstick for net geometric gains.'),
  t('相比纯 RGB 续训：引入单目相对深度再降 0.0491 pp（测试 23.4634%），但逐图分位拉伸丢失了绝对厚度尺度。','vs. RGB+ control: adds −0.0491 pp (test 23.4634%), though per-image percentile stretching discards absolute height scale.'),
  t('相比第 9 组与纯 RGB 续训：DA3 米制深度（前景误差 4.09 mm）+ 固定统计量标准化取得最低测试 PMAE 23.4558%，定为第 12 组专家 W2。','vs. G9 & RGB+: DA3 metric depth (4.09 mm height MAE) + fixed training stats achieves lowest regressor test PMAE (23.4558%), selected as W2.'),
  t('相比第 10 组全局单向量注入：显式拆分“逐 Patch 局部 cm³ 体积 + 总体积旁路”，验证集 PMAE 最低（26.2773%），测试集 23.5331%。','vs. G10 1-token global depth: splits cm³ volume into patch-aligned tokens + linear head bypass; best on validation (26.2773%), 23.5331% on test.')
 ]
 return <Figure {...{en,mode}} onMode={setMode}
  modes={[t('第 6 组 · 纯 RGB','G6 · RGB'),t('纯 RGB 续训','RGB+ Control'),t('第 9 组 · 相对深度','G9 · Rel Depth'),t('第 10 组 · 绝对深度 W2','G10 · Metric W2'),t('第 11 组 · 空间体积','G11 · Spatial Vol')]}
  title={titles[mode][0]} subtitle={titles[mode][1]} delta={deltas[mode]}
  height={mode===4?478:466}
  legend={[['blue',t('冻结视觉 / 文本','Frozen vision/text')],['teal',t('几何 / 物理量测量','Metric geometry / cm³')],['orange',t('可训练适配器与回归头','Trainable adapters & head')],['purple',t('提示词序列','Prompt tokens')]]}
  intro={t('切换上方五个按钮可对比 7B 各组的几何注入位置与归一化方式；点击“并排对比”可同屏对照第 10 组全局绝对深度 (W2) 与第 11 组空间体积双路融合。','Switch tabs to compare where and how geometry enters the 7B backbone, or toggle Compare for Group 10 (W2) vs. Group 11 (Volume).')}>
  {mode===4?<VolumeRoute11 en={en} photo={photo}/>:<GlobalRoutes en={en} photo={photo} mode={mode}/>}
 </Figure>
}
