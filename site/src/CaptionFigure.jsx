import React,{useState} from 'react'
import {Figure,Panel,Box,Trapezoid,Cube3D,OpNode,Pill,Line,Txt,Photo,Tokens} from './FigureKit.jsx'

function Route1({en,photo}){
 const t=(a,b)=>en?b:a
 const ins=['<bos>','a','bowl','of','ramen']
 const outs=['a','bowl','of','ramen','<eos>']
 return <>
  <Panel x={8} y={8} w={422} h={340} tone="blue" title={t('①  全局视觉编码（无空间网格）','①  Global CNN encoding')} badge={t('冻结主干','Frozen CNN')}/>
  <Panel x={450} y={8} w={742} h={340} tone="orange" title={t('②  GRU 循环解码（逐步单向量传递）','②  GRU recurrent decoding')} badge={t('可训练解码器','Trainable')}/>
  <Photo x={26} y={96} w={118} h={94} src={photo} label={t('食物图像','Food image')}/>
  <Line d="M144 143 H172" tone="blue"/>
  <Trapezoid x={172} y={88} w={112} h={110} inset={20} tone="blue" title="ResNet-101" sub={t('卷积主干·冻结','Frozen CNN')}
   info={t('使用 ImageNet 预训练 ResNet-101 提取高层语义特征，最后经过全局平均池化压成单个 2048 维向量。','Pretrained ResNet-101 extracts semantic features, compressed into a single 2048-D vector via global average pooling.')}/>
  <Line d="M284 143 H312" tone="blue"/>
  <Box x={312} y={102} w={102} h={82} tone="orange" title={t('全局池化+投影','GAP + Linear')} sub="2048 → h₀"
   info={t('可训练线性层将 2048 维全局特征映射为 GRU 初始隐状态 h₀；整幅图的空间位置信息在此步被压缩消除。','A trainable linear layer maps the 2048-D pooled vector into initial hidden state h₀, discarding 2D spatial layout.')}/>
  <Txt x={278} y={268} size={13} tone="gray">{t('局限：整盘多食材压成单一向量 h₀，长句后半段视觉记忆易衰减','Bottleneck: whole plate compressed into one vector h₀; visual details decay over steps')}</Txt>

  <Line d="M414 143 H486" tone="orange"/>
  {ins.map((w,i)=>{
   const x=486+i*136
   return <React.Fragment key={w}>
    <Box x={x} y={114} w={88} h={58} tone="orange" title={'GRU t='+(i+1)} sub={'h_'+(i+1)}
     info={t('第 '+(i+1)+' 步 GRU 单元：仅接收上一步隐状态 h_'+i+' 与当前输入词嵌入，无空间区域重聚焦能力。','Step '+(i+1)+' GRU cell: updates hidden state from h_'+i+' and current word embedding without spatial re-attending.')}/>
    {i<4&&<Line d={`M${x+88} 143 H${x+136}`} tone="orange"/>}
    <Line d={`M${x+44} 114 V74`} tone="gray"/>
    <Pill x={x+10} y={46} w={68} h={26} text={outs[i]} tone={i===4?'teal':'gray'}/>
    <Box x={x+12} y={226} w={64} h={44} tone="purple" size={14} title={'y_'+(i+1)} sub={w}
     info={t('词嵌入层将输入 token "'+w+'" 映射为稠密向量送入当前步 GRU。','Word embedding maps input token "'+w+'" into the GRU step.')}/>
    <Line d={`M${x+44} 226 V172`} tone="purple"/>
   </React.Fragment>
  })}
  <Box x={8} y={362} w={1184} h={42} tone="gray" size={14} title={t('训练目标：逐词交叉熵损失  L_CE = −Σ log P(y_t | y_<t, I)   ·   推理：贪心 / Beam Search','Objective: token-level cross-entropy  L_CE = −Σ log P(y_t | y_<t, I)')}/>
 </>
}

