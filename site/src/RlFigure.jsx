import React,{useState} from 'react'
import {Figure,Panel,Box,Pill,Line} from './FigureKit.jsx'

function GrpoImpl({en,composite}){
 const t=(a,b)=>en?b:a
 return <>
  <Panel x={6} y={6} w={278} h={408} title={t('①  加载的核心组件','①  GRPO components')} badge={t('免 Critic 网络','Critic-Free')}/>
  <Panel x={298} y={6} w={268} h={408} title={t('②  组内在线采样','②  Group rollout')} badge="G = 4 · T = 1.0"/>
  <Panel x={580} y={6} w={302} h={408} title={t('③  奖励与优势构造','③  Reward & advantage')} badge={composite?t('综合奖励','Composite'):t('单一奖励','Single')}/>
  <Panel x={896} y={6} w={298} h={408} title={t('④  裁剪目标与更新','④  Clipped KL update')} badge="ε = 0.2 · β = 0.02"/>

  {/* Panel 1: Actor, Reference Model, Reward Model */}
  <Box x={22} y={54} w={246} h={96} tone="orange" size={15} subSize={12} title={t('Actor · 策略模型 π_{θ}','Actor · Policy π_{θ}')} sub={t('唯一可训练 · 仅解冻解码器','Trainable decoder · lr = 10^{-5}')}
   info={t('从监督训练基线初始化：冻结 ViT-B/16 特征与视觉投影层，仅解冻 Transformer 解码器参数 θ，使用 Adam (lr=1e-5) 更新。','Initialized from supervised baseline: freezes ViT-B/16 and visual projection; trains only the Transformer decoder parameters θ with Adam (lr=1e-5).')}/>

  <Box x={22} y={172} w={246} h={96} tone="blue" dashed size={15} subSize={12} title="Reference Model · π_{ref}" sub={t('冻结深拷贝 · KL 锚点','Frozen copy · KL anchor')}
   info={t('完整深拷贝一份初始监督基线解码器并全程冻结梯度，仅在更新阶段前向计算 log π_ref(y_t|y_<t, I)，防止策略偏离自然语言分布。','Frozen deep copy of the initial supervised decoder; runs forward passes only to compute log π_ref for the KL penalty.')}/>

  <Box x={22} y={290} w={246} h={104} tone="teal" size={15} subSize={12} title={t('Reward Model · 规则打分器','Reward Model · Rule Scorer')} sub={t('无神经网络 · 训练 IDF 词典','Deterministic · Train-set IDF')}
   info={t('不训练神经网络 Reward Model 也不建 Critic 价值头：启动时用 17,889 条训练参考预先拟合 IDF 词典，在线按精确规则给出每条候选句的标量奖励 R_i。','No neural reward model or Critic head: pre-fits IDF on 17,889 training captions and scores sampled captions deterministically.')}/>

  {/* Panel 2: Group Rollout */}
  <Line d="M268 102 H316" tone="orange"/>
  <Box x={316} y={54} w={232} h={84} tone="gray" size={14.5} subSize={12} title={t('输入批次与起点','Batch input')} sub={t('Batch = 32 · 从 <bos> 解码','Batch = 32 · Start <bos>')}
   info={t('训练时每批取 32 张食物图（缓存的 196×768 ViT 特征），仅凭图像特征与历史词自回归生成，不输入真实参考句。','Each training batch draws 32 images (cached 196×768 ViT features) and generates autoregressively from <bos> without seeing ground truth.')}/>
  <Line d="M432 138 V164" tone="orange"/>
  <Box x={316} y={164} w={232} h={118} tone="teal" size={14.5} subSize={12.5} title={t('同图采样 G = 4 句','Sample G = 4 captions')} sub="c_{1}, …, c_{4} ~ π_{old}(· | I)"
   info={t('由当前旧策略 π_old 按温度 T=1.0 独立采样 4 条完整句子（遇 <eos> 或满 30 token 终止），每批共 32×4=128 句。','Samples 4 independent captions per image at temperature 1.0 (≤30 tokens; 128 rollouts per batch).')}>
   <Pill x={346} y={248} w={172} h={24} tone="gray" size={11.5} text="T = 1.0 · L ≤ 30"/>
  </Box>
  <Line d="M432 282 V308" tone="teal"/>
  <Box x={316} y={308} w={232} h={86} tone="gray" size={14} subSize={12.5} title={t('缓存旧对数概率','Cache old log-probs')} sub="log π_{old}(y_{i,t} | y_{i,<t}, I)"
   info={t('固定保存采样当刻的逐 token 对数概率 log π_old，供第 ④ 步在固定样本上连续做 2 次裁剪策略梯度更新。','Caches token-level log π_old at sampling time so Step 4 can perform 2 inner clipped policy updates on the same rollouts.')}/>

  {/* Panel 3: Reward & Group Advantage */}
  <Line d="M548 206 H573 V116 H598" tone="teal"/>
  <Line d="M268 342 H291 V426 H731 V414" tone="teal" dashed/>
  <Box x={598} y={54} w={266} h={124} tone={composite?'navy':'purple'} size={14.5} subSize={12.5}
   title={composite?t('综合奖励  R_{i} (GRPO-2)','Composite Reward  R_{i}'):t('单一奖励  R_{i} (GRPO-1)','Single Reward  R_{i}')}
   sub={composite?'S_{CIDEr} + 0.5 S_{cat} + 0.5 S_{det} − 0.5 P_{rep}':'R_{i} = S_{CIDEr}(c_{i}, y^{*})'}
   info={composite
    ?t('综合奖励（GRPO-2）：R_i = S_CIDEr + 0.5·S_cat（菜名命中）+ 0.5·S_det（细节词 F1）− 0.5·P_rep（多余三元组重复率），三项辅助均在 [0,1]。','Composite reward (GRPO-2): S_CIDEr + 0.5·S_cat (dish hit) + 0.5·S_det (detail F1) − 0.5·P_rep (trigram repeat).')
    :t('单一奖励（GRPO-1）：直接使用与 pycocoevalcap 对齐的单句 CIDEr-D（0–10 尺度，σ=6）作为标量奖励。','Single reward (GRPO-1): sentence-level CIDEr-D (0–10 scale, σ=6) using training-set IDF.')}>
   <Pill x={636} y={142} w={190} h={24} tone="teal" size={11.5} text="R_{1}, R_{2}, R_{3}, R_{4} ∈ ℝ"/>
  </Box>
  <Line d="M731 178 V206" tone="purple"/>
  <Box x={598} y={206} w={266} h={102} tone="teal" size={14.5} subSize={13.5}
   title={t('组内相对优势  Â_{i}','Group Advantage  Â_{i}')}
   sub="Â_{i} = (R_{i} − μ_{R}) / (σ_{R} + 10^{-4})"
   info={t('以同一张图 4 条候选的均值 μ_R 为基线、标准差 σ_R 做归一化，彻底省去 Critic 价值网络；高分句 Â_i > 0 正激励，低分句 Â_i < 0 负抑制。','Subtracts intra-image mean μ_R and divides by std σ_R + 10⁻⁴, eliminating the Critic head.')}/>
  <Line d="M731 308 V332" tone="teal"/>
  <Box x={598} y={332} w={266} h={62} tone="gray" size={13.5} subSize={12.5}
   title={t('广播至句内所有词位','Broadcast to tokens')}
   sub="Â_{i,t} = Â_{i},   ∀ t ∈ {1, …, L_{i}}"/>

  {/* Panel 4: Clipped Surrogate + KL + Actor Update */}
  <Line d="M864 363 H889 V96 H914" tone="teal"/>
  <Line d="M548 351 H573 V434 H1045 V414" tone="gray" dashed/>
  <Box x={914} y={54} w={262} h={84} tone="orange" size={14.5} subSize={13}
   title={t('重要性采样比率','Importance ratio')}
   sub="r_{i,t}(θ) = π_{θ}(y_{i,t}) / π_{old}(y_{i,t})"
   info={t('衡量新旧策略在已采样词 y_{i,t} 上的概率比值，限制在 [1−ε, 1+ε] = [0.8, 1.2] 内避免单步策略崩塌。','Probability ratio between updated policy π_θ and cached rollout policy π_old, clipped to [0.8, 1.2].')}/>
  <Line d="M1045 138 V164" tone="orange"/>
  <Box x={914} y={164} w={262} h={114} tone="orange" size={14} subSize={12.5}
   title={t('GRPO 裁剪目标 + KL','Clipped GRPO + KL')}
   sub="ℒ = −min(r Â, clip(r) Â) + β D_{KL}"
   info={t('固定采样概率内循环更新 2 次（clip ε=0.2，β=0.02），KL 项 D_KL(π_θ ‖ π_ref) 由冻结 Reference Model 提供，训练 10 轮按验证集选优。','2 inner updates per batch (ε=0.2, β=0.02) with KL penalty D_KL(π_θ ‖ π_ref) against frozen π_ref.')}>
   <Pill x={946} y={244} w={198} h={24} tone="blue" size={11.5} text="D_{KL}(π_{θ} ‖ π_{ref})"/>
  </Box>
  <Line d="M1045 278 V304" tone="orange"/>
  <Box x={914} y={304} w={262} h={90} tone="navy" size={14.5} subSize={12.5}
   title={t('仅更新 Actor 参数 θ','Update Actor θ only')}
   sub={composite?'GRPO-2 · CIDEr 68.70 · SPICE 17.97':'GRPO-1 · CIDEr 68.93 · B4 8.00'}
   info={t('反向传播仅更新 Actor 解码器参数 θ，更新后成为下一批采样的 π_old；测试时统一用 Beam-5 解码。','Backprop updates only Actor decoder weights θ; test decoding uses Beam-5.')}/>
 </>
}

