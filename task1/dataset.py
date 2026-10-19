import re
from collections import Counter
from pathlib import Path

import torch
from datasets import load_dataset
from torch.nn.utils.rnn import pad_sequence
from torch.utils.data import DataLoader,Dataset
from torchvision.transforms import v2 as T


DATA_DIR=Path(__file__).resolve().parents[1]/'Food500Cap'/'data'
train_files=sorted(str(path) for path in DATA_DIR.glob('train-*.parquet'))
test_files=sorted(str(path) for path in DATA_DIR.glob('test-*.parquet'))

ds=load_dataset('parquet',data_files={'train':train_files,'test':test_files})
split=ds['train'].train_test_split(test_size=0.1,seed=42)
train_data=split['train']
valid_data=split['test']
test_data=ds['test']


# 分词器：分词后全转为小写
def tokenize(text):
    return re.findall(r"[a-z0-9]+(?:'[a-z]+)?|[^\w\s]",text.lower())
#构建词表
class Vocab:
    def __init__(self,captions,min_freq=2):
        counter=Counter(word for text in captions for word in tokenize(text))
        words=sorted(word for word,count in counter.items() if count>=min_freq)
        self.itos=['<pad>','<bos>','<eos>','<unk>']+words
        self.stoi={word:i for i,word in enumerate(self.itos)}
        self.pad_id,self.bos_id,self.eos_id,self.unk_id=range(4)

    def __len__(self):
        return len(self.itos)

    def encode(self,text):
        ids=[self.stoi.get(word,self.unk_id) for word in tokenize(text)]
        return [self.bos_id]+ids+[self.eos_id]

    def decode(self,ids):
        words=[]
        for i in ids:
            word=self.itos[int(i)]
            if word=='<eos>':
                break
            if word not in ('<pad>','<bos>'):
                words.append(word)
        return ' '.join(words)
#只用训练集的样本来构建词表
vocab=Vocab(train_data['caption'])

#数据处理
transform=T.Compose([
    T.ToImage(),
    T.Resize(256,antialias=True),
    T.CenterCrop(224),
    T.ToDtype(torch.float32,scale=True),
    T.Normalize(mean=[0.485,0.456,0.406],std=[0.229,0.224,0.225])#采用该模型预训练时使用的均值和标准差,遵循预训练的标准
])

class FoodCaptionDataset(Dataset):
    def __init__(self,data,vocab,transform):
        self.data=data
        self.vocab=vocab
        self.transform=transform

    def __len__(self):
        return len(self.data)

    def __getitem__(self,index):
        sample=self.data[index]
        image=self.transform(sample['image'].convert('RGB'))#单样本的图像处理
        caption=torch.tensor(self.vocab.encode(sample['caption']))#对单样本的描述分词，编码
        return image,caption,sample['caption']

train_set=FoodCaptionDataset(train_data,vocab,transform)
valid_set=FoodCaptionDataset(valid_data,vocab,transform)
test_set=FoodCaptionDataset(test_data,vocab,transform)

#构建dataloader
def collate_fn(batch):
    images,captions,texts=zip(*batch)
    images=torch.stack(images)
    lengths=torch.tensor([len(caption) for caption in captions])
    captions=pad_sequence(captions,batch_first=True,padding_value=vocab.pad_id)
    return images,captions,lengths,texts

train_loader=DataLoader(train_set,batch_size=32,shuffle=True,collate_fn=collate_fn,num_workers=0)
valid_loader=DataLoader(valid_set,batch_size=32,shuffle=False,collate_fn=collate_fn,num_workers=0)
test_loader=DataLoader(test_set,batch_size=32,shuffle=False,collate_fn=collate_fn,num_workers=0)
