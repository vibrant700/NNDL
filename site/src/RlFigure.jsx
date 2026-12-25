import React,{useState} from 'react'
import {Figure,Panel,Box,Pill,Line,Photo,Txt} from './FigureKit.jsx'

function GrpoImpl({en,composite,photo}){
 const t=(a,b)=>en?b:a
 const rollouts=[
  ['c_{1}',`"ramen with soft egg & green onions."`,'R_{1}=2.8  ·  Â_{1}=+1.32','teal',t('细节丰富、菜名准确：组内得分最高，优势 Â₁ = +1.32，更新时显著提高该句各词概率。','Rich details & exact dish name: highest group score (Â₁ = +1.32), strongly reinforced.')],
  ['c_{2}',`"noodles in broth with sliced pork."`,'R_{2}=2.3  ·  Â_{2}=+0.59','teal',t('描述合理但略缺细节：高于组均值 μ_R = 1.90，获得正向优势 Â₂ = +0.59。','Accurate but less detailed: above group mean μ_R = 1.90, positively reinforced (Â₂ = +0.59).')],
  ['c_{3}',`"a bowl of soup with food on table."`,'R_{3}=1.4  ·  Â_{3}=−0.73','gray',t('泛化笼统、丢失菜名与配料：低于组均值，获得负向优势 Â₃ = −0.73 被抑制。','Generic caption missing dish name & ingredients: below mean, suppressed (Â₃ = −0.73).')],
  ['c_{4}',`"noodles noodles in bowl with noodles."`,'R_{4}=1.1  ·  Â_{4}=−1.17','red',t('出现三词重复崩坏：得分最低且触发重复惩罚，优势 Â₄ = −1.17 被强力压低概率。','Degenerate repetition: lowest score (Â₄ = −1.17), strongly penalized during update.')]
 ]
 return <>
  <Panel x={6} y={6} w={254} h={416} title={t('①  加载的核心组件','①  GRPO components')} badge={t('免 Critic','Critic-Free')}/>
  <Panel x={274} y={6} w={326} h={416} title={t('②  组内在线采样示例','②  Group rollout example')} badge="G = 4 · T = 1.0"/>
  <Panel x={614} y={6} w={284} h={416} title={t('③  奖励与优势构造','③  Reward & advantage')} badge={composite?t('综合奖励','Composite'):t('单一奖励','Single')}/>
  <Panel x={912} y={6} w={282} h={416} title={t('④  裁剪目标与更新','④  Clipped KL update')} badge="ε = 0.2 · β = 0.02"/>

  {/* Panel 1: Actor, Reference Model, Reward Model */}
  <Box x={20} y={54} w={226} h={98} tone="orange" size={14.5} subSize={12} title={t('Actor · 策略模型 π_{θ}','Actor · Policy π_{θ}')} sub={t('唯一可训练 · 仅解冻解码器','Trainable decoder · lr = 10^{-5}')}
   info={t('从监督训练基线初始化：冻结 ViT-B/16 特征与视觉投影层，仅解冻 Transformer 解码器参数 θ，使用 Adam (lr=1e-5) 更新。','Initialized from supervised baseline: freezes ViT-B/16 and visual projection; trains only the Transformer decoder parameters θ with Adam (lr=1e-5).')}/>

  <Box x={20} y={174} w={226} h={98} tone="blue" dashed size={14.5} subSize={11.5} title="Reference · π_{ref}" sub={t('冻结 ViT-B/16 + Transformer 基线','Frozen ViT-B/16 + Transformer')}
   info={t('具体模型为任务一最优监督基线（ViT-B/16 + 2 层 Pre-LN Transformer 解码器）的完整冻结深拷贝：全程不更新参数，仅前向计算 log π_ref(y_t|y_<t, I) 作为 KL 约束锚点。','Frozen deep copy of the supervised ViT-B/16 + 2-layer Pre-LN Transformer baseline; runs forward passes only to compute log π_ref for the KL penalty.')}/>

  <Box x={20} y={294} w={226} h={108} tone="teal" size={14.5} subSize={12} title={t('Reward · 规则打分器','Reward · Rule Scorer')} sub={t('无神经网络 · 训练 IDF 词典','Deterministic · Train-set IDF')}
   info={t('不训练神经网络 Reward Model 也不建 Critic 价值头：启动时用 17,889 条训练参考预先拟合 IDF 词典，在线按精确规则给出每条候选句的标量奖励 R_i。','No neural reward model or Critic head: pre-fits IDF on 17,889 training captions and scores sampled captions deterministically.')}/>

  {/* Panel 2: Concrete Ramen Rollout Example (G=4) */}
  <Line d="M246 102 H290" tone="orange"/>
  <Photo x={290} y={54} w={92} h={70} src={photo}/>
  <Box x={392} y={54} w={194} h={70} tone="gray" size={13.5} subSize={11.5} title={t('同图采样 G = 4 条','Sample G = 4 captions')} sub="c_{i} ~ π_{old}(· | I) · ≤30 tok"
   info={t('对每张训练图（每批 32 张），由当前旧策略 π_old 按温度 T=1.0 独立采样 4 条候选，同时缓存旧对数概率 log π_old。','For each training dish (batch=32), samples 4 independent captions at T=1.0 and caches old token log-probs.')}/>

  {rollouts.map(([cid,sent,score,tone,info],i)=>{
   const y=140+i*66
   return <Box key={cid} x={290} y={y} w={296} h={58} tone={tone} size={12.5} subSize={11.5} title={`${cid}: ${sent}`} sub={score} info={info}/>
  })}

  {/* Panel 3: Reward & Group Advantage */}
  <Line d="M586 240 H607 V114 H630" tone="teal"/>
  <Line d="M246 348 H267 V434 H756 V422" tone="teal" dashed/>
  <Box x={630} y={54} w={252} h={120} tone={composite?'navy':'purple'} size={14.5} subSize={12}
   title={composite?t('综合奖励  R_{i} (GRPO-2)','Composite Reward  R_{i}'):t('单一奖励  R_{i} (GRPO-1)','Single Reward  R_{i}')}
   sub={composite?'S_{CIDEr} + 0.5 S_{cat} + 0.5 S_{det} − 0.5 P_{rep}':'R_{i} = S_{CIDEr}(c_{i}, y^{*})'}
   info={composite
    ?t('综合奖励（GRPO-2）：R_i = S_CIDEr + 0.5·S_cat（菜名命中）+ 0.5·S_det（细节词 F1）− 0.5·P_rep（多余三元组重复率），三项辅助均在 [0,1]。','Composite reward (GRPO-2): S_CIDEr + 0.5·S_cat (dish hit) + 0.5·S_det (detail F1) − 0.5·P_rep (trigram repeat).')
    :t('单一奖励（GRPO-1）：直接使用与 pycocoevalcap 对齐的单句 CIDEr-D（0–10 尺度，σ=6）作为标量奖励。','Single reward (GRPO-1): sentence-level CIDEr-D (0–10 scale, σ=6) using training-set IDF.')}>
   <Pill x={662} y={138} w={188} h={24} tone="teal" size={11.5} text="μ_{R} = 1.90,  σ_{R} = 0.68"/>
  </Box>
  <Line d="M756 174 V204" tone="purple"/>
  <Box x={630} y={204} w={252} h={108} tone="teal" size={14.5} subSize={13}
   title={t('组内相对优势  Â_{i}','Group Advantage  Â_{i}')}
   sub="Â_{i} = (R_{i} − μ_{R}) / (σ_{R} + 10^{-4})"
   info={t('以同图 4 条候选的均值 μ_R 为基线、标准差 σ_R 做归一化，省去 Critic 价值网络；高分句 Â_i > 0 正激励，低分句 Â_i < 0 负抑制。','Subtracts intra-image mean μ_R and divides by std σ_R + 10⁻⁴, eliminating the Critic head.')}>
   <Pill x={644} y={278} w={224} h={24} tone="gray" size={11} text="+1.32, +0.59, −0.73, −1.17"/>
  </Box>
  <Line d="M756 312 V338" tone="teal"/>
  <Box x={630} y={338} w={252} h={64} tone="gray" size={13.5} subSize={12.5}
   title={t('广播至句内所有词位','Broadcast to tokens')}
   sub="Â_{i,t} = Â_{i},   ∀ t ∈ {1, …, L_{i}}"/>

  {/* Panel 4: Clipped Surrogate + KL + Actor Update */}
  <Line d="M882 370 H905 V96 H928" tone="teal"/>
  <Box x={928} y={54} w={250} h={84} tone="orange" size={14.5} subSize={12.5}
   title={t('重要性采样比率','Importance ratio')}
   sub="r_{i,t}(θ) = π_{θ}(y_{i,t}) / π_{old}(y_{i,t})"
   info={t('衡量新旧策略在已采样词 y_{i,t} 上的概率比值，限制在 [1−ε, 1+ε] = [0.8, 1.2] 内避免单步策略崩塌。','Probability ratio between updated policy π_θ and cached rollout policy π_old, clipped to [0.8, 1.2].')}/>
  <Line d="M1053 138 V164" tone="orange"/>
  <Box x={928} y={164} w={250} h={116} tone="orange" size={14} subSize={12}
   title={t('GRPO 裁剪目标 + KL','Clipped GRPO + KL')}
   sub="ℒ = −min(r Â, clip(r) Â) + β D_{KL}"
   info={t('固定采样概率内循环更新 2 次（clip ε=0.2，β=0.02），KL 项 D_KL(π_θ ‖ π_ref) 由冻结 Reference Model 提供，训练 10 轮按验证集选优。','2 inner updates per batch (ε=0.2, β=0.02) with KL penalty D_KL(π_θ ‖ π_ref) against frozen π_ref.')}>
   <Pill x={954} y={244} w={198} h={24} tone="blue" size={11.5} text="D_{KL}(π_{θ} ‖ π_{ref})"/>
  </Box>
  <Line d="M1053 280 V308" tone="orange"/>
  <Box x={928} y={308} w={250} h={94} tone="navy" size={14.5} subSize={12.5}
   title={t('仅更新 Actor 参数 θ','Update Actor θ only')}
   sub="θ ← θ − η ∇ℒ  ·  π_{old} ← π_{θ}"
   info={t('反向传播仅更新 Actor 解码器参数 θ（拉高 c₁、c₂ 概率，压低 c₃、c₄ 概率）；测试时统一用 Beam-5 解码。','Backprop updates only Actor decoder weights θ (reinforcing c₁/c₂ and suppressing c₃/c₄); test uses Beam-5.')}/>
 </>
}

