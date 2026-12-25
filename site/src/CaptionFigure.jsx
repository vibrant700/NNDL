import React,{useState} from 'react'
import {Figure,Panel,Box,Trapezoid,Cube3D,Pill,Line,Txt,Photo,Tokens} from './FigureKit.jsx'

function Route1({en,photo}){
 const t=(a,b)=>en?b:a
 const ins=['<bos>','a','bowl','of','ramen']
 const outs=['a','bowl','of','ramen','<eos>']
 return <>
  <Panel x={8} y={8} w={424} h={340} title={t('①  全局视觉编码（无空间网格）','①  Global CNN encoding')} badge={t('冻结主干','Frozen CNN')}/>
  <Panel x={450} y={8} w={742} h={340} title={t('②  GRU 循环解码（单向量初始化）','②  GRU recurrent decoding')} badge={t('可训练解码器','Trainable')}/>
  <Photo x={24} y={96} w={114} h={90} src={photo} label={t('食物图像','Food image')}/>
  <Line d="M138 141 H166" tone="blue"/>
  <Trapezoid x={166} y={86} w={110} h={110} inset={20} tone="blue" title="ResNet-101" sub={t('卷积主干·冻结','Frozen CNN')}
   info={t('使用 ImageNet 预训练 ResNet-101 提取高层语义特征，最后经全局平均池化压成单个 2048 维向量。','Pretrained ResNet-101 extracts semantic features compressed into a single 2048-D vector via global average pooling.')}/>
  <Line d="M276 141 H304" tone="blue"/>
  <Box x={304} y={100} w={112} h={82} tone="orange" title={t('池化 + 投影','GAP + Linear')} sub="2048 → h_{0}"
   info={t('可训练线性层将 2048 维全局特征映射为 GRU 初始隐状态 h₀；整幅图的空间位置信息在此步被压缩消除。','A trainable linear layer maps the 2048-D pooled vector into initial hidden state h₀, discarding 2D spatial layout.')}/>

  <Line d="M416 141 H484" tone="orange"/>
  {ins.map((w,i)=>{
   const x=484+i*136
   return <React.Fragment key={w}>
    <Box x={x} y={112} w={92} h={58} tone="orange" title={`GRU (t=${i+1})`} sub={`h_{${i+1}}`}
     info={t('第 '+(i+1)+' 步 GRU 单元：仅接收上一步隐状态 h_'+i+' 与当前输入词嵌入，无空间区域重聚焦能力。','Step '+(i+1)+' GRU cell: updates hidden state from h_'+i+' and current word embedding without spatial re-attending.')}/>
    {i<4&&<Line d={`M${x+92} 141 H${x+136}`} tone="orange"/>}
    <Line d={`M${x+46} 112 V78`} tone="gray"/>
    <Pill x={x+10} y={48} w={72} h={28} text={outs[i]} tone={i===4?'navy':'gray'}/>
    <Box x={x+10} y={226} w={72} h={50} tone="gray" size={13.5} title={`y_{${i+1}}`} sub={w}
     info={t('词嵌入层将输入 token "'+w+'" 映射为稠密向量送入当前步 GRU。','Word embedding maps input token "'+w+'" into the GRU step.')}/>
    <Line d={`M${x+46} 226 V170`} tone="gray"/>
   </React.Fragment>
  })}
 </>
}

