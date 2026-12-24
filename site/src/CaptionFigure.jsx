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
  <Box x={304} y={100} w={112} h={82} tone="orange" title={t('池化 + 投影','GAP + Linear')} sub="2048 → h₀"
   info={t('可训练线性层将 2048 维全局特征映射为 GRU 初始隐状态 h₀；整幅图的空间位置信息在此步被压缩消除。','A trainable linear layer maps the 2048-D pooled vector into initial hidden state h₀, discarding 2D spatial layout.')}/>
  <Box x={24} y={248} w={392} h={74} tone="gray" size={13} title={t('局限：整盘压成单一向量 h₀，无局部区域重聚焦','Bottleneck: whole plate compressed into one h₀')} sub={t('长句后半段视觉记忆易衰减，容易退化为高频模板','Visual details decay over steps; prone to templates')}/>

  <Line d="M416 141 H484" tone="orange"/>
  {ins.map((w,i)=>{
   const x=484+i*136
   return <React.Fragment key={w}>
    <Box x={x} y={112} w={92} h={58} tone="orange" title={'GRU t='+(i+1)} sub={'h_'+(i+1)}
     info={t('第 '+(i+1)+' 步 GRU 单元：仅接收上一步隐状态 h_'+i+' 与当前输入词嵌入，无空间区域重聚焦能力。','Step '+(i+1)+' GRU cell: updates hidden state from h_'+i+' and current word embedding without spatial re-attending.')}/>
    {i<4&&<Line d={`M${x+92} 141 H${x+136}`} tone="orange"/>}
    <Line d={`M${x+46} 112 V78`} tone="gray"/>
    <Pill x={x+10} y={48} w={72} h={28} text={outs[i]} tone={i===4?'navy':'gray'}/>
    <Box x={x+10} y={226} w={72} h={50} tone="gray" size={13.5} title={'y_'+(i+1)} sub={w}
     info={t('词嵌入层将输入 token "'+w+'" 映射为稠密向量送入当前步 GRU。','Word embedding maps input token "'+w+'" into the GRU step.')}/>
    <Line d={`M${x+46} 226 V170`} tone="gray"/>
   </React.Fragment>
  })}
  <Box x={8} y={362} w={1184} h={42} tone="gray" size={14} title={t('路线一结果（Food500Cap 测试集 4,938 张）：CIDEr-D 40.32 · BLEU-4 5.84 · SPICE 13.51','Route 1 (4,938 test images): CIDEr-D 40.32 · BLEU-4 5.84 · SPICE 13.51')}/>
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
  <Txt x={844} y={274} size={12.5} bold tone="teal">{t('49 网格视觉记忆 V → 每步动态计算空间注意力权重 α_t','49-cell visual memory V → per-step spatial attention weights α_t')}</Txt>

  {words.map((w,i)=>{
   const x=568+i*152
   return <React.Fragment key={w}>
    <Pill x={x+14} y={48} w={76} h={28} text={outs[i]} tone="gray"/>
    <Line d={`M${x+52} 106 V76`} tone="gray"/>
    <Box x={x} y={106} w={104} h={52} tone="orange" size={14.5} title={'GRU t='+(i+1)} sub={'h_'+(i+1)}
     info={t('拼接当前词嵌入与局部视觉上下文 c_'+(i+1)+' 更新 GRU，预测下一个词 "'+outs[i]+'"。','Concatenates word embedding and attended visual context c_'+(i+1)+' to predict "'+outs[i]+'".')}/>
    {i<3&&<Line d={`M${x+104} 132 H${x+152}`} tone="orange"/>}
    <Line d={`M${x+52} 190 V158`} tone="teal"/>
    <Box x={x+8} y={190} w={88} h={38} tone="teal" size={13} title={`Attn α_${i+1}`}
     info={t('加性空间注意力：根据上一步隐状态对 49 个网格打分加权求和，得到当前词关注的局部视觉上下文 c_'+(i+1)+'。','Spatial attention scores 49 grid cells using previous hidden state to form focused context vector c_'+(i+1)+'.')}/>
    <Line d={`M${x+52} 256 V228`} tone="teal"/>
    <Box x={x+18} y={292} w={68} h={36} tone="gray" size={13} title={w}/>
    <Line d={`M${x+18} 310 H${x-10} V144 H${x}`} tone="gray"/>
   </React.Fragment>
  })}
  <Box x={8} y={362} w={1184} h={42} tone="gray" size={14} title={t('路线二结果：CIDEr-D 37.31 · METEOR 12.06 · SPICE 13.07（保留 49 区域注意力，但循环解码难以并行）','Route 2: CIDEr-D 37.31 · METEOR 12.06 · SPICE 13.07 (adds 49-cell spatial attention, yet recurrent GRU remains serial)')}/>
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

  {/* Top teal visual cross-attention bus — drops on LEFT (x+16) while output rises on RIGHT (x+44): ZERO overlap! */}
  <Line d="M510 140 V74 H1110" tone="teal" arrow={false} width={2}/>
  <Txt x={866} y={58} size={12.5} bold tone="teal">{t('视觉记忆 K、V → 每个词位左侧交叉注意力注入','Visual memory K, V → cross-attention into left side of every slot')}</Txt>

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
    <Box x={x+8} y={252} w={44} h={46} tone={inPast?'blue':'gray'} active={isTarget} title={'y'+(i+1)} sub=""
     onSelect={()=>setFocus(i)}
     info={t(`点击切换因果注意力观察点：输入 token y_${i+1} = "${yIn[i]}"（含正弦位置编码）。`,`Click to inspect causal mask at step ${i+1}: input token y_${i+1} = "${yIn[i]}".`)}/>
    <Txt x={cx} y={316} size={13} bold={inPast} tone={inPast?'blue':'gray'}>{yIn[i]}</Txt>
   </React.Fragment>
  })}

  {/* Clean causal fan-in bus at y=344 strictly below word labels (316) and above caption (374) */}
  {xs.slice(0,focus+1).map((x,i)=>{
   const sx=x+52
   return <path key={'c'+i} d={`M${sx} 275 H${sx+8} V344 H${targetX-38}`} fill="none" stroke="var(--fig-blue-line)" strokeWidth="1.8" strokeLinejoin="round"/>
  })}
  <Line d={`M${targetX-38} 344 V187 H${xs[focus]}`} tone="blue" width={2.1}/>
  <Txt x={874} y={374} size={12.5} bold tone="blue">
   {t(`蓝线：历史词 y₁…y_${focus+1} 经因果自注意力进入第 ${focus+1} 个词位（点击任一 y_k 或 D 切换）`,`Blue: prefix y₁…y_${focus+1} enters slot ${focus+1} via causal self-attention (click any token to switch)`)}
  </Txt>
 </>
}