function Route2({en,photo}){
 const t=(a,b)=>en?b:a
 const words=['<bos>','a','bowl','of']
 const outs=['a','bowl','of','noodles']
 return <>
  <Panel x={8} y={8} w={514} h={340} tone="blue" title={t('①  7×7 空间网格与自注意力编码','①  7×7 spatial grid & self-attention')} badge="49 Regions"/>
  <Panel x={540} y={8} w={652} h={340} tone="orange" title={t('②  动态空间注意力 + GRU 解码','②  Dynamic spatial attention + GRU')} badge={t('逐步聚焦区域','Spatial focus')}/>
  <Photo x={24} y={108} w={106} h={86} src={photo} label={t('食物图像','Food image')}/>
  <Line d="M130 151 H154" tone="blue"/>
  <Trapezoid x={154} y={96} w={96} h={110} inset={18} tone="blue" title="ResNet-101" sub={t('去池化层','No GAP')}
   info={t('去掉全局池化，保留 conv5_x 输出的 7×7×2048 空间网格特征，对应画面 49 个局部区域。','Removes global pooling to preserve 7×7×2048 spatial grid features (49 image regions).')}/>
  <Line d="M250 151 H272" tone="blue"/>
  <Cube3D x={274} y={114} size={70} depth={16} cells={4} tone="blue" label={t('7×7 网格','7×7 grid')} sub="49 × d"
   info={t('49 个空间网格位置经 1×1 投影并叠加二维位置编码。','49 spatial grid locations projected to model dimension d with 2D positional encoding.')}/>
  <Line d="M362 151 H386" tone="orange"/>
  <Box x={386} y={92} w={120} h={118} tone="orange" title={t('自注意力编码','Self-Attention')} sub={t('区域上下文交互','49×49 context')}
   info={t('网格区域之间通过多头自注意力建模餐盘内不同食材的共现与空间关系，输出记忆矩阵 V ∈ ℝ^{49×d}。','Multi-head self-attention models inter-region relations across the 49 grid cells, outputting visual memory V.')}/>

  <Line d="M506 122 H1156" tone="orange" arrow={false}/>
  <Txt x={838} y={106} size={12.5} tone="orange">{t('视觉区域记忆 V (49 个网格) → 每步按隐状态计算空间注意力权重 α_t','Visual grid memory V (49 cells) → per-step spatial attention weights α_t')}</Txt>

  {words.map((w,i)=>{
   const x=572+i*148
   return <React.Fragment key={w}>
    <Line d={`M${x+48} 122 V146`} tone="orange"/>
    <Box x={x+6} y={146} w={84} h={36} tone="teal" size={13} title={`Attn α_${i+1}`}
     info={t('Bahdanau / 加性空间注意力：根据上一步隐状态对 49 个网格打分加权求和，得到当前词关注的局部视觉上下文 c_'+(i+1)+'。','Spatial attention scores 49 grid cells using previous hidden state to form focused context vector c_'+(i+1)+'.')}/>
    <Line d={`M${x+48} 182 V204`} tone="teal"/>
    <Box x={x} y={204} w={96} h={52} tone="orange" size={14.5} title={'GRU t='+(i+1)} sub={outs[i]}
     info={t('拼接当前词嵌入与局部视觉上下文 c_'+(i+1)+' 更新 GRU，预测下一个词 "'+outs[i]+'"。','Concatenates word embedding and attended visual context c_'+(i+1)+' to predict "'+outs[i]+'".')}/>
    {i<3&&<Line d={`M${x+96} 230 H${x+148}`} tone="orange"/>}
    <Box x={x+18} y={284} w={60} h={38} tone="purple" size={13} title={w}/>
    <Line d={`M${x+48} 284 V256`} tone="purple"/>
    <Pill x={x+14} y={54} w={68} h={24} text={outs[i]} tone="gray"/>
    <Line d={`M${x+48} 146 V78`} tone="gray" dashed/>
   </React.Fragment>
  })}
  <Box x={8} y={362} w={1184} h={42} tone="gray" size={14} title={t('相比路线一：保留 49 个空间区域并逐步动态对齐，但循环结构仍无法并行训练且长程依赖受限','vs. Route 1: preserves 49 spatial regions with step-wise attention, yet recurrent GRU still limits parallelism & long-range context')}/>
 </>
}

