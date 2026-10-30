#训练与验证的通用函数，method1和method2共享
import torch
import torch.nn as nn
import json
from pathlib import Path

#计算一个epoch的训练损失
def train_one_epoch(model,loader,criterion,optimizer,device,vocab):
    model.train()
    total_loss,total_tokens=0,0
    for images,captions,_,_ in loader:
        images=images.to(device)
        captions=captions.to(device)
        inputs=captions[:,:-1]
        targets=captions[:,1:]

        optimizer.zero_grad()
        outputs=model(images,inputs)
        loss=criterion(outputs.reshape(-1,len(vocab)),targets.reshape(-1))
        loss.backward()
        nn.utils.clip_grad_norm_(model.parameters(),5.0)#梯度裁剪
        optimizer.step()

        tokens=(targets!=vocab.pad_id).sum().item()
        total_loss+=loss.item()*tokens
        total_tokens+=tokens
    return total_loss/total_tokens

#计算验证集损失
def evaluate(model,loader,criterion,device,vocab):
    model.eval()
    total_loss,total_tokens=0,0
    with torch.no_grad():
        for images,captions,_,_ in loader:
            images=images.to(device)
            captions=captions.to(device)
            inputs=captions[:,:-1]#去尾
            targets=captions[:,1:]#去首

            outputs=model(images,inputs)
            loss=criterion(outputs.reshape(-1,len(vocab)),targets.reshape(-1))
            tokens=(targets!=vocab.pad_id).sum().item()
            total_loss+=loss.item()*tokens
            total_tokens+=tokens
    return total_loss/total_tokens

#train
def train_model(model,train_loader,valid_loader,save_path,vocab,epochs=10,lr=1e-3):
    device=torch.device('cuda' if torch.cuda.is_available() else 'cpu')
    model=model.to(device)
    criterion=nn.CrossEntropyLoss(ignore_index=vocab.pad_id)
    trainable_params=[p for p in model.parameters() if p.requires_grad]#冻结的预训练层不更新
    optimizer=torch.optim.Adam(trainable_params,lr=lr)
    history={'train_loss':[],'valid_loss':[]}
    #每轮保存loss，文件名与当前路线的checkpoint对应
    history_path=Path(save_path).with_suffix('.history.json')
    best_loss=float('inf')
    for epoch in range(1,epochs+1):
        train_loss=train_one_epoch(model,train_loader,criterion,optimizer,device,vocab)
        valid_loss=evaluate(model,valid_loader,criterion,device,vocab)
        history['train_loss'].append(train_loss)
        history['valid_loss'].append(valid_loss)

        if valid_loss<best_loss:
            best_loss=valid_loss
            torch.save({
                'epoch':epoch,
                'model_state_dict':model.state_dict(),
                'train_loss':train_loss,
                'valid_loss':valid_loss
            },save_path)
        #无论是否刷新最佳loss，都保留本轮记录
        with open(history_path,'w',encoding='utf-8') as f:
            json.dump(history,f,ensure_ascii=False,indent=4)
        print(f'Epoch {epoch:02d}/{epochs}  train_loss={train_loss:.4f}  valid_loss={valid_loss:.4f}')
    return history