function Route2({en,photo}){
 const t=(a,b)=>en?b:a
 const words=['<bos>','a','bowl','of']
 const outs=['a','bowl','of','noodles']
 return <>
  <Panel x={8} y={8} w={512} h={340} title={t('①  7×7 空间网格与自注意力编码','①  7×7 spatial grid & self-attention')} badge="49 Regions"/>
  <Panel x={538} y={8} w={654} h={340} title={t('②  动态空间注意力 + GRU 解码','②  Dynamic spatial attention + GRU')} badge={t('逐步聚焦区域','Spatial focus')}/>
  <Photo x={24} y={114} w={102} h={84} src={photo} label={t('食物图像','Food image')}/>
  <Line d="M126 156 H150" tone="blue"/>
  <Trapezoid x={150} y={102} w={94} h={108} inset={18} tone="blue" title="ResNet-101" sub={t('去池化层','No GAP')}
   info={t('去掉全局池化，保留 conv5_x 输出的 7×7×2048 空间网格特征，对应画面 49 个局部区域。','Removes global pooling to preserve 7×7×2048 spatial grid features (49 image regions).')}/>
  <Line d="M244 156 H266" tone="blue"/>
  <Cube3D x={268} y={122} size={66} depth={15} cells={4} tone="blue" label={t('7×7 网格','7×7 grid')} sub="49 × d"
   info={t('49 个空间网格位置经 1×1 投影并叠加二维位置编码。','49 spatial grid locations projected to model dimension d with 2D positional encoding.')}/>
  <Line d="M352 156 H376" tone="blue"/>
  <Box x={376} y={98} w={128} h={116} tone="orange" title={t('自注意力编码','Self-Attention')} sub={t('49 区域上下文交互','49×49 context')}
   info={t('网格区域之间通过多头自注意力建模餐盘内不同食材的共现与空间关系，输出记忆矩阵 V ∈ ℝ^{49×d}。','Multi-head self-attention models inter-region relations across the 49 grid cells, outputting visual memory V.')}/>

  {/* Clean non-crossing visual memory bus along y=256 feeding Attn from below */}
  <Line d="M504 156 H528 V256 H1118" tone="teal" arrow={false}/>
  <Txt x={844} y={274} size={12.5} bold tone="teal">{'V ∈ ℝ^{49×d}'}</Txt>

  {words.map((w,i)=>{
   const x=568+i*152
   return <React.Fragment key={w}>
    <Pill x={x+14} y={48} w={76} h={28} text={outs[i]} tone="gray"/>
    <Line d={`M${x+52} 106 V76`} tone="gray"/>
    <Box x={x} y={106} w={104} h={52} tone="orange" size={14.5} title={`GRU (t=${i+1})`} sub={`h_{${i+1}}`}
     info={t('拼接当前词嵌入与局部视觉上下文 c_'+(i+1)+' 更新 GRU，预测下一个词 "'+outs[i]+'"。','Concatenates word embedding and attended visual context c_'+(i+1)+' to predict "'+outs[i]+'".')}/>
    {i<3&&<Line d={`M${x+104} 132 H${x+152}`} tone="orange"/>}
    <Line d={`M${x+52} 190 V158`} tone="teal"/>
    <Box x={x+8} y={190} w={88} h={38} tone="teal" size={13} title={`Attn α_{${i+1}}`}
     info={t('加性空间注意力：根据上一步隐状态对 49 个网格打分加权求和，得到当前词关注的局部视觉上下文 c_'+(i+1)+'。','Spatial attention scores 49 grid cells using previous hidden state to form focused context vector c_'+(i+1)+'.')}/>
    <Line d={`M${x+52} 256 V228`} tone="teal"/>
    <Box x={x+18} y={292} w={68} h={36} tone="gray" size={13} title={w}/>
    <Line d={`M${x+18} 310 H${x-10} V144 H${x}`} tone="gray"/>
   </React.Fragment>
  })}
 </>
}