function Route3({en,photo}){
 const t=(a,b)=>en?b:a
 const [focus,setFocus]=useState(2) // default index 2 => 3rd token slot (y3 -> D3), matching Reference Image 3!
 const yIn=['<bos>','a','bowl','of','noodles','.']
 const yOut=['a','bowl','of','noodles','.','<eos>']
 const xs=[586,688,790,892,994,1096]
 const targetX=xs[focus]+28
 return <>
  <Panel x={8} y={8} w={534} h={376} tone="blue" title={t('①  CNN 网格特征与 Transformer 编码器','①  CNN grid & Transformer encoder')} badge="49 Grid Tokens"/>
  <Panel x={556} y={8} w={636} h={376} tone="teal" title={t('②  Transformer 解码器（点选下方任一词位查看因果掩码连线）','②  Transformer decoder (click any token slot to inspect causal mask)')} badge={t('因果掩码 + 交叉注意力','Causal + Cross-Attn')}/>

  <Photo x={24} y={134} w={106} h={88} src={photo} label={t('食物图像','Food image')}/>
  <Line d="M130 178 H152" tone="gray"/>
  <Trapezoid x={152} y={116} w={88} h={124} inset={18} tone="blue" title="ResNet-101" sub={t('CNN 编码器','CNN encoder')}
   info={t('冻结 ResNet-101 提取 7×7 空间网格特征图，保留局部食材外观与空间方位。','Frozen ResNet-101 extracts a 7×7 spatial feature map preserving local ingredient appearance and layout.')}/>
  <Line d="M240 178 H262" tone="gray"/>
  <Cube3D x={264} y={142} size={68} depth={16} cells={4} tone="blue" label={t('7×7 网格特征','7×7 grid')} sub="49 × 2048"
   info={t('7×7 共 49 个空间网格位置，线性投影至模型维度并加入空间位置编码。','7×7 = 49 spatial grid features projected to model dimension with positional encoding.')}/>
  <Line d="M350 178 H372" tone="gray"/>

  <Box x={372} y={114} w={102} h={128} tone="blue" title="" info={t('Transformer 编码器层：通过多头自注意力、前馈网络（FFN）与残差层归一化，让 49 个网格位置充分交换全局上下文。','Transformer encoder stack: multi-head self-attention, FFN and residual LayerNorm contextualize all 49 grid tokens.')}>
   <rect x={381} y={124} width={84} height={28} rx={5} fill="var(--paper)" stroke="var(--fig-blue-line)"/>
   <Txt x={423} y={138} size={12.5} bold tone="blue">{t('自注意力','Self-Attn')}</Txt>
   <rect x={381} y={162} width={84} height={28} rx={5} fill="var(--paper)" stroke="var(--fig-blue-line)"/>
   <Txt x={423} y={176} size={12.5} bold tone="blue">{t('前馈网络','FFN')}</Txt>
   <rect x={381} y={200} width={84} height={28} rx={5} fill="var(--paper)" stroke="var(--fig-blue-line)"/>
   <Txt x={423} y={214} size={12.5} bold tone="blue">{t('残差归一化','Add & Norm')}</Txt>
  </Box>
  <Txt x={423} y={261} size={12.5} tone="blue">{t('49 个网格位置','49 grid positions')}</Txt>
  <Line d="M474 178 H492" tone="gray"/>
  <Cube3D x={494} y={142} size={38} depth={12} cells={3} tone="navy" label="" sub=""
   info={t('编码后的视觉记忆张量 K, V ∈ ℝ^{49×d}，并行广播给解码器的每一个词位做交叉注意力。','Encoded visual memory K, V ∈ ℝ^{49×d}, broadcast to every decoder token step via cross-attention.')}/>
  <Txt x={516} y={204} size={12} bold tone="gray">{t('编码后网格','Memory K,V')}</Txt>

  {/* Top orange visual cross-attention bus (matching Reference Image 3) */}
  <Line d="M518 130 V82 H1164" tone="orange" arrow={false} width={2}/>
  <Txt x={856} y={65} size={13} bold tone="orange">{t('视觉记忆 K、V → 每个词位的交叉注意力','Visual memory K, V → cross-attention at every token position')}</Txt>

  {xs.map((x,i)=>{
   const cx=x+28
   const isTarget=i===focus
   const inPast=i<=focus
   return <React.Fragment key={i}>
    <Line d={`M${cx} 82 V152`} tone="orange" width={isTarget?2.3:1.6}/>
    <Txt x={cx} y={114} size={14} bold={isTarget} tone={isTarget?'blue':'gray'}>{yOut[i]}</Txt>
    <Line d={`M${cx} 152 V128`} tone="gray"/>
    <Box x={x} y={152} w={56} h={50} tone={isTarget?'navy':'teal'} active={isTarget} title="D" sub={'t='+(i+1)}
     onSelect={()=>setFocus(i)}
     info={t(`第 ${i+1} 个词位解码块：仅允许关注历史输入 y₁…y_${i+1}（蓝线因果掩码，屏蔽未来词），同时通过橙线交叉注意力读取全部 49 个视觉网格记忆，输出 "${yOut[i]}"。`,`Token slot ${i+1}: attends only to prefix tokens y₁…y_${i+1} (blue causal mask) plus all 49 visual memory cells (orange cross-attention) to predict "${yOut[i]}".`)}/>
    <Line d={`M${cx} 244 V202`} tone={inPast?'blue':'gray'} width={inPast?2:1.4}/>
    <Box x={x+7} y={244} w={42} h={52} tone={inPast?'purple':'gray'} active={isTarget} title={'y'+(i+1)} sub=""
     onSelect={()=>setFocus(i)}
     info={t(`点击切换因果注意力观察点：输入 token y_${i+1} = "${yIn[i]}"（含正弦位置编码）。`,`Click to inspect causal mask at step ${i+1}: input token y_${i+1} = "${yIn[i]}" + positional encoding.`)}/>
    <Txt x={cx} y={313} size={13.5} bold={inPast} tone={inPast?'blue':'gray'}>{yIn[i]}</Txt>
   </React.Fragment>
  })}

  {/* Interactive blue causal self-attention fan-in lines (matching Reference Image 3!) */}
  {xs.slice(0,focus+1).map((x,i)=>{
   const sx=x+49
   const busY=342
   return <path key={'c'+i} d={`M${sx} 270 H${sx+8} V${busY} H${targetX-34}`} fill="none" stroke="var(--fig-blue-line)" strokeWidth="1.9" strokeLinejoin="round"/>
  })}
  <Line d={`M${targetX-34} 342 V177 H${xs[focus]}`} tone="blue" width={2.2}/>
  <Txt x={868} y={364} size={13} bold tone="blue">
   {t(`蓝线示意历史词 y₁…y_${focus+1} 经因果自注意力进入第 ${focus+1} 个词位（点击任一 y_k 或 D 切换词位）`,`Blue lines: prefix tokens y₁…y_${focus+1} enter position ${focus+1} via causal self-attention (click any token to switch)`)}
  </Txt>
 </>
}

