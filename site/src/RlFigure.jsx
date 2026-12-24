import React,{useState} from 'react'
import {Figure,Panel,Box,Pill,Line,Txt} from './FigureKit.jsx'

function GrpoImpl({en,composite}){
 const t=(a,b)=>en?b:a
 return <>
  <Panel x={6} y={6} w={278} h={408} title={t('①  加载的三大核心组件','①  Loaded GRPO components')} badge={t('免 Critic 网络','Critic-Free')}/>
  <Panel x={298} y={6} w={268} h={408} title={t('②  组内在线数据采样','②  Group online rollout')} badge="G = 4 · T = 1.0"/>
  <Panel x={580} y={6} w={302} h={408} title={t('③  奖励打分与优势构造','③  Reward & advantage')} badge={composite?t('综合奖励','Composite'):t('单一奖励','Single')}/>
  <Panel x={896} y={6} w={298} h={408} title={t('④  裁剪目标与策略更新','④  Clipped update & KL')} badge="ε=0.2 · β=0.02"/>

  {/* Panel 1: Actor, Reference Model, Reward Model */}
  <Box x={22} y={54} w={246} h={96} tone="orange" size={15} subSize={12} title={t('Actor · 策略模型  π_θ','Actor · Policy  π_θ')} sub={t('唯一可训练 · 仅解冻解码器','Trainable decoder only · lr=1e-5')}
   info={t('从监督训练基线初始化：冻结 ViT-B/16 特征与视觉投影层，仅解冻 Transformer 解码器参数 θ，使用 Adam (lr=1e-5) 更新。','Initialized from supervised baseline: freezes ViT-B/16 and visual projection; trains only the Transformer decoder parameters θ with Adam (lr=1e-5).')}/>

  <Box x={22} y={172} w={246} h={96} tone="blue" dashed size={15} subSize={12} title={t('Reference Model · π_ref','Reference Model · π_ref')} sub={t('冻结深拷贝 · 计算逐词 KL 锚点','Frozen copy · Token KL anchor')}
   info={t('完整深拷贝一份初始监督基线解码器并全程冻结梯度，仅在更新阶段前向计算 log π_ref(y_t|y_<t, I)，防止策略偏离自然语言分布。','Frozen deep copy of the initial supervised decoder; runs forward passes only to compute log π_ref for the KL penalty.')}/>

  <Box x={22} y={290} w={246} h={104} tone="teal" size={15} subSize={12} title={t('Reward Model · 规则打分器','Reward Model · Rule Scorer')} sub={t('无神经网络 · 17,889 训练句 IDF','No neural RM · Train-IDF scorer')}
   info={t('不训练神经网络 Reward Model 也不建 Critic 价值头：启动时用 17,889 条训练参考预先拟合 IDF 词典，在线按精确规则给出每条候选句的标量奖励 R_i。','No neural reward model or Critic head: pre-fits IDF on 17,889 training captions and scores sampled captions deterministically.')}/>

  {/* Panel 2: Group Rollout */}
  <Line d="M268 102 H316" tone="orange"/>
  <Box x={316} y={54} w={232} h={84} tone="gray" size={14.5} subSize={12} title={t('单图输入与解码起点','Batch input & start')} sub={t('每批 32 张图 · 从 <bos> 出发','Batch = 32 dishes · From <bos>')}
   info={t('训练时每批取 32 张食物图（缓存的 196×768 ViT 特征），仅凭图像特征与历史词自回归生成，不输入真实参考句。','Each training batch draws 32 images (cached 196×768 ViT features) and generates autoregressively from <bos> without seeing ground truth.')}/>
  <Line d="M432 138 V164" tone="orange"/>
  <Box x={316} y={164} w={232} h={118} tone="teal" size={14.5} subSize={12} title={t('同图采样 G = 4 条候选','Sample G = 4 captions')} sub={t('c₁, c₂, c₃, c₄ ~ π_old(·|I)','c₁…c₄ ~ π_old(·|I) · ≤30 tok')}
   info={t('由当前旧策略 π_old 按温度 T=1.0 独立采样 4 条完整句子（遇 <eos> 或满 30 token 终止），同一张图构成一个相对比较组。','Samples 4 independent captions per image at temperature 1.0 (stopping at <eos> or 30 tokens) to form one intra-image group.')}>
   <Pill x={338} y={248} w={188} h={24} tone="gray" size={11.5} text={t('每批共采样 32×4 = 128 句','32 × 4 = 128 rollouts / batch')}/>
  </Box>
  <Line d="M432 282 V308" tone="teal"/>
  <Box x={316} y={308} w={232} h={86} tone="gray" size={14} subSize={12} title={t('缓存旧策略对数概率','Cache old log-probs')} sub="log π_old(y_{i,t} | y_{i,<t}, I)"
   info={t('固定保存采样当刻的逐 token 对数概率 log π_old，供第 ④ 步在固定样本上连续做 2 次裁剪策略梯度更新。','Caches token-level log π_old at sampling time so Step 4 can perform 2 inner clipped policy updates on the same rollouts.')}/>

  {/* Panel 3: Reward & Group Advantage */}
  <Line d="M548 206 H573 V116 H598" tone="teal"/>
  <Line d="M268 342 H290 V424 H731 V414" tone="teal" dashed/>
  <Box x={598} y={54} w={266} h={124} tone={composite?'navy':'purple'} size={14.5} subSize={12}
   title={composite?t('综合奖励函数  R_i (GRPO-2)','Composite Reward  R_i (GRPO-2)'):t('单一奖励函数  R_i (GRPO-1)','Single Reward  R_i (GRPO-1)')}
   sub={composite?'CIDEr-D + 0.5·菜名 + 0.5·细节F1 − 0.5·重复':'R_i = CIDEr-D(c_i, y*)   (0–10, σ=6)'}
   info={composite
    ?t('综合奖励（GRPO-2）：在单句 CIDEr-D 基础上，加入 0.5×菜名连续命中 + 0.5×食材/颜色/质地细节词 F1 − 0.5×多余三元组重复比例，三项辅助各在 [0,1]。','Composite reward (GRPO-2): sentence CIDEr-D + 0.5·dish_hit + 0.5·detail_F1 − 0.5·trigram_repeat, each auxiliary term bounded in [0, 1].')
    :t('单一奖励（GRPO-1）：直接使用与 pycocoevalcap 对齐的单句 CIDEr-D（0–10 尺度，长度惩罚 σ=6）作为每条候选句的标量打分。','Single reward (GRPO-1): sentence-level CIDEr-D (0–10 scale, length penalty σ=6) using pre-fitted training-set IDF.')}>
   <Pill x={618} y={142} w={226} h={24} tone="teal" size={11.5} text={t('同图 4 句分别得标量 R₁, R₂, R₃, R₄','Outputs 4 scalar scores R₁…R₄')}/>
  </Box>
  <Line d="M731 178 V206" tone="purple"/>
  <Box x={598} y={206} w={266} h={102} tone="teal" size={14.5} subSize={13}
   title={t('组内标准化相对优势  Â_i','Group-Normalized Advantage  Â_i')}
   sub="Â_i = (R_i − mean(R)) / (std(R) + 10⁻⁴)"
   info={t('GRPO 核心构造：以同一张图 4 条候选的均值 μ_R 为基线、标准差 σ_R 做归一化，彻底省去 Critic 价值网络；高分句 Â_i > 0 正激励，低分句 Â_i < 0 负抑制。','Core GRPO advantage: subtracts intra-image mean μ_R and divides by std σ_R + 1e-4, eliminating Critic variance; above-mean captions get positive advantage.')}/>
  <Line d="M731 308 V332" tone="teal"/>
  <Box x={598} y={332} w={266} h={62} tone="gray" size={13.5} subSize={12}
   title={t('句级优势广播至所有 Token','Broadcast Â_i to all tokens')}
   sub={t('第 i 句第 t 词均共享标量  Â_{i,t} = Â_i','Every token t in caption i shares Â_i')}/>

  {/* Panel 4: Clipped Surrogate + KL + Actor Update */}
  <Line d="M864 363 H888 V98 H914" tone="teal"/>
  <Line d="M548 351 H572 V434 H1045 V414" tone="gray" dashed/>
  <Box x={914} y={54} w={262} h={84} tone="orange" size={14.5} subSize={12.5}
   title={t('重要性采样比率  r_{i,t}(θ)','Importance ratio  r_{i,t}(θ)')}
   sub="r_{i,t} = π_θ(y_{i,t}) / π_old(y_{i,t})"
   info={t('衡量新旧策略在已采样词 y_{i,t} 上的概率比值，限制在 [1−ε, 1+ε] = [0.8, 1.2] 内避免单步策略崩塌。','Probability ratio between updated policy π_θ and cached rollout policy π_old, clipped to [0.8, 1.2].')}/>
  <Line d="M1045 138 V164" tone="orange"/>
  <Box x={914} y={164} w={262} h={114} tone="orange" size={14} subSize={12}
   title={t('GRPO 裁剪损失 + KL 约束','Clipped GRPO + KL objective')}
   sub="−min(r·Â, clip(r,0.8,1.2)·Â) + β·KL"
   info={t('固定同一批采样概率内循环更新 2 次（clip ε=0.2，KL 系数 β=0.02），KL 项由冻结的 Reference Model π_ref 提供，每组训练 10 轮按验证集 CIDEr-D 选最佳。','Runs 2 inner updates per batch with clip ε=0.2 and β=0.02 KL penalty against frozen π_ref; trained for 10 epochs, selecting best val CIDEr-D.')}>
   <Pill x={934} y={244} w={222} h={24} tone="blue" size={11.5} text={t('KL(π_θ || π_ref) 来自冻结 π_ref','KL anchor from frozen π_ref')}/>
  </Box>
  <Line d="M1045 278 V304" tone="orange"/>
  <Box x={914} y={304} w={262} h={90} tone="navy" size={14.5} subSize={12.5}
   title={t('反向传播仅更新 Actor  π_θ','Backprop updates Actor π_θ only')}
   sub={composite?'GRPO-2 · CIDEr 68.70 · SPICE 17.97':'GRPO-1 · CIDEr 68.93 · B4 8.00'}
   info={t('更新后 π_θ 成为下一批采样的 π_old；测试时统一用 Beam-5（最长 30 token）解码。','Updated π_θ becomes π_old for the next batch; test evaluation uses identical Beam-5 decoding.')}/>

  {/* Clean top return gutter (y=446) from Step 4 back to Actor & KL from Ref */}
  <Txt x={600} y={450} size={12} tone="gray">
   {t('底部虚线：Reward Model 规则打分器喂给第 ③ 步；缓存的旧对数概率 log π_old 与冻结 π_ref 共同喂给第 ④ 步计算裁剪损失与 KL 约束','Dashed feeds: Rule Reward Scorer feeds Step 3; cached log π_old and frozen π_ref feed Step 4 clipped loss & KL')}
  </Txt>
 </>
}