function Route3({en,photo}){
 const t=(a,b)=>en?b:a
 const [focus,setFocus]=useState(2)
 const yIn=['<bos>','a','bowl','of','noodles','.']
 const yOut=['a','bowl','of','noodles','.','<eos>']
 const xs=[584,686,788,890,992,1094]
 const targetX=xs[focus]+30
 return <>
  <Panel x={8} y={8} w={536} h={386} title={t('①  CNN 网格特征与 Transformer 编码器','①  CNN grid & Transformer encoder')} badge="49 Grid Tokens"/>
  <Panel x={560} y={8} w={632} h={386} title={t('②  Transformer 解码器（点选词位切换因果掩码）','②  Transformer decoder (click slot to switch mask)')} badge={t('因果 + 交叉注意力','Causal + Cross-Attn')}/>

  <Photo x={22} y={138} w={102} h={84} src={photo} label={t('食物图像','Food image')}/>
  <Line d="M124 180 H146" tone="blue"/>
  <Trapezoid x={146} y={120} w={88} h={120} inset={18} tone="blue" title="ResNet-101" sub={t('冻结 CNN','Frozen CNN')}
   info={t('冻结 ResNet-101 提取 7×7 空间网格特征图，保留局部食材外观与空间方位。','Frozen ResNet-101 extracts a 7×7 spatial feature map preserving local ingredient appearance and layout.')}/>
  <Line d="M234 180 H256" tone="blue"/>
  <Cube3D x={258} y={146} size={64} depth={15} cells={4} tone="blue" label={t('7×7 网格','7×7 grid')} sub="49 × 2048"
   info={t('7×7 共 49 个空间网格位置，线性投影至模型维度并加入空间位置编码。','7×7 = 49 spatial grid features projected to model dimension with positional encoding.')}/>
  <Line d="M340 180 H362" tone="blue"/>

  <Box x={362} y={116} w={104} h={128} tone="orange" title="" info={t('Transformer 编码器层：通过多头自注意力、前馈网络（FFN）与残差层归一化，让 49 个网格位置充分交换全局上下文。','Transformer encoder stack: multi-head self-attention, FFN and residual LayerNorm contextualize all 49 grid tokens.')}>
   <rect x={371} y={126} width={86} height={28} rx={5} fill="var(--paper)" stroke="var(--fig-orange-line)"/>
   <Txt x={414} y={140} size={12.5} bold tone="orange">{t('自注意力','Self-Attn')}</Txt>
   <rect x={371} y={164} width={86} height={28} rx={5} fill="var(--paper)" stroke="var(--fig-orange-line)"/>
   <Txt x={414} y={178} size={12.5} bold tone="orange">{t('前馈网络','FFN')}</Txt>
   <rect x={371} y={202} width={86} height={28} rx={5} fill="var(--paper)" stroke="var(--fig-orange-line)"/>
   <Txt x={414} y={216} size={12.5} bold tone="orange">{t('残差归一化','Add & Norm')}</Txt>
  </Box>
  <Txt x={414} y={264} size={12.5} tone="gray">{t('49 个网格位置','49 grid positions')}</Txt>
  <Line d="M466 180 H486" tone="orange"/>
  <Cube3D x={488} y={150} size={34} depth={10} cells={3} tone="teal" label="" sub=""
   info={t('编码后的视觉记忆张量 K, V ∈ ℝ^{49×d}，并行广播给解码器的每一个词位做交叉注意力。','Encoded visual memory K, V ∈ ℝ^{49×d}, broadcast to every decoder token step via cross-attention.')}/>
  <Txt x={510} y={208} size={12} bold tone="teal">{t('记忆 K,V','Mem K,V')}</Txt>

  <Line d="M510 140 V74 H1110" tone="teal" arrow={false} width={2}/>
  <Txt x={866} y={58} size={12.5} bold tone="teal">{'K, V ∈ ℝ^{49×d}'}</Txt>

  {xs.map((x,i)=>{
   const cx=x+30
   const isTarget=i===focus
   const inPast=i<=focus
   return <React.Fragment key={i}>
    <Line d={`M${x+16} 74 V162`} tone="teal" width={isTarget?2.3:1.6}/>
    <Line d={`M${x+44} 162 V126`} tone="gray" width={isTarget?2:1.4}/>
    <Txt x={x+44} y={110} size={13.5} bold={isTarget} tone={isTarget?'navy':'gray'}>{yOut[i]}</Txt>
    <Box x={x} y={162} w={60} h={50} tone={isTarget?'navy':'orange'} active={isTarget} title="D" sub={'t='+(i+1)}
     onSelect={()=>setFocus(i)}
     info={t(`第 ${i+1} 个词位解码块：仅允许关注历史输入 y₁…y_${i+1}（蓝线因果掩码），同时通过青线交叉注意力读取 49 个视觉网格记忆，输出 "${yOut[i]}"。`,`Token slot ${i+1}: attends to prefix y₁…y_${i+1} (blue causal mask) plus 49 visual cells (teal cross-attention) to predict "${yOut[i]}".`)}/>
    <Line d={`M${cx} 252 V212`} tone={inPast?'blue':'gray'} width={inPast?2:1.4}/>
    <Box x={x+8} y={252} w={44} h={46} tone={inPast?'blue':'gray'} active={isTarget} title={`y_{${i+1}}`} sub=""
     onSelect={()=>setFocus(i)}
     info={t(`点击切换因果注意力观察点：输入 token y_${i+1} = "${yIn[i]}"（含正弦位置编码）。`,`Click to inspect causal mask at step ${i+1}: input token y_${i+1} = "${yIn[i]}".`)}/>
    <Txt x={cx} y={316} size={13} bold={inPast} tone={inPast?'blue':'gray'}>{yIn[i]}</Txt>
   </React.Fragment>
  })}

  {/* Clean causal fan-in bus at y=344 strictly below word labels (316) */}
  {xs.slice(0,focus+1).map((x,i)=>{
   const sx=x+52
   return <path key={'c'+i} d={`M${sx} 275 H${sx+8} V344 H${targetX-38}`} fill="none" stroke="var(--fig-blue-line)" strokeWidth="1.8" strokeLinejoin="round"/>
  })}
  <Line d={`M${targetX-38} 344 V187 H${xs[focus]}`} tone="blue" width={2.1}/>
  <Txt x={874} y={370} size={12.5} bold tone="blue">{`y_{1} … y_{${focus+1}} → D_{${focus+1}}`}</Txt>
 </>
}