function Route4({en,photo}){
 const t=(a,b)=>en?b:a
 return <>
  <Panel x={8} y={8} w={336} h={356} tone="blue" title={t('①  冻结 ViT-B/16 Patch 编码','①  Frozen ViT-B/16 patches')} badge="196 × 768"/>
  <Panel x={360} y={8} w={348} h={356} tone="orange" title={t('②  Optuna 搜索最优监督基座 (E4)','②  Optuna-tuned decoder (E4)')} badge="20 Trials · TPE"/>
  <Panel x={724} y={8} w={468} h={356} tone="teal" title={t('③  GRPO 组内相对策略优化 (E5 / E6)','③  GRPO policy optimization (E5 / E6)')} badge="G = 4 Rollouts"/>

  <Photo x={24} y={62} w={116} h={90} src={photo} label="224 × 224 RGB"/>
  <Line d="M140 107 H166" tone="blue"/>
  <Box x={166} y={58} w={158} h={98} tone="blue" title="ViT-B / 16" sub={t('12 层视觉编码器 · 冻结','12-layer ViT · Frozen')}
   info={t('图像切分为 14×14 = 196 个 16×16 Patch，提取全精度 196×768 视觉特征并离线缓存，保证所有超参搜索与强化学习共享严格一致的视觉表征。','Splits image into 14×14 = 196 patches of 16×16, caching 196×768 frozen features for controlled Optuna & GRPO comparisons.')}/>
  <Line d="M245 156 V196" tone="blue"/>
  <Tokens x={46} y={196} w={258} h={30} n={7} labels={['p₁','p₂','p₃','…','p₁₉₄','p₁₉₅','p₁₉₆']} tone="blue"/>
  <Line d="M175 226 V262" tone="orange"/>
  <Box x={46} y={262} w={258} h={74} tone="orange" title={t('可训练线性投影层','Trainable visual projection')} sub={t('768 → d_model · E4 训练 / GRPO 冻结','Trained in E4 · Frozen during GRPO')}
   info={t('监督阶段（E1/E4）与解码器联合训练；进入 GRPO 阶段（E2/E3/E5/E6）后冻结视觉投影，仅优化文本解码器策略 π_θ。','Trained jointly with the decoder in supervised E1/E4, then frozen during GRPO so policy updates focus purely on language generation.')}/>

  <Line d="M304 299 H382 V112" tone="orange"/>
  <Box x={382} y={56} w={304} h={112} tone="orange" title={t('Optuna 最优 Transformer 解码器','Optuna best Transformer decoder')} sub={t('3 层 · 8 头 · FFN 1024 · Dropout 0.3','3 layers · 8 heads · FFN 1024 · drop 0.3')}
   info={t('TPE 搜索 20 组（10 组完成 + 10 组中位数剪枝），Trial 15 第 9 轮最优：lr=3.743e-4, weight_decay=1e-3, label_smoothing=0.05，测试 CIDEr-D 从 E1 的 44.03 升至 49.49。','Selected from 20 TPE trials (Trial 15, epoch 9): lr=3.743e-4, wd=1e-3, label smoothing=0.05. Lifts test CIDEr-D from 44.03 (E1) to 49.49 (E4).')}/>
  <Line d="M534 168 V204" tone="blue" dashed/>
  <Box x={382} y={204} w={304} h={64} tone="blue" dashed title={t('冻结参考策略  π_ref (E4 权重)','Frozen reference policy  π_ref (E4)')} sub={t('提供逐 token KL 散度锚点 (β = 0.02)','KL divergence anchor (β = 0.02)')}
   info={t('保留一份冻结的 E4 解码器计算 KL(π_θ || π_ref)，防止策略为刷单一指标而退化出语法崩坏或死循环重复词。','Frozen copy of E4 penalizes KL(π_θ || π_ref) with β=0.02 to prevent reward hacking and grammatical collapse.')}/>
  <Box x={382} y={284} w={304} h={60} tone="gray" size={14} title={t('阶段一：交叉熵监督  E1 (44.03) → E4 (49.49)','Stage 1: Supervised CE  E1 (44.03) → E4 (49.49)')} sub={t('按完整验证集生成 CIDEr-D 选模','Selected by validation generation CIDEr-D')}/>

  <Line d="M686 112 H748" tone="teal"/>
  <Box x={748} y={56} w={196} h={92} tone="teal" title={t('同图在线采样 G = 4 句','Sample G = 4 captions')} sub="c₁, c₂, c₃, c₄ ~ π_θ(·|I)"
   info={t('无需单独训练 Critic 价值网络：每张训练图按温度 1.0 独立采样 4 条候选描述，最长 30 token。','Critic-free rollout: samples 4 candidate captions per training image at temperature 1.0 (max 30 tokens).')}/>
  <Line d="M944 102 H972" tone="teal"/>
  <Box x={972} y={50} w={200} h={104} tone="purple" title={t('奖励函数打分 R_i','Reward scoring R_i')} sub={t('E5: 纯 CIDEr-D (68.93)','E5: CIDEr-D · E6: Composite')}
   info={t('E5 使用单句 CIDEr-D（测试 CIDEr-D 最高 68.93）；E6 使用综合奖励 CIDEr-D + 0.5·菜名命中 + 0.5·细节词F1 − 0.5·三词重复率（SPICE 最高 17.97，重复率从 21.02% 降至 15.43%）。','E5 optimizes CIDEr-D (best CIDEr-D 68.93). E6 adds +0.5·category +0.5·detail_F1 −0.5·trigram_repeat (best SPICE 17.97, repetition cut to 15.43%).')}/>
  <Line d="M1072 154 V192" tone="purple"/>
  <Box x={748} y={192} w={424} h={66} tone="teal" title={t('组内标准化相对优势  Â_i = (R_i − mean(R)) / (std(R) + 10⁻⁴)','Group-normalized advantage  Â_i = (R_i − μ_R) / (σ_R + 10⁻⁴)')} sub={t('同一张图的 4 条候选互相对比，高分句正激励、低分句负抑制','Intra-image baseline eliminates value-head variance')}/>
  <Line d="M960 258 V286" tone="orange"/>
  <Box x={748} y={286} w={424} h={60} tone="orange" title={t('GRPO 裁剪目标 + KL 约束反向更新 π_θ (clip=0.2, lr=1e-5)','Clipped GRPO objective − β·D_KL(π_θ || π_ref) → update π_θ')} sub={t('测试推理固定 Beam-5：CIDEr-D 相比 E4 提升 +19.45 分','Beam-5 test decoding: +19.45 CIDEr-D gain over E4')}/>
  <Line d="M686 236 H748" tone="blue" dashed/>
  <Line d="M748 316 H702 V140 H686" tone="orange" dashed/>

  <Box x={8} y={376} w={1184} h={42} tone="gray" size={13.5} title={t('对比结论：CNN→ViT 提升视觉表征；Optuna (E1→E4) 降重复并提基线 (+5.46)；GRPO 直接对齐序列指标 (E5 CIDEr-D 68.93)，综合奖励 E6 兼顾细节与低重复 (15.43%)','Takeaway: ViT + Optuna lifts CE baseline (+5.46 CIDEr-D); GRPO bridges exposure bias (+19.45 CIDEr-D), and composite reward E6 cuts repetition to 15.43%')}/>
 </>
}

