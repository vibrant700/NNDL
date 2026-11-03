#模型需提供两个生成接口：
#  init_state(images)：编码图像并初始化生成状态，state的内容由各模型自定
#  step(words,state)：输入当前词(B,1)和状态，返回(logits,新状态)，logits形状(B,vocab_size)
import torch
from task1.dataset import tokenize

def generate(model,images,texts,vocab,device,max_length=30):
    model.eval()
    with torch.no_grad():
        images=images.to(device,non_blocking=True)
        state=model.init_state(images)#图像只编码一次
        words=torch.full((len(images),1),vocab.bos_id,dtype=torch.long,device=device)
        generated=[[] for _ in range(len(images))]
        finished=[False]*len(images)
        #逐步生成
        for _ in range(max_length):#(T)
            logits,state=model.step(words,state)#(B,V)每一步生成一个词
            logits[:,vocab.pad_id]=-float('inf')#禁止生成<pad>
            logits[:,vocab.bos_id]=-float('inf')#禁止生成<bos>
            next_words=logits.argmax(dim=-1)#(B)取概率最大的
            for i,word in enumerate(next_words.tolist()):
                if not finished[i]:
                    if word==vocab.eos_id:
                        finished[i]=True
                    else:
                        generated[i].append(word)
            if all(finished):#如果所有样本都生成了<eos>，则提前结束
                break
            words=next_words.unsqueeze(1)#(B,1)作为下一步的输入

        predictions=[vocab.decode(ids) for ids in generated]
        references=[' '.join(tokenize(text)) for text in texts]
        return predictions,references#predictions:预测的caption,references:标注的caption

#为整个loader生成描述
def generate_captions(model,loader,vocab,device,max_length=30):
    predictions,references=[],[]
    for images,_,_,texts in loader:
        batch_predictions,batch_references=generate(model,images,texts,vocab,device,max_length)
        predictions.extend(batch_predictions)
        references.extend(batch_references)
    return predictions,references