function Route4({en,photo}){
 const t=(a,b)=>en?b:a
 return <>
  <Panel x={8} y={8} w={388} h={346} title={t('①  冻结 ViT-B/16 全局 Patch 编码','①  Frozen ViT-B/16 patch encoding')} badge="196 × 768"/>
  <Panel x={414} y={8} w={418} h={346} title={t('②  视觉投影 + Transformer 解码器','②  Projection + Transformer decoder')} badge={t('可训练解码端','Trainable')}/>
  <Panel x={850} y={8} w={342} h={346} title={t('③  交叉熵监督与 Beam-5 生成','③  Cross-entropy & Beam-5')} badge="Beam-5"/>

  <Photo x={24} y={64} w={114} h={90} src={photo} label="224 × 224 RGB"/>
  <Line d="M138 109 H164" tone="blue"/>
  <Box x={164} y={58} w={214} h={102} tone="blue" title="ViT-B / 16 (预训练冻结)" sub={t('14×14 = 196 个 16×16 Patch','12-layer Transformer · Frozen')}
   info={t('相比 CNN 7×7 局部感受野，ViT-B/16 自第一层起即通过全局自注意力建模菜肴整体摆盘与多食材关系，输出 196×768 视觉 token 序列。','Unlike ResNet’s 7×7 local receptive fields, ViT-B/16 models global dish composition across 196 patch tokens from layer 1.')}/>
  <Line d="M271 160 V202" tone="blue"/>
  <Tokens x={36} y={202} w={338} h={32} n={7} labels={['p_{1}','p_{2}','p_{3}','…','p_{194}','p_{195}','p_{196}']} tone="blue"/>
  <Box x={36} y={266} w={338} h={58} tone="gray" size={13} title="196 × 768 Patch Tokens"/>

  {/* Clean gap routing at x=405 */}
  <Line d="M374 218 H405 V92 H436" tone="blue"/>
  <Box x={436} y={56} w={374} h={72} tone="orange" title={t('线性投影 + LayerNorm','Linear + LayerNorm')} sub="768 → d_{model}"
   info={t('将 768 维 ViT Patch 向量映射为解码器记忆张量 K, V ∈ ℝ^{196×d}。','Projects 768-D ViT patch representations into cross-attention memory K, V.')}/>
  <Line d="M623 128 V160" tone="orange"/>
  <Box x={436} y={160} w={374} h={172} tone="orange" title="" info={t('多层 Transformer 解码器：因果多头自注意力整合已生成词序，多头交叉注意力直接对齐 196 个 ViT 图像 Patch。','Multi-layer Transformer decoder combining masked self-attention with 196-patch visual cross-attention.')}>
   <Txt x={623} y={182} bold size={15} tone="orange">{t('Transformer 解码器堆叠','Transformer Decoder Stack')}</Txt>
   <rect x={458} y={202} width={330} height={32} rx={6} fill="var(--paper)" stroke="var(--fig-blue-line)"/>
   <Txt x={623} y={218} size={13} bold tone="blue">{t('因果掩码多头自注意力','Masked Multi-Head Self-Attention')}</Txt>
   <rect x={458} y={244} width={330} height={32} rx={6} fill="var(--paper)" stroke="var(--fig-teal-line)"/>
   <Txt x={623} y={260} size={13} bold tone="teal">{t('视觉-文本交叉注意力 (196 Patch)','Cross-Attention (196 Patches)')}</Txt>
   <rect x={458} y={286} width={330} height={30} rx={6} fill="var(--paper)" stroke="var(--fig-gray-line)"/>
   <Txt x={623} y={301} size={12.5} bold tone="gray">{t('前馈网络 (FFN) + 残差层归一化','FFN + Add & Norm')}</Txt>
  </Box>

  {/* Clean gap routing at x=841 */}
  <Line d="M810 246 H841 V96 H872" tone="orange"/>
  <Box x={872} y={56} w={298} h={80} tone="teal" title={t('词表输出层 + 交叉熵损失','LM Head & Cross-Entropy')} sub="ℒ_{CE} = −∑_{t} log P(y_{t} | y_{<t}, I)"
   info={t('使用标签平滑交叉熵训练，按验证损失选中第 4 轮权重。','Trained with cross-entropy loss; best validation checkpoint selected at epoch 4.')}/>
  <Line d="M1021 136 V168" tone="teal"/>
  <Box x={872} y={168} w={298} h={70} tone="gray" title={t('测试推理：Beam-5 束搜索','Test decoding: Beam-5')} sub={t('长度惩罚 = 1.0 · 最长 30 token','Length penalty 1.0 · Max 30 tokens')}/>
  <Line d="M1021 238 V266" tone="gray"/>
  <Box x={872} y={266} w={298} h={66} tone="navy" title={t('ViT-B/16 + Transformer','ViT-B/16 + Transformer')} sub={t('2 层解码器 · 默认超参基线','2L Decoder · Default hyperparams')}/>
 </>
}