export default function RlFigure({en,initialMode=1}){
 const [mode,setMode]=useState(initialMode)
 const t=(a,b)=>en?b:a
 const photo=(window.DEMO_DATA.captions.find(x=>x.id===3782)||window.DEMO_DATA.captions[0]).image
 return <Figure {...{en,mode}} onMode={setMode}
  modes={[t('GRPO-1 · 单一奖励','GRPO-1 · Single'),t('GRPO-2 · 综合奖励','GRPO-2 · Composite')]}
  title={mode?t('GRPO 具体实现（综合奖励）','GRPO Implementation (Composite Reward)'):t('GRPO 具体实现（单一奖励）','GRPO Implementation (Single Reward)')}
  subtitle={t('Actor / Reference / 规则 Reward 三组件 · G=4 样例采样 · 组内优势构造 · 裁剪 KL 更新','Actor / Reference / Rule Reward · G=4 rollout example · Group advantage · Clipped KL update')}
  delta={mode
   ?t('综合奖励（GRPO-2）：在单句 CIDEr-D 外加入菜名命中、细节词 F1 与重复惩罚，取得最高 SPICE (17.97) 与 ROUGE-L (33.26)。','Composite reward (GRPO-2): adds dish hit, detail F1, and repetition penalty, achieving best SPICE (17.97) and ROUGE-L (33.26).')
   :t('单一奖励（GRPO-1）：直接使用单句 CIDEr-D 经组内标准化构造优势，取得最高 CIDEr-D (68.93) 与 BLEU-4 (8.00)。','Single reward (GRPO-1): uses sentence CIDEr-D with group-normalized advantage, reaching best CIDEr-D (68.93) and BLEU-4 (8.00).')}
  height={446}
  legend={[['orange',t('可训练 Actor 与目标更新','Trainable Actor & update')],['blue',t('冻结 Reference Model','Frozen Reference π_ref')],['teal',t('正优势 / 规则 Reward','Positive Â / Rule Reward')],['red',t('负优势重复样本','Negative Â rollout')],['navy',t('策略输出','Output')]]}
  intro={t('以拉面样例示意同图 G=4 组内采样：高分候选 c₁、c₂ 获正优势强化，低分与重复候选 c₃、c₄ 获负优势抑制；点选任一模块查看细节。','Illustrated with a ramen dish (G=4 rollouts): high-reward c₁/c₂ receive positive advantage while generic/repetitive c₃/c₄ are suppressed.')}>
  <GrpoImpl en={en} composite={mode===1} photo={photo}/>
 </Figure>
}