export default function RlFigure({en,initialMode=1}){
 const [mode,setMode]=useState(initialMode)
 const t=(a,b)=>en?b:a
 return <Figure {...{en,mode}} onMode={setMode}
  modes={[t('GRPO-1 · 单一奖励实现','GRPO-1 · Single Reward'),t('GRPO-2 · 综合奖励实现','GRPO-2 · Composite Reward')]}
  title={mode?t('任务三强化学习 · GRPO 具体实现（综合奖励）','Task 3 · RL: GRPO Implementation (Composite Reward)'):t('任务三强化学习 · GRPO 具体实现（单一奖励）','Task 3 · RL: GRPO Implementation (Single Reward)')}
  subtitle={t('明确拆解三大加载组件（Actor / Reference / 规则 Reward）、G=4 组内采样、相对优势构造与裁剪 KL 更新','Explicit breakdown of Actor / Reference / Rule Reward components, G=4 rollout, group advantage & clipped KL update')}
  delta={mode
   ?t('综合奖励实现（GRPO-2）：Reward Model 在单句 CIDEr-D 外加入菜名命中、细节词 F1 与重复惩罚，取得最高 SPICE (17.97) 与 ROUGE-L (33.26)。','Composite reward (GRPO-2): adds dish hit, detail F1, and repetition penalty to CIDEr-D, achieving best SPICE (17.97) and ROUGE-L (33.26).')
   :t('单一奖励实现（GRPO-1）：Reward Model 直接计算单句 CIDEr-D (0–10, σ=6)，经组内标准化构造优势 Â_i，取得最高 CIDEr-D (68.93) 与 BLEU-4 (8.00)。','Single reward (GRPO-1): uses sentence CIDEr-D (0–10, σ=6) with group-normalized advantage Â_i, reaching best CIDEr-D (68.93) and BLEU-4 (8.00).')}
  height={464}
  legend={[['orange',t('可训练 Actor 与目标更新','Trainable Actor & update')],['blue',t('冻结 Reference Model π_ref','Frozen Reference π_ref')],['teal',t('规则 Reward / 采样 / 优势','Rule Reward / rollout / Â')],['purple',t('奖励函数定义','Reward formula')],['navy',t('最终策略输出','Final policy')]]}
  intro={t('点击 Actor、Reference Model、Reward Model、采样与优势公式任意模块可查看具体超参数与实现细节；可切换或并排对比两种奖励函数。','Click Actor, Reference Model, Reward Model, rollout, or advantage blocks for exact hyperparameters and implementation details.')}>
  <GrpoImpl en={en} composite={mode===1}/>
 </Figure>
}