function Route5({en}){
 const t=(a,b)=>en?b:a
 return <>
  <Panel x={8} y={8} w={426} h={358} title={t('①  8 维超参搜索空间','①  8-D Hyperparameter Space')} badge="Optuna 4.5"/>
  <Panel x={450} y={8} w={346} h={358} title={t('②  TPE 搜索与早停剪枝','②  TPE Sampling & Pruning')} badge="20 Trials"/>
  <Panel x={812} y={8} w={380} h={358} title={t('③  最优超参配置 (Trial #15)','③  Best Config (Trial #15)')} badge="Best Ep 9"/>

  {/* Panel 1: 8-D Search Space */}
  <Box x={26} y={54} w={390} h={108} tone="blue" title=""
   info={t('结构超参仅作用于 Transformer 解码器，ViT-B/16 视觉特征与词表保持与 R4 完全一致。','Architectural hyperparameters apply only to the Transformer decoder; ViT-B/16 features remain frozen.')}>
   <Txt x={221} y={76} bold size={14} tone="blue">{t('解码器结构超参（3 项）','Decoder Architecture (3)')}</Txt>
   <Txt x={221} y={102} size={12.5} tone="blue">{'layers ∈ {2, 3, 4}   ·   heads ∈ {4, 8}'}</Txt>
   <Txt x={221} y={128} size={12.5} tone="blue">{'ffn ∈ {1024, 2048}'}</Txt>
  </Box>

  <Box x={26} y={182} w={390} h={164} tone="orange" title=""
   info={t('针对小规模 17,889 句训练集的过拟合问题，重点搜索学习率、Dropout、权重衰减与标签平滑。','Targets overfitting on 17,889 training captions by tuning learning rate, dropout, weight decay, and label smoothing.')}>
   <Txt x={221} y={205} bold size={14} tone="orange">{t('优化与正则超参（5 项）','Optimization & Regularization (5)')}</Txt>
   <Txt x={221} y={232} size={12.5} tone="orange">{'lr ∈ [5×10^{-5}, 5×10^{-4}]  (log-uniform)'}</Txt>
   <Txt x={221} y={258} size={12.5} tone="orange">{'dropout ∈ {0.1, 0.2, 0.3, 0.4}'}</Txt>
   <Txt x={221} y={284} size={12.5} tone="orange">{'weight_decay ∈ {0, 10^{-4}, 10^{-3}, 10^{-2}}'}</Txt>
   <Txt x={221} y={310} size={12.5} tone="orange">{'smoothing ∈ {0, 0.05, 0.1}   ·   batch ∈ {32, 64}'}</Txt>
  </Box>

  {/* Panel 1 -> Panel 2 */}
  <Line d="M416 108 H441 V148 H468" tone="blue"/>
  <Line d="M416 264 H441 V162 H468" tone="orange"/>

  {/* Panel 2: TPE Sampler -> Train & Val -> Pruned / Complete */}
  <Box x={468} y={54} w={310} h={72} tone="purple" size={14.5} subSize={12} title={t('TPE 贝叶斯采样器','TPE Bayesian Sampler')} sub={t('20 组 Trial · 每组 ≤10 轮 · Seed 42','20 trials · ≤10 epochs · Seed 42')}
   info={t('使用 Optuna TPE（树结构 Parzen 估计器）根据历史验证分数自适应推荐下一组超参组合。','Optuna TPE adaptively proposes promising hyperparameter configurations from past validation scores.')}/>
  <Line d="M623 126 V150" tone="purple"/>
  <Box x={468} y={150} w={310} h={82} tone="orange" size={14} subSize={12} title={t('冻结 ViT-B/16 + 训解码器','Frozen ViT-B/16 + Decoder')} sub={t('优化目标：最大化验证集 CIDEr-D (1,988 张)','Objective: max Val CIDEr-D (1,988 imgs)')}
   info={t('每组候选均在 17,889 张训练集训练，并在 1,988 张验证集上以 Beam-5 计算 CIDEr-D 作为搜索目标。','Each trial trains on 17,889 images and evaluates Beam-5 CIDEr-D on the 1,988-image validation split.')}/>
  <Line d="M544 232 V264" tone="red"/>
  <Line d="M702 232 V264" tone="teal"/>

  <Box x={468} y={264} w={146} h={82} tone="red" size={13.5} subSize={11.5} title={t('早停剪枝 (10 组)','Pruned (10)')} sub={t('第 4 轮提前淘汰','Stopped at Ep 4')}
   info={t('MedianPruner 在第 4 轮淘汰表现落后的 10 组试验，大幅节省搜索算力。','MedianPruner halts 10 underperforming trials at epoch 4 to save compute.')}/>
  <Box x={632} y={264} w={146} h={82} tone="teal" size={13.5} subSize={11.5} title={t('完整评估 (10 组)','Completed (10)')} sub={t('跑满 10 轮择优','Full 10 epochs')}
   info={t('10 组完整跑满 10 轮，其中 Trial #15 在第 9 轮取得最高验证集 CIDEr-D。','10 trials finish all 10 epochs; Trial #15 achieves the highest validation CIDEr-D at epoch 9.')}/>

  {/* Panel 2 -> Panel 3 */}
  <Line d="M778 305 H802 V146 H830" tone="teal"/>

  {/* Panel 3: Best Hyperparameters (R4 -> R5) */}
  <Box x={830} y={54} w={344} h={164} tone="teal" title=""
   info={t('与 R4 默认配置相比，Optuna 将解码器增至 3 层，并显著加强了正则化（dropout 0.1→0.3、weight_decay 0→1e-3、label_smoothing 0→0.05），有效缓解过拟合。','Compared to R4 defaults, Optuna deepens the decoder to 3 layers and strengthens regularization (dropout 0.3, weight_decay 1e-3, smoothing 0.05).')}>
   <Txt x={1002} y={76} bold size={14} tone="teal">{t('关键变更（R4 默认 → R5 最优）','Key Changes (R4 Default → R5 Best)')}</Txt>
   <Txt x={1002} y={104} size={12.5} tone="teal">{'layers:  2  →  3     ·     lr:  5.0×10^{-4}  →  3.74×10^{-4}'}</Txt>
   <Txt x={1002} y={132} size={12.5} tone="teal">{'dropout:  0.1  →  0.3     ·     weight_decay:  0  →  10^{-3}'}</Txt>
   <Txt x={1002} y={160} size={12.5} tone="teal">{'label_smoothing:  0  →  0.05'}</Txt>
   <Txt x={1002} y={190} size={11.5} tone="gray">{t('保持不变：heads = 8 · ffn = 1024 · batch = 32','Unchanged: heads = 8 · ffn = 1024 · batch = 32')}</Txt>
  </Box>
  <Line d="M1002 218 V264" tone="teal"/>
  <Box x={830} y={264} w={344} h={82} tone="navy" size={14.5} subSize={12} title={t('R5 · ViT-B/16 + 3 层 Transformer','R5 · ViT-B/16 + 3L Transformer')} sub={t('冻结 ViT 特征 + 最优正则解码器 · Beam-5','Frozen ViT + Tuned 3L Decoder · Beam-5')}/>
 </>
}