function Route4({en,photo}){
 const t=(a,b)=>en?b:a
 return <>
  <Panel x={8} y={8} w={388} h={346} title={t('①  冻结 ViT-B/16 全局 Patch 编码','①  Frozen ViT-B/16 patch encoding')} badge="196 × 768"/>
  <Panel x={414} y={8} w={418} h={346} title={t('②  视觉投影 + Transformer 解码器','②  Projection + Transformer decoder')} badge={t('可训练解码端','Trainable')}/>
  <Panel x={850} y={8} w={342} h={346} title={t('③  交叉熵监督与 Beam-5 生成','③  Cross-entropy & Beam-5')} badge="CIDEr-D 44.03"/>

  <Photo x={24} y={64} w={114} h={90} src={photo} label="224 × 224 RGB"/>
  <Line d="M138 109 H164" tone="blue"/>
  <Box x={164} y={58} w={214} h={102} tone="blue" title="ViT-B / 16 (预训练冻结)" sub={t('14×14 = 196 个 16×16 Patch','12-layer Transformer · Frozen')}
   info={t('相比 CNN 7×7 局部感受野，ViT-B/16 自第一层起即通过全局自注意力建模菜肴整体摆盘与多食材关系，输出 196×768 视觉 token 序列。','Unlike ResNet’s 7×7 local receptive fields, ViT-B/16 models global dish composition across 196 patch tokens from layer 1.')}/>
  <Line d="M271 160 V202" tone="blue"/>
  <Tokens x={36} y={202} w={338} h={32} n={7} labels={['p₁','p₂','p₃','…','p₁₉₄','p₁₉₅','p₁₉₆']} tone="blue"/>
  <Txt x={205} y={256} size={12.5} tone="blue">{t('细粒度 Patch 序列（空间分辨率提升 4 倍：49 → 196）','4× finer spatial grid than CNN (49 → 196 tokens)')}</Txt>
  <Box x={36} y={280} w={338} h={52} tone="gray" size={13} title={t('离线提取 196×768 特征 · 训练耗时 449 s','Cached 196×768 patch features · 449 s training')}/>

  {/* Clean gap routing at x=405 (strictly between Panel 1 x=396 and Panel 2 x=414) */}
  <Line d="M374 218 H405 V92 H436" tone="blue"/>
  <Box x={436} y={56} w={374} h={72} tone="orange" title={t('线性投影 + LayerNorm (768 → d_model)','Linear Projection + LayerNorm (768 → d)')} sub={t('将 196 个视觉 Patch 对齐至解码器语义空间','Aligns 196 visual patch tokens to decoder space')}
   info={t('将 768 维 ViT Patch 向量映射为解码器记忆张量 K, V ∈ ℝ^{196×d}。','Projects 768-D ViT patch representations into cross-attention memory K, V.')}/>
  <Line d="M623 128 V160" tone="orange"/>
  <Box x={436} y={160} w={374} h={172} tone="orange" title="" info={t('多层 Transformer 解码器：因果多头自注意力整合已生成词序，多头交叉注意力直接对齐 196 个 ViT 图像 Patch。','Multi-layer Transformer decoder combining masked self-attention with 196-patch visual cross-attention.')}>
   <Txt x={623} y={182} bold size={15} tone="orange">{t('Transformer 解码器堆叠','Transformer Decoder Stack')}</Txt>
   <rect x={458} y={202} width={330} height={32} rx={6} fill="var(--paper)" stroke="var(--fig-blue-line)"/>
   <Txt x={623} y={218} size={13} bold tone="blue">{t('因果掩码多头自注意力 (Masked Self-Attn)','Masked Multi-Head Self-Attention')}</Txt>
   <rect x={458} y={244} width={330} height={32} rx={6} fill="var(--paper)" stroke="var(--fig-teal-line)"/>
   <Txt x={623} y={260} size={13} bold tone="teal">{t('视觉-文本交叉注意力 (196 ViT Patch K, V)','Cross-Attention over 196 ViT Patch K, V')}</Txt>
   <rect x={458} y={286} width={330} height={30} rx={6} fill="var(--paper)" stroke="var(--fig-gray-line)"/>
   <Txt x={623} y={301} size={12.5} bold tone="gray">{t('前馈网络 (FFN) + 残差层归一化','Feed-Forward Network + Add & Norm')}</Txt>
  </Box>

  {/* Clean gap routing at x=841 (strictly between Panel 2 x=832 and Panel 3 x=850) */}
  <Line d="M810 246 H841 V96 H872" tone="orange"/>
  <Box x={872} y={56} w={298} h={80} tone="teal" title={t('词表输出层 + 交叉熵损失','LM Head & Cross-Entropy')} sub="L_CE = −Σ log P(y_t | y_<t, I)"
   info={t('使用标签平滑交叉熵训练，按验证损失选中第 4 轮权重。','Trained with cross-entropy loss; best validation checkpoint selected at epoch 4.')}/>
  <Line d="M1021 136 V168" tone="teal"/>
  <Box x={872} y={168} w={298} h={70} tone="gray" title={t('测试推理：Beam-5 束搜索','Test decoding: Beam-5')} sub={t('长度惩罚 = 1.0 · 最长 30 token','Length penalty 1.0 · Max 30 tokens')}/>
  <Line d="M1021 238 V266" tone="gray"/>
  <Box x={872} y={266} w={298} h={66} tone="navy" title={t('任务一最优架构 (路线四)','Best Task 1 Architecture (R4)')} sub="CIDEr-D 44.03 · SPICE 14.74 · B4 6.10"/>

  <Box x={8} y={368} w={1184} h={42} tone="gray" size={14} title={t('任务一结论：视觉编码器从 ResNet-101 升级为 ViT-B/16 带来全指标跃升（CIDEr-D 35.44 → 44.03），确立后续强化学习的统一视觉主干','Task 1 conclusion: upgrading ResNet-101 to ViT-B/16 lifts CIDEr-D from 35.44 to 44.03 and BLEU-4 to 6.10')}/>
 </>
}

