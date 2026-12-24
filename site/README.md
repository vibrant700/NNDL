# Beyond the Plate

[课程演示](https://vibrant700.github.io/NNDL/) · [样例探索](https://vibrant700.github.io/NNDL/playground.html) · [架构与 Pi-Agent 轨迹](https://vibrant700.github.io/NNDL/methods.html#agent) · [测试集指标](https://vibrant700.github.io/NNDL/results.html)

GitHub Pages 使用 `codex/beyond-the-plate` 分支的 `/docs` 目录（拆分为 `index.html`、`playground.html`、`methods.html`、`results.html` 四个独立页面）。离线演示时，完整复制 `docs` 目录，双击其中的 `index.html`。无需模型权重、网络或本地服务。所有模型输出均为实验中保存的结果。

- **Playground** 包含 16 张 Food500Cap 测试图和 18 张 Nutrition5k 测试图。食材与营养两个视图共用餐盘，融合案例优先展示。
- **Methods → Pi-Agent** 按需加载 2,338 张训练图和 9,087 步记录。首例为炒蛋和培根，选择步骤可查看工具参数、返回值和最终修正。切换到全部样本后可按 ID 搜索。训练反馈按轮汇总，三轮候选策略均未通过验证，保留 v0。
- **Results** 展示完整测试集指标。W2 的路线选择参考了测试结果，比较属于探索性分析。单张图只用于讲解，不能代表平均收益。

## 更新页面

在该分支的 `site` 目录使用 Node.js 20 或更高版本运行以下命令。只改界面无需重新导出实验。

```sh
npm ci
npm run build
node verify.mjs
```

编辑 `site/src` 后将源码和重新构建的 `docs` 一同提交到网页分支。验证脚本会检查样本文件、模型覆盖、反馈轮次，并从 W2、配方估计和融合权重重新计算五项结果。

## 更新数据

两个导出脚本需要本地的原始数据集、预测、评测表、反馈轨迹和验证记录。仅克隆网页分支即可运行演示。要替换数据，请在含有实验产物的项目根目录使用装有 PyArrow 和 Pillow 的 Python 3.9+ 环境运行以下命令，并同步核对界面说明和验证脚本中的实验数量。

```sh
python tools/export_demo.py
python tools/export_pi_traces.py
node site/verify.mjs
```

图像和标注来源为 Food500Cap 与 Nutrition5k。站点只包含演示所需的缩略图和预计算数据。字体及前端库许可见 `docs/assets`。
