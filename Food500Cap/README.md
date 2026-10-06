---
dataset_info:
  features:
  - name: image
    dtype: image
  - name: cat
    dtype: string
  - name: caption
    dtype: string
  splits:
  - name: train
    num_bytes: 3004559279.747
    num_examples: 19877
  - name: test
    num_bytes: 601407879.384
    num_examples: 4938
  download_size: 3000710601
  dataset_size: 3605967159.131
configs:
- config_name: default
  data_files:
  - split: train
    path: data/train-*
  - split: test
    path: data/test-*
---
# Dataset Card for "caps_data_2"

[More Information needed](https://github.com/huggingface/datasets/blob/main/CONTRIBUTING.md#how-to-contribute-to-the-dataset-cards)