export default function CaptionFigure({en,initialMode=2}){
 const [mode,setMode]=useState(initialMode)
 const t=(a,b)=>en?b:a
 const photo=window.DEMO_DATA.captions[0].image
 const titles=[
  [t('路线一：ResNet-101 全局特征 + GRU','Route 1: ResNet-101 + GRU'),t('ResNet-101 全局池化单向量初始化 GRU，结构紧凑但丢失空间网格','Global average pooled CNN vector initializes a recurrent GRU decoder')],
  [t('路线二：ResNet-101 + 自注意力 + GRU','Route 2: ResNet-101 + Self-Attn + GRU'),t('保留 49 个局部视觉区域，解码每步动态加权聚焦对应食材位置','49 spatial grid cells contextualized by self-attention and attended per step')],
  [t('路线三：ResNet-101 空间网格 + Transformer 解码器','Route 3: ResNet-101 Spatial Grid + Transformer'),t('编码后 3D 网格记忆广播至每个词位，因果掩码实现并行训练与长程交互','Encoded 49-cell visual memory broadcast via cross-attention to unrolled causal token slots')],
  [t('路线四：ViT-B/16 + Transformer','Route 4: ViT-B/16 + Transformer'),t('用 196 个全局自注意力 Patch 替代 CNN 49 网格，全项指标领先三条 CNN 路线','Replaces 49 CNN cells with 196 ViT-B/16 global patch tokens, winning all caption metrics')],
  [t('路线五：ViT-B/16 + Transformer · Optuna 超参优化','Route 5: ViT-B/16 + Transformer · Optuna HPO'),t('20 组 TPE 贝叶斯搜索 + 早停剪枝，联合优化 8 维结构与正则超参','20 TPE trials with early pruning optimizing 8 architectural & regularization hyperparameters')]
 ]
 const deltas=[
  t('路线一基准（CIDEr-D 40.32）：整图压缩为单向量 h₀，无局部区域重聚焦能力，长句后半段易退化为高频模板。','Route 1 baseline (CIDEr-D 40.32): whole image collapsed into one vector h₀ without spatial re-attending.'),
  t('相比路线一（CIDEr-D 37.31）：去除全局池化保留 7×7=49 个网格并加入区域自注意力，但循环解码训练慢且易过拟合。','vs. Route 1 (CIDEr-D 37.31): retains 49 spatial cells with self-attention, yet recurrent decoding trains slowly.'),
  t('相比路线二（CIDEr-D 35.44）：用全注意力 Transformer 替代串行 GRU，速度提升 2.5 倍（点击图中 y₁–y₆ 可交互切换因果连线）。','vs. Route 2 (CIDEr-D 35.44): replaces GRU with parallel causal Transformer (click y₁–y₆ to switch causal mask paths).'),
  t('相比路线三（CIDEr-D 35.44 → 44.03，+8.59）：保持 Transformer 解码不变，将 ResNet 49 网格升级为 ViT-B/16 196 Patch，SPICE 升至 14.74。','vs. Route 3 (CIDEr-D 35.44 → 44.03): replacing 49 CNN grid cells with 196 ViT-B/16 patches lifts every metric cleanly.'),
  t('Optuna 搜索（Trial #15）：将解码器加深至 3 层并引入 dropout 0.3、weight_decay 1e-3 与 smoothing 0.05。','Optuna Trial #15: deepens decoder to 3 layers with stronger regularization.')
 ]
 return <Figure {...{en,mode}} onMode={setMode}
  modes={[t('路线一 · CNN+GRU','R1 · CNN+GRU'),t('路线二 · 自注意力+GRU','R2 · Attn+GRU'),t('路线三 · CNN+Trans','R3 · CNN+Trans'),t('路线四 · ViT+Trans','R4 · ViT+Trans'),t('路线五 · Optuna 调参','R5 · Optuna')]}
  title={titles[mode][0]} subtitle={titles[mode][1]} delta={deltas[mode]}
  height={mode===2?402:mode===4?376:mode===3?364:358}
  legend={mode===4
   ?[['blue',t('结构超参','Arch params')],['orange',t('优化与正则超参','Opt & reg params')],['purple',t('TPE 采样器','TPE sampler')],['teal',t('完整评估 / 最优配置','Completed / best')],['red',t('早停剪枝','Pruned')]]
   :[['blue',t('冻结视觉 / 因果历史','Frozen vision / prefix')],['orange',t('可训练解码器','Trainable decoder')],['teal',t('视觉注意力交互','Visual attention')],['gray',t('词元序列 / 束搜索','Tokens / decoding')],['navy',t('最优 / 当前选中','Best / active')]]}
  intro={mode===2?t('点击右侧任意词位（y₁–y₆ 或 D 模块）可动态切换蓝色因果自注意力路径；青色总线将 49 个视觉网格记忆输入每个词位左侧，右侧输出预测词。','Click any token slot (y₁–y₆ or D) to switch blue causal self-attention paths; teal bus feeds visual K, V into each slot.'):mode===4?t('展示 Optuna 在 R4 基础上搜索的 8 维超参空间、20 组 TPE 采样与剪枝流程，以及胜出的 Trial #15 最优配置。','Shows the 8-D hyperparameter space, 20-trial TPE search with pruning, and winning Trial #15 configuration.'):t('点选任意模块可查看网络维度与训练细节；点击右上角“并排对比”可同屏对照路线四与路线五。','Click any block to inspect tensor shapes and details, or toggle Compare for Route 4 vs. Route 5.')}>
  {mode===0?<Route1 en={en} photo={photo}/>:mode===1?<Route2 en={en} photo={photo}/>:mode===2?<Route3 en={en} photo={photo}/>:mode===3?<Route4 en={en} photo={photo}/>:<Route5 en={en}/>}
 </Figure>
}
