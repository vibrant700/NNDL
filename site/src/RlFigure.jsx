import React,{useState} from 'react'
import {Figure,Panel,Box,Line,Txt,Photo,Tokens,Pill} from './FigureKit.jsx'

function SupervisedBase({en,photo}){
 const t=(a,b)=>en?b:a
 return <>
  <Panel x={8} y={8} w={368} h={354} title={t('①  冻结 ViT-B/16 与视觉投影','①  Frozen ViT-B/16 & projection')} badge="196 × 768"/>
  <Panel x={394} y={8} w={418} h={354} title={t('②  Transformer 解码器（监督训练）','②  Transformer decoder (SFT)')} badge={t('无强化学习','No RL')}/>
  <Panel x={830} y={8} w={362} h={354} title={t('③  词级交叉熵与测试表现','③  Token CE & test baseline')} badge="CIDEr-D 49.49"/>

  <Photo x={24} y={64} w={110} h={86} src={photo} label="224 × 224 RGB"/>
  <Line d="M134 107 H160" tone="blue"/>
  <Box x={160} y={60} w={198} h={94} tone="blue" title="ViT-B / 16 (冻结)" sub={t('196 个 Patch 视觉特征','196 frozen patch tokens')}
   info={t('与后续 +GRPO 组完全共享同一套离线缓存的 ViT-B/16 196×768 视觉特征，保证强化学习对比的严格受控。','Shares the exact same frozen 196×768 ViT-B/16 features with all +GRPO runs for a strict controlled comparison.')}/>
  <Line d="M259 154 V198" tone="blue"/>
  <Tokens x={34} y={198} w={318} h={30} n={7} labels={['p₁','p₂','p₃','…','p₁₉₄','p₁₉₅','p₁₉₆']} tone="blue"/>
  <Line d="M193 228 V266" tone="orange"/>
  <Box x={34} y={266} w={318} h={72} tone="orange" title={t('视觉线性投影层','Visual projection')} sub="768 → d_model (K, V)"/>

  {/* Clean gap routing x=385 between Panel 1 (376) and Panel 2 (394) */}
  <Line d="M352 302 H385 V122 H416" tone="orange"/>
  <Box x={416} y={60} w={374} h={124} tone="orange" title={t('Transformer 解码器  π_ref','Transformer decoder  π_ref')} sub={t('因果自注意力 + 196 Patch 交叉注意力','Causal self-attn + 196-patch cross-attn')}
   info={t('监督训练阶段使用 Teacher Forcing，每步输入真实前缀词预测下一词；训练完成后既作为无强化学习基线，也作为后续 GRPO 的初始化权重与 KL 参考策略 π_ref。','Trained with teacher forcing on ground-truth prefixes; serves both as the supervised baseline and as the initialization + frozen KL anchor π_ref for GRPO.')}/>
  <Line d="M603 184 V224" tone="orange"/>
  <Box x={416} y={224} w={374} h={114} tone="gray" title={t('Teacher Forcing 词级交叉熵','Teacher-forced token cross-entropy')} sub="L_CE = −Σ log P(y*_t | y*_<t, I)"
   info={t('局限：训练时只优化单个词的似然概率，测试时却需要整句自回归生成并按 CIDEr-D / SPICE 等序列级指标评测，存在训练与推理目标失配。','Limitation: optimizes token likelihood under ground-truth prefixes rather than full-sequence quality metrics evaluated at test time.')}/>

  <Line d="M790 104 H852" tone="gray"/>
  <Box x={852} y={60} w={318} h={84} tone="gray" title={t('测试推理（Beam-5 束搜索）','Test decoding (Beam-5)')} sub={t('与 +GRPO 完全一致的解码设置','Identical Beam-5 decoding budget')}/>
  <Line d="M1011 144 V182" tone="gray"/>
  <Box x={852} y={182} w={318} h={156} tone="navy" title="" info={t('无强化学习监督训练基线在 4,938 张测试图上的完整指标：BLEU-4 6.34、CIDEr-D 49.49、SPICE 15.41、菜名命中 38.82%、三词重复率 18.12%。','Supervised baseline test metrics on 4,938 dishes: BLEU-4 6.34, CIDEr-D 49.49, SPICE 15.41, category hit 38.82%, repetition 18.12%.')}>
   <Txt x={1011} y={214} bold size={15.5} tone="navy">{t('监督训练基线 (4,938 张)','Supervised Baseline (4,938 test)')}</Txt>
   <Txt x={1011} y={252} bold size={16.5} tone="navy">CIDEr-D 49.49 · SPICE 15.41</Txt>
   <Txt x={1011} y={294} size={12.5} tone="navy">{t('BLEU-4 6.34 · 菜名 38.8% · 重复率 18.12%','BLEU-4 6.34 · Cat 38.8% · Repeat 18.12%')}</Txt>
  </Box>

  <Box x={8} y={376} w={1184} h={42} tone="gray" size={14} title={t('对照组作用：不引入强化学习，直接作为单一奖励 +GRPO 与综合奖励 +GRPO 的统一基准起点','Control baseline: no RL optimization; provides the exact initialization and comparison anchor for +GRPO runs')}/>
 </>
}

