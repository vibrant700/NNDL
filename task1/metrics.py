from pycocoevalcap.bleu.bleu import Bleu
from pycocoevalcap.meteor.meteor import Meteor
from pycocoevalcap.rouge.rouge import Rouge
from pycocoevalcap.cider.cider import Cider
from pycocoevalcap.spice.spice import Spice

#五类指标评估，两个方法共用
#当前Cider实现包含裁剪和长度惩罚，统一标为CIDEr-D
def compute_metrics(predictions,references):
    gts={i:[text] for i,text in enumerate(references)}
    res={i:[text] for i,text in enumerate(predictions)}
    scorers=[
        (Bleu(4),['BLEU-1','BLEU-2','BLEU-3','BLEU-4']),
        (Meteor(),'METEOR'),
        (Rouge(),'ROUGE-L'),
        (Cider(),'CIDEr-D'),
        (Spice(),'SPICE')
    ]
    results={}
    for scorer,names in scorers:
        score,_=scorer.compute_score(gts,res)
        if isinstance(names,list):#score,_=Bleu(4).compute_score(gts,res)中的score是四个分数组成的列表，eg:[0.6521,0.4873,0.3615,0.2748]
            for name,value in zip(names,score):
                results[name]=value#results加入eg:{'BLEU-1':0.6521,'BLEU-2':0.4873,'BLEU-3':0.3615,'BLEU-4':0.2748}
        else:
            results[names]=score
    return results#eg:{'BLEU-1': 0.6521,'BLEU-2': 0.4873,'BLEU-3': 0.3615,'BLEU-4': 0.2748,'METEOR': 0.2986……}