export default function CaptionFigure({en,initialMode=2}){
 const [mode,setMode]=useState(initialMode)
 const t=(a,b)=>en?b:a
 const photo=window.DEMO_DATA.captions[0].image
 const titles=[
  [t('任务一 · 路线一：ResNet-101 全局特征 + GRU','Task 1 · Route 1: ResNet-101 + GRU'),t('ResNet-101 全局池化单向量初始化 GRU，结构紧凑但丢失空间网格','Global average pooled CNN vector initializes a recurrent GRU decoder')],
  [t('任务一 · 路线二：7×7 空间网格 + 自注意力 + GRU','Task 1 · Route 2: 7×7 Grid + Self-Attention + GRU'),t('保留 49 个局部视觉区域，解码每步动态加权聚焦对应食材位置','49 spatial grid cells contextualized by self-attention and attended per step')],
  [t('任务一 · 路线三：ResNet-101 7×7 网格 + Transformer 解码器','Task 1 · Route 3: ResNet-101 7×7 Grid + Transformer'),t('编码后 3D 网格记忆广播至每个词位，因果掩码实现并行训练与长程交互','Encoded 49-cell visual memory broadcast via cross-attention to unrolled causal token slots')],
  [t('任务一 · 路线四：ViT-B/16 + Transformer（任务一最优）','Task 1 · Route 4: ViT-B/16 + Transformer (Best)'),t('用 196 个全局自注意力 Patch 替代 CNN 49 网格，全项指标领先三条 CNN 路线','Replaces 49 CNN cells with 196 ViT-B/16 global patch tokens, winning all caption metrics')]
 ]
 const deltas=[
  t('路线一基准（CIDEr-D 40.32）：整图压缩为单向量 h₀，无局部区域重聚焦能力，长句后半段易退化为高频模板。','Route 1 baseline (CIDEr-D 40.32): whole image collapsed into one vector h₀ without spatial re-attending.'),
  t('相比路线一（CIDEr-D 37.31）：去除全局池化保留 7×7=49 个网格并加入区域自注意力，但循环解码训练慢且易过拟合。','vs. Route 1 (CIDEr-D 37.31): retains 49 spatial cells with self-attention, yet recurrent decoding trains slowly.'),
  t('相比路线二（CIDEr-D 35.44）：用全注意力 Transformer 替代串行 GRU，速度提升 2.5 倍（点击图中 y₁–y₆ 可交互切换因果连线）。','vs. Route 2 (CIDEr-D 35.44): replaces GRU with parallel causal Transformer (click y₁–y₆ to switch causal mask paths).'),
  t('相比路线三（CIDEr-D 35.44 → 44.03，+8.59）：保持 Transformer 解码不变，将 ResNet 49 网格升级为 ViT-B/16 196 Patch，SPICE 升至 14.74。','vs. Route 3 (CIDEr-D 35.44 → 44.03): replacing 49 CNN grid cells with 196 ViT-B/16 patches lifts every metric cleanly.')
 ]
 return <Figure {...{en,mode}} onMode={setMode}
  modes={[t('路线一 · CNN+GRU','R1 · CNN+GRU'),t('路线二 · 网格注意力','R2 · Grid+Attn'),t('路线三 · CNN+Trans','R3 · CNN+Trans'),t('路线四 · ViT+Trans','R4 · ViT+Trans')]}
  title={titles[mode][0]} subtitle={titles[mode][1]} delta={deltas[mode]}
  height={mode===2?404:418}
  legend={[['blue',t('冻结视觉 / 因果历史','Frozen vision / prefix')],['orange',t('可训练解码器','Trainable decoder')],['teal',t('视觉注意力交互','Visual attention')],['gray',t('词元序列 / 束搜索','Tokens / decoding')],['navy',t('最优 / 当前选中','Best / active')]]}
  intro={mode===2?t('点击右侧任意词位（y₁–y₆ 或 D 模块）可动态切换蓝色因果自注意力路径；青色总线将 49 个视觉网格记忆输入每个词位左侧，右侧输出预测词。','Click any token slot (y₁–y₆ or D) to switch blue causal self-attention paths; teal bus feeds visual K, V into each slot.'):t('点选任意模块可查看网络维度与训练细节；点击右上角“并排对比”可同屏对照路线三（CNN+Transformer）与路线四（ViT+Transformer）。','Click any block to inspect tensor shapes and details, or toggle Compare for Route 3 vs. Route 4.')}>
  {mode===0?<Route1 en={en} photo={photo}/>:mode===1?<Route2 en={en} photo={photo}/>:mode===2?<Route3 en={en} photo={photo}/>:<Route4 en={en} photo={photo}/>}
 </Figure>
}