function GrpoLoop({en,photo}){
 const t=(a,b)=>en?b:a
 return <>
  <Panel x={8} y={8} w={320} h={358} title={t('①  冻结视觉与参考策略 π_ref','①  Frozen vision & anchor π_ref')} badge={t('仅训解码器','Decoder only')}/>
  <Panel x={348} y={8} w={418} h={358} title={t('②  同图在线采样与组内相对优势','②  Group rollout & advantage')} badge="G = 4 · Critic-Free"/>
  <Panel x={786} y={8} w={406} h={358} title={t('③  两种奖励函数与测试收益','③  Reward design & test gains')} badge="+GRPO"/>

  <Photo x={24} y={56} w={100} h={78} src={photo}/>
  <Line d="M124 95 H146" tone="blue"/>
  <Box x={146} y={52} w={164} h={86} tone="blue" size={14} title="ViT-B/16 + 投影层" sub={t('全程冻结 · 196×d','Frozen visual K, V')}
   info={t('GRPO 阶段冻结 ViT-B/16 与视觉投影层，避免视觉表示漂移，所有策略梯度仅作用于 Transformer 解码器 π_θ。','Both ViT-B/16 and the visual projection stay frozen during GRPO so updates purely refine text generation policy π_θ.')}/>
  <Line d="M228 138 V170" tone="blue"/>
  <Box x={24} y={170} w={286} h={72} tone="blue" dashed title={t('冻结参考策略  π_ref (监督基线)','Frozen reference policy  π_ref')} sub={t('逐 token KL 约束 (β = 0.02)','Token-level KL anchor (β = 0.02)')}
   info={t('从监督训练基线拷贝一份冻结参数 π_ref，在损失中加入 β·D_KL(π_θ || π_ref) 抑制策略偏离自然语言分布。','Frozen copy of the supervised baseline constrains KL(π_θ || π_ref) with β=0.02 to prevent language collapse.')}/>
  <Box x={24} y={268} w={286} h={78} tone="orange" title={t('待优化策略解码器  π_θ','Active policy decoder  π_θ')} sub={t('从监督基线初始化 · lr = 1e-5','Initialized from baseline · lr = 1e-5')}/>

  {/* Clean separated channels in Panel 1-2 gap (x=328..348): rollout at x=340, KL at x=333 (y=302), grad back at y=332 */}
  <Line d="M310 294 H340 V98 H366" tone="orange"/>
  <Line d="M310 206 H333 V308 H366" tone="blue" dashed/>
  <Line d="M366 332 H310" tone="orange" dashed/>

  <Box x={366} y={52} w={380} h={92} tone="teal" title={t('同图在线采样 G = 4 条候选描述','Sample G = 4 candidate captions')} sub="c₁, c₂, c₃, c₄ ~ π_θ(· | I)   (T = 1.0, max 30 tok)"
   info={t('无需额外训练 Critic 价值网络：对每张训练图独立采样 4 条完整句子，以组内平均得分作为动态基线。','Critic-free policy optimization: samples 4 complete captions per image at temperature 1.0 so the group itself forms the baseline.')}/>
  <Line d="M556 144 V180" tone="teal"/>
  <Box x={366} y={180} w={380} h={76} tone="teal" title={t('组内标准化相对优势  Â_i','Group-normalized relative advantage  Â_i')} sub="Â_i = (R_i − mean(R)) / (std(R) + 10⁻⁴)"
   info={t('同一张图的 4 条候选彼此比较：得分高于组均值的句子获得正向优势强化，低于均值的句子受到抑制。','Within each 4-caption group, above-mean sequences receive positive advantage and below-mean sequences receive negative advantage.')}/>
  <Line d="M556 256 V288" tone="orange"/>
  <Box x={366} y={288} w={380} h={62} tone="orange" title={t('裁剪代理目标 − β·D_KL(π_θ || π_ref)','Clipped surrogate objective − β·KL')} sub={t('clip = 0.2 · 每批更新 2 步 · 反向更新 π_θ','clip = 0.2 · 2 inner updates → update π_θ')}/>

  {/* Clean separated channels in Panel 2-3 gap (x=766..786): rollout out at y=98, both rewards feed back at x=776 -> y=218 */}
  <Line d="M746 98 H806" tone="teal"/>
  <Line d="M806 122 H776 V218 H746" tone="purple" dashed/>
  <Line d="M806 218 H776" tone="purple" dashed arrow={false}/>

  <Box x={806} y={52} w={368} h={94} tone="purple" size={14.5} title={t('单一奖励 +GRPO (CIDEr-D 奖励)','Single reward +GRPO (CIDEr-D)')} sub={t('R = CIDEr-D  →  测试 CIDEr-D 68.93 (+19.45)','R = CIDEr-D → Test CIDEr-D 68.93 (+19.45)')}
   info={t('直接以单句 CIDEr-D 为奖励信号训练 10 轮：CIDEr-D 从 49.49 飙升至 68.93、BLEU-4 升至 8.00，但句内三词重复率略升至 21.02%。','Directly optimizes sentence CIDEr-D: lifts CIDEr-D from 49.49 to 68.93 and BLEU-4 to 8.00, while trigram repetition rises slightly to 21.02%.')}/>
  <Box x={806} y={164} w={368} h={104} tone="navy" size={14.5} title={t('综合奖励 +GRPO (多维质量 + 防重复)','Composite reward +GRPO')} sub={t('CIDEr-D + 0.5·菜名 + 0.5·细节F1 − 0.5·重复率','CIDEr-D + 0.5·cat + 0.5·detail − 0.5·repeat')}
   info={t('在 CIDEr-D 基础上引入菜名命中、食材/颜色细节词 F1 与三词重复惩罚：保持 CIDEr-D 68.70，同时拿下最高 SPICE (17.97)、最高菜名命中 (46.84%)，重复率压低至 15.43%。','Adds category hit, detail-word F1, and trigram repetition penalty: keeps CIDEr-D 68.70 while achieving best SPICE (17.97), best category hit (46.84%), and lowest repetition (15.43%).')}/>
  <Pill x={818} y={292} w={344} h={48} tone="teal" size={13.5} text={t('对比基线：CIDEr-D +19.45 · 重复率降至 15.43%','vs. Baseline: +19.45 CIDEr-D · 15.43% repeat')}/>

  <Box x={8} y={380} w={1184} h={42} tone="gray" size={13.5} title={t('任务三强化学习结论：+GRPO 直接对齐序列级指标，单一奖励拿到最高 CIDEr-D (68.93)，综合奖励兼顾高 SPICE (17.97) 与最低重复率 (15.43%)','Task 3 RL takeaway: +GRPO bridges token-vs-sequence mismatch; single reward peaks at 68.93 CIDEr-D while composite reward peaks at 17.97 SPICE with 15.43% repetition')}/>
 </>
}