export default function RlFigure({en,initialMode=1}){
 const [mode,setMode]=useState(initialMode)
 const t=(a,b)=>en?b:a
 return <Figure {...{en,mode}} onMode={setMode}
  modes={[t('GRPO-1 · 单一奖励','GRPO-1 · Single'),t('GRPO-2 · 综合奖励','GRPO-2 · Composite')]}
  title={mode?t('任务三强化学习 · GRPO 具体实现（综合奖励）','Task 3 · RL: GRPO Implementation (Composite Reward)'):t('任务三强化学习 · GRPO 具体实现（单一奖励）','Task 3 · RL: GRPO Implementation (Single Reward)')}
  subtitle={t('Actor / Reference / 规则 Reward 三组件 · G=4 在线采样 · 组内优势构造 · 裁剪 KL 更新','Actor / Reference / Rule Reward · G=4 rollout · Group advantage · Clipped KL update')}
  delta={mode
   ?t('综合奖励（GRPO-2）：在单句 CIDEr-D 外加入菜名命中、细节词 F1 与重复惩罚，取得最高 SPICE (17.97) 与 ROUGE-L (33.26)。','Composite reward (GRPO-2): adds dish hit, detail F1, and repetition penalty, achieving best SPICE (17.97) and ROUGE-L (33.26).')
   :t('单一奖励（GRPO-1）：直接使用单句 CIDEr-D 经组内标准化构造优势，取得最高 CIDEr-D (68.93) 与 BLEU-4 (8.00)。','Single reward (GRPO-1): uses sentence CIDEr-D with group-normalized advantage, reaching best CIDEr-D (68.93) and BLEU-4 (8.00).')}
  height={446}
  legend={[['orange',t('可训练 Actor 与目标更新','Trainable Actor & update')],['blue',t('冻结 Reference Model','Frozen Reference π_ref')],['teal',t('规则 Reward / 采样 / 优势','Rule Reward / rollout / Â')],['purple',t('奖励函数','Reward')],['navy',t('策略输出','Output')]]}
  intro={t('点击 Actor、Reference Model、Reward Model、采样与优势公式模块可查看完整公式与超参数细节。','Click any component block to inspect exact formulas and hyperparameters.')}>
  <GrpoImpl en={en} composite={mode===1}/>
 </Figure>
}