export default function CaptionFigure({en,initialMode=2}){
 const [mode,setMode]=useState(initialMode)
 const t=(a,b)=>en?b:a
 const photo=window.DEMO_DATA.captions[0].image
 const titles=[
  [t('路线一 · CNN 全局特征 + GRU 循环解码','Route 1 · Global CNN + GRU'),t('ResNet-101 全局池化单向量初始化 GRU，结构最简但丢失空间网格','Global average pooled vector initializes a recurrent GRU decoder')],
  [t('路线二 · 7×7 空间网格 + 自注意力 + 动态注意力 GRU','Route 2 · 7×7 Grid + Self-Attention + Spatial Attention GRU'),t('保留 49 个局部视觉区域，每步解码动态重聚焦对应食材位置','49 spatial grid cells contextualized by self-attention and attended per step')],
  [t('路线三 · CNN 7×7 网格 + Transformer 并行因果解码','Route 3 · CNN 7×7 Grid + Causal Transformer Decoder'),t('编码后 3D 网格记忆广播至每个词位，因果掩码实现并行训练与长程交互','Encoded 49-cell visual memory broadcast via cross-attention to unrolled causal token slots')],
  [t('路线四 · ViT-B/16 + Optuna 超参优化 + GRPO 强化学习 (E1–E6)','Route 4 · ViT-B/16 + Optuna Tuning + GRPO RL (E1–E6)'),t('两阶段演进：TPE 搜索最优监督基座 (E4)，再用组内相对优势直接优化生成指标 (E5/E6)','Two-stage pipeline: Optuna TPE supervised tuning (E4) followed by critic-free GRPO (E5/E6)')]
 ]
 const deltas=[
  t('基线起点：整图压为单一向量 h₀，无局部区域重聚焦能力，长句描述易退化为高频模板词。','Baseline: whole image collapsed into a single h₀ vector without spatial region re-attending.'),
  t('相比路线一：去除全局池化保留 7×7=49 个网格区域，引入自注意力与逐步空间注意力 α_t。','vs. Route 1: keeps 7×7=49 grid regions with self-attention and step-wise spatial attention α_t.'),
  t('相比路线二：用全注意力 Transformer 解码器替代串行 GRU，视觉记忆 K/V 直通每个词位（点击图中 y₁–y₆ 可交互切换因果连线）。','vs. Route 2: replaces recurrent GRU with causal self-attention + cross-attention (click tokens y₁–y₆ to switch causal paths).'),
  t('相比交叉熵基线 E1 (44.03)：ViT 196 Patch + Optuna (E4: 49.49) + GRPO 序列级优化，E5 达 68.93 CIDEr-D，E6 综合奖励将重复率压至 15.43%。','vs. CE baseline E1 (44.03): Optuna E4 reaches 49.49, GRPO E5 hits 68.93 CIDEr-D, and composite-reward E6 cuts repetition to 15.43%.')
 ]
 return <Figure {...{en,mode}} onMode={setMode}
  modes={[t('路线一 · CNN+GRU','R1 · CNN+GRU'),t('路线二 · 网格注意力','R2 · Grid+Attn'),t('路线三 · Transformer','R3 · Transformer'),t('路线四 · ViT+GRPO','R4 · ViT+GRPO')]}
  title={titles[mode][0]} subtitle={titles[mode][1]} delta={deltas[mode]}
  height={mode===2?394:mode===3?426:412}
  legend={[['blue',t('冻结视觉权重','Frozen vision')],['orange',t('可训练参数','Trainable params')],['teal',t('注意力 / 采样计算','Attention / rollout')],['purple',t('词嵌入 / 奖励信号','Embeddings / reward')]]}
  intro={mode===2?t('点击右侧任意词位（y₁–y₆ 或蓝色 D 模块）可动态切换因果自注意力汇入路径；橙线表示 49 个视觉网格记忆向所有词位广播 K、V。','Click any token slot (y₁–y₆ or D) to dynamically switch the blue causal self-attention paths; orange bus broadcasts visual K, V.'):t('点选任意模块可查看具体维度、超参数与训练策略；点击右上角“并排对比”可同屏对照两条架构路线。','Click any block to inspect tensor shapes and hyperparameters, or toggle Compare for side-by-side inspection.')}>
  {mode===0?<Route1 en={en} photo={photo}/>:mode===1?<Route2 en={en} photo={photo}/>:mode===2?<Route3 en={en} photo={photo}/>:<Route4 en={en} photo={photo}/>}
 </Figure>
}