export default function RlFigure({en,initialMode=1}){
 const [mode,setMode]=useState(initialMode)
 const t=(a,b)=>en?b:a
 const photo=window.DEMO_DATA.captions[0].image
 return <Figure {...{en,mode}} onMode={setMode}
  modes={[t('监督训练基线','Supervised Baseline'),t('序列级优化 · +GRPO','Sequence RL · +GRPO')]}
  title={mode?t('任务三强化学习 · 组内相对策略优化 (+GRPO)','Task 3 · RL: Group Relative Policy Optimization (+GRPO)'):t('任务三强化学习 · 无强化学习对照（监督训练基线）','Task 3 · RL: Supervised Baseline (Without RL)')}
  subtitle={mode?t('冻结 ViT-B/16 与投影层，同图采样 G=4 候选以组内相对优势与 KL 约束优化解码器','Freezes ViT-B/16 & projection; optimizes decoder via G=4 group-normalized advantage & KL anchor'):t('与 +GRPO 共享完全一致的冻结视觉特征、解码器结构与 Beam-5 测试协议','Shares identical frozen vision features, decoder backbone, and Beam-5 test decoding with +GRPO')}
  delta={mode
   ?t('相比无强化学习监督基线 (CIDEr-D 49.49)：单一奖励 +GRPO 将 CIDEr-D 推至 68.93 (+19.45)；综合奖励 +GRPO 取得最高 SPICE (17.97) 且将三词重复率从 18.12% 压至 15.43%。','vs. Supervised baseline (49.49 CIDEr-D): Single reward +GRPO reaches 68.93 (+19.45); Composite reward +GRPO hits best SPICE (17.97) and cuts repetition from 18.12% to 15.43%.')
   :t('无强化学习对照组：仅以词级交叉熵训练，CIDEr-D 为 49.49、SPICE 15.41、三词重复率 18.12%，直接提供后续 +GRPO 的初始化权重与 KL 参考策略 π_ref。','No-RL control: trained purely with token cross-entropy (49.49 CIDEr-D, 15.41 SPICE, 18.12% repetition), providing the exact starting policy and KL anchor π_ref.')}
  height={mode?432:428}
  legend={[['blue',t('冻结视觉 / 参考策略 π_ref','Frozen vision / π_ref')],['orange',t('可训练解码器 π_θ','Trainable decoder π_θ')],['teal',t('在线采样与组内优势','Rollout & advantage')],['purple',t('奖励函数信号','Reward signals')],['navy',t('综合最优输出','Best output')]]}
  intro={t('点击单一奖励 +GRPO、综合奖励 +GRPO 或冻结参考策略 π_ref 查看完整公式与测试集分数；点击右上角“并排对比”可同屏比较有无强化学习的差异。','Click the reward blocks or π_ref to inspect exact formulas and test scores; toggle Compare for Baseline vs. +GRPO side-by-side.')}>
  {mode?<GrpoLoop en={en} photo={photo}/>:<SupervisedBase en={en} photo={photo}/>}
 </Figure>
}
