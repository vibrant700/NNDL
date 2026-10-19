'''
加载ResNet-18的预训练权重，去掉全局平均池化和输出层，
将卷积层的(B,512,7,7)输出重新排布成(B,49,512)。
'''
import os
import torch
import torch.nn as nn
from torchvision.models import resnet18
from pathlib import Path
resnet_dir=Path(__file__).resolve().parent/'model'/'resnet18-f37072fd.pth'

class ResNetBackbone(nn.Module):
    def __init__(self,weight_path=None):
        super().__init__()
        resnet=resnet18(weights=None)
        if weight_path and os.path.exists(weight_path):
            state_dict=torch.load(weight_path,map_location='cpu')
            resnet.load_state_dict(state_dict)
        else:
            print("ResNetBackbone未找到权重文件")
        self.features=nn.Sequential(
            resnet.conv1,
            resnet.bn1,
            resnet.relu,
            resnet.maxpool,
            resnet.layer1,
            resnet.layer2,
            resnet.layer3,
            resnet.layer4
        )
        for p in self.features.parameters():
            p.requires_grad=False
    def forward(self,x):
        x = self.features(x)
        x = x.flatten(2).permute(0,2,1)
        return x   # (N, 49, 512)
    def train(self,mode=True):
        super().train(mode)
        self.features.eval()
        return self

resnet_backbone=ResNetBackbone(resnet_dir)