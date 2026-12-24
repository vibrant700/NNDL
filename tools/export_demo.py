"""Export the offline demo from local, saved predictions (Python 3.9+, pyarrow, Pillow).

Run python tools/export_demo.py from any directory. Only the selected test media
is encoded for the site. Metrics come from the full held-out-split CSVs/JSONLs.
"""

import csv
import io
import json
import math
import sys
from pathlib import Path


ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "docs/data/demo"
CAP = ROOT / "task1/artifacts/experiments"
REC = ROOT / "task2/artifacts"
PLATE = ROOT / "task3/artifacts/plate6"
PI = PLATE / "pi"
FIELDS = ("total_weight_g", "total_calories_kcal", "protein_g", "fat_g", "carbohydrate_g")
TEXT = ("BLEU-1", "BLEU-2", "BLEU-3", "BLEU-4", "METEOR", "ROUGE-L", "CIDEr-D", "SPICE")

TASK1_RUNS = {
    "R1": ("cnn_gru", CAP / "unified-v2/resnet101-global-gru/predictions"),
    "R2": ("grid_gru", CAP / "unified-v2/resnet101-self-cross-attention-gru/predictions"),
    "R3": ("resnet_transformer", CAP / "unified-v2/resnet101-transformer/predictions"),
    "R4": ("vit_transformer", CAP / "unified-v2/vit-b16-transformer/predictions"),
    "R5": ("E4", CAP / "tuned-v1/E4"),
}
RL_RUNS = {
    "Base": ("E4", CAP / "tuned-v1/E4/test-captions.jsonl"),
    "GRPO-1": ("E5", CAP / "tuned-v1/E5/test-captions.jsonl"),
    "GRPO-2": ("E6", CAP / "tuned-v1/E6/test-captions.jsonl"),
}
REC_RUNS = {
    "1": REC / "full-recipe-seven-schema-v2/vit-json",
    "2": REC / "full-recipe-seven-schema-v2/vit-regression",
    "3": REC / "full-recipe-seven-schema-v2/qwen-zero-shot",
    "4": REC / "full-recipe-seven-schema-v2/qwen-json-qlora",
    "5": REC / "full-recipe-seven-schema-v2/qwen-frozen-regression",
    "6": REC / "full-recipe-seven-schema-v2/qwen-regression-qlora",
    "7": REC / "full-recipe-seven-schema-v2/qwen-depth-regression-qlora",
    "8": REC / "rgbd-depth-89-v1/08-qwen-original-depth-lora",
}
CHALLENGE_MAP = (
    ("1", "6"),
    ("2", "rgb-extra"),
    ("3", "9"),
    ("4", "10"),
    ("5", "11"),
)

# Curated examples include correct recognitions, confusions and repeated text.
# Titles are display metadata only. IDs, references, captions and counts are original.
FOOD = {
    1878: ("Di San Xian", "地三鲜"),
    3276: ("Paella", "西班牙海鲜饭"),
    4437: ("Strawberry tart", "草莓挞"),
    3782: ("Ramen", "日式拉面"),
    273: ("Avocado toast", "牛油果吐司"),
    3985: ("Sashimi", "刺身拼盘"),
    311: ("BLT sandwich", "培根生菜番茄三明治"),
    2225: ("Fried rice", "炒饭"),
    4573: ("Tacos", "墨西哥塔可"),
    155: ("Apple pie", "苹果派"),
    2912: ("Mapo tofu", "麻婆豆腐"),
    4624: ("Tiramisu", "提拉米苏"),
    563: ("Bibimbap", "石锅拌饭"),
    3216: ("Onigiri", "日式饭团"),
    2707: ("Kung Pao chicken", "宫保鸡丁"),
    4593: ("Takoyaki", "章鱼烧"),
}
PLATES = {
    "1559844323": ("Grapes & almonds", "葡萄与杏仁"),
    "1560203424": ("Pepperoni pizza & brownie", "意式辣肠披萨与布朗尼"),
    "1557937157": ("Eggs, bacon & berries", "鸡蛋培根与莓果"),
    "1558031394": ("Fruit & roasted roots", "鲜果与薯块"),
    "1558114284": ("Apple, cantaloupe & grapes", "苹果、哈密瓜与葡萄"),
    "1558375886": ("Almonds, sausage & grapes", "杏仁、香肠与葡萄"),
    "1558549806": ("Rice, almonds & spinach", "米饭、杏仁与菠菜"),
    "1558635618": ("Apple, cauliflower & corn", "苹果、花椰菜与玉米"),
    "1558641320": ("Tomatoes, corn & apple", "小番茄、玉米与苹果"),
    "1560444931": ("Scrambled eggs & melon", "炒蛋与鲜切瓜果"),
    "1561578839": ("Cheese pizza & greens", "芝士披萨与绿叶菜"),
    "1562691064": ("Fried rice & breakfast sides", "炒饭与早餐拼盘"),
    "1563898107": ("Yogurt, eggs & bacon", "酸奶、炒蛋与培根"),
    "1564427430": ("Grilled chicken & olives", "烤鸡与橄榄"),
    "1564773942": ("Salmon, chicken & lentils", "三文鱼、鸡肉与扁豆"),
    "1565811139": ("Chicken & spinach salad", "鸡肉菠菜沙拉"),
    "1565898230": ("Beef, salmon & grains", "牛肉、三文鱼与杂粮"),
    "1566838407": ("Fruit, eggs & sweet potato", "水果、炒蛋与红薯"),
}


def read_jsonl(path, key, size):
    with path.open(encoding="utf-8-sig") as f:
        records = [json.loads(line) for line in f if line.strip()]
    by_key = {row[key]: row for row in records}
    if len(by_key) != size or len(records) != size:
        raise ValueError(f"Wrong count or duplicate IDs in {path}")
    return by_key


def rows(path):
    with path.open(encoding="utf-8-sig", newline="") as f:
        yield from csv.DictReader(f)


def export_image(src, filename):
    from PIL import Image, ImageOps
    with Image.open(src) as original:
        image = ImageOps.exif_transpose(original).convert("RGB")
        image.thumbnail((1200, 1000), Image.Resampling.LANCZOS)
        image.save(OUT / filename, "WEBP", quality=87, method=5, exif=b"")
    return f"data/demo/{filename}"


def captions(reuse_media=False):
    paths = {k: next(folder.glob("*test-captions.jsonl")) for k, (_, folder) in TASK1_RUNS.items()}
    for k, (_, path) in RL_RUNS.items():
        paths[k] = path
    outputs = {key: read_jsonl(path, "index", 4938) for key, path in paths.items()}
    if reuse_media:
        samples = []
        for index, (name, zh) in FOOD.items():
            reference = outputs["R4"][index]["original_reference"]
            if any(x[index]["original_reference"] != reference for x in outputs.values()):
                raise ValueError(f"Food500Cap row order mismatch at {index}")
            filename = f"food-{index}.webp"
            if not (OUT / filename).exists():
                raise FileNotFoundError(OUT / filename)
            samples.append(dict(id=index, name=name, zh=zh, image=f"data/demo/{filename}", reference=reference,
                                predictions={k: run[index]["prediction"] for k, run in outputs.items()}))
        return samples
    import pyarrow.parquet as pq
    samples, offset = {}, 0
    for part in sorted((ROOT / "Food500Cap/data").glob("test-*.parquet")):
        reader = pq.ParquetFile(part)
        for group in range(reader.num_row_groups):
            end = offset + reader.metadata.row_group(group).num_rows
            indices = [i for i in FOOD if offset <= i < end]
            if indices:
                table = reader.read_row_group(group)
                for index in indices:
                    source = table.slice(index - offset, 1).to_pylist()[0]
                    reference = source["caption"]
                    if any(x[index]["original_reference"] != reference for x in outputs.values()):
                        raise ValueError(f"Food500Cap row order mismatch at {index}")
                    image = export_image(io.BytesIO(source["image"]["bytes"]), f"food-{index}.webp")
                    name, zh = FOOD[index]
                    samples[index] = dict(id=index, name=name, zh=zh, image=image, reference=reference,
                                          predictions={k: run[index]["prediction"] for k, run in outputs.items()})
            offset = end
    if offset != 4938:
        raise ValueError(f"Expected 4938 Food500Cap rows, found {offset}")
    return [samples[i] for i in FOOD]


def dishes(truth, rec, reuse_media=False):
    plate = {new_id: read_jsonl(PLATE / "runs" / src_id / "test.jsonl", "dish_id", 506)
             for new_id, src_id in CHALLENGE_MAP}
    final = {r["dish_id"]: r for r in rows(PI / "test-cases.csv")
             if r["model"] == "Pi-12C" and r["split"] == "test"}
    traces = read_jsonl(PI / "runs/v0/test.jsonl", "dish_id", 506)
    if any(set(run) != set(truth) for run in (*rec.values(), *plate.values(), traces, final)):
        raise ValueError("Nutrition5k split mismatch")
    for key, t in traces.items():
        if t["status"] != final[key]["decision"]:
            raise ValueError(f"Pi decision mismatch at {key}")
        for i, field in enumerate(FIELDS):
            expected = (plate["4"][key]["prediction"][field], float(final[key]["prediction_" + field]),
                        float(final[key]["target_" + field]))
            actual = (t["expert"][i], t["prediction"][i], truth[key]["target"][field])
            if not all(math.isclose(a, b, abs_tol=1e-6) for a, b in zip(expected, actual)):
                raise ValueError(f"Pi trace or target mismatch at {key}/{field}")

    samples = []
    for suffix, (name, zh) in PLATES.items():
        key = "dish_" + suffix
        if reuse_media:
            if not (OUT / f"{key}.webp").exists():
                raise FileNotFoundError(OUT / f"{key}.webp")
            image = f"data/demo/{key}.webp"
        else:
            image = export_image(ROOT / truth[key]["image"], key + ".webp")
        task2 = {k: run[key]["prediction"] for k, run in rec.items()}
        task3 = {k: run[key]["prediction"] for k, run in plate.items()}
        pi = {k: traces[key][k] for k in ("status", "reason", "expert", "prediction", "delta", "trace")}
        task3["6"] = dict(zip(FIELDS, pi["prediction"]))
        samples.append(dict(id=key, name=name, zh=zh, image=image, target=truth[key]["target"],
                            task2=task2, task3_challenge=task3, pi=pi))
    return samples


def scores(truth, rec):
    task1, task2, task3_rl, task3_challenge = {}, {}, {}, {}

    # Task 1: unified-v2 4 midterm routes (R1-R4) + Optuna tuned (R5 = E4)
    u2 = {r["model"]: r for r in rows(CAP / "unified-v2/reports/task1__unified-v2__comparison.csv")}
    tuned = {r["group"]: r for r in rows(CAP / "tuned-v1/comparison.csv")}
    for key, (model_id, _) in TASK1_RUNS.items():
        row = tuned[model_id] if model_id in tuned else u2[model_id]
        task1[key] = {k: float(row[k]) * 100 for k in TEXT}

    # Task 3 RL: post-tuning supervised baseline (E4) + GRPO (E5, E6)
    sys.path.insert(0, str(ROOT))
    from task1.grpo_rewards import _dish_name, _features, _tokens
    for key, (group_id, cap_path) in RL_RUNS.items():
        row = tuned[group_id]
        if row["complete"] != "True" or int(row["samples"]) != 4938:
            raise ValueError("Incomplete RL caption evaluation")
        cap_rows = read_jsonl(cap_path, "index", 4938).values()
        n_name, f1_sum = 0, 0.0
        for r in cap_rows:
            dish = _dish_name(r["cat"])
            t_hit, ref_det = _features(_tokens(r["reference"]), dish)
            p_hit, pred_det = _features(_tokens(r["prediction"]), dish)
            rs = set(ref_det) | ({"__dish__"} if t_hit else set())
            ps = set(pred_det) | ({"__dish__"} if p_hit else set())
            if rs:
                n_name += 1
                f1_sum += 2 * len(rs & ps) / (len(rs) + len(ps))
        task3_rl[key] = {k: float(row[k]) * 100 for k in TEXT}
        task3_rl[key]["name_f1"] = f1_sum / n_name

    # Task 2: Groups 1-6 (midterm) + Groups 7-8
    target_sums = {f: sum(float(row["target"][f]) for row in truth.values()) for f in FIELDS}
    seven = {r["route"]: r for r in rows(REC / "full-recipe-seven-schema-v2/comparison.csv")}
    eight = {r["route"]: r for r in rows(REC / "rgbd-depth-89-v1/comparison.csv")}
    for k in REC_RUNS:
        row = eight[k] if k in ("7", "8") else seven[k]
        score = dict(f1=float(row["f1"]), mae=float(row["all_item_mae_g"]),
                     mse=float(row["all_item_mse_g2"]),
                     json_valid=100 * float(row["json_valid_rate"]),
                     schema_valid=100 * float(row["schema_valid_rate"]))
        score.update({m: float(row[m]) * 100 for m in TEXT})
        pmaes = []
        for field in FIELDS:
            score[f"mae_{field}"] = float(row[f"{field}_mae"])
            score[f"mse_{field}"] = float(row[f"{field}_mse"])
            if f"{field}_pmae_percent" in row:
                pmae = float(row[f"{field}_pmae_percent"])
            else:
                abs_err = sum(abs(float(rec[k][d]["prediction"][field]) - float(truth[d]["target"][field])) for d in truth)
                pmae = 100.0 * abs_err / target_sums[field]
            score[f"pmae_{field}"] = pmae
            pmaes.append(pmae)
        score["pmae"] = float(row["mean_pmae_percent"]) if "mean_pmae_percent" in row else sum(pmaes) / len(FIELDS)
        task2[k] = score

    # Task 3 Challenge: renumbered 1-6 (from 6, rgb-extra, 9, 10, 11, Pi-12C)
    plate_rows = {r["group"]: r for r in rows(PLATE / "report/metrics.csv") if r["split"] == "test"}
    for new_id, src_id in CHALLENGE_MAP:
        row = plate_rows[src_id]
        if int(row["n"]) != 506:
            raise ValueError("Incomplete challenge evaluation")
        score = {"pmae": float(row["mean_pmae_pct"])}
        for field in FIELDS:
            for m in ("mae", "mse", "pmae"):
                score[f"{m}_{field}"] = float(row[f"{m}_{field}"])
        task3_challenge[new_id] = score

    pi_score = next(float(r["mean_pmae_pct"]) for r in rows(PI / "summary.csv")
                    if r["model"] == "Pi-12C" and r["split"] == "test"
                    and r["subset"] == "all" and int(r["n"]) == 506)
    task3_challenge["6"] = {"pmae": pi_score}
    for row in rows(PI / "metrics.csv"):
        if row["model"] == "Pi-12C" and row["split"] == "test":
            for m in ("mae", "mse", "pmae"):
                task3_challenge["6"][f"{m}_{row['field']}"] = float(row[m])

    if (len(task1), len(task2), len(task3_rl), len(task3_challenge)) != (5, 8, 3, 6):
        raise ValueError("Missing evaluation rows")
    for score in (*task2.values(), *task3_challenge.values()):
        if not math.isclose(score["pmae"], sum(score["pmae_" + k] for k in FIELDS) / len(FIELDS), abs_tol=1e-6):
            raise ValueError("Inconsistent PMAE")
    return dict(task1=task1, task2=task2, task3_rl=task3_rl, task3_challenge=task3_challenge)


def main():
    reuse_media = "--reuse-media" in sys.argv
    OUT.mkdir(parents=True, exist_ok=True)
    truth = read_jsonl(ROOT / "task2_annotations/test.jsonl", "dish_id", 506)
    rec = {k: read_jsonl(next(run.glob("*test-predictions.jsonl")), "dish_id", 506)
           for k, run in REC_RUNS.items()}
    data = dict(captions=captions(reuse_media), dishes=dishes(truth, rec, reuse_media), scores=scores(truth, rec))
    js = json.dumps(data, ensure_ascii=False, allow_nan=False, separators=(",", ":"))
    (OUT / "index.js").write_text(f"window.DEMO_DATA={js};\n", encoding="utf-8")
    print(f"Exported {len(data['captions'])} Food500Cap and {len(data['dishes'])} Nutrition5k cases to {OUT}")
    for tname, grp in data["scores"].items():
        print(f"  {tname}: {list(grp.keys())}")


if __name__ == "__main__":
    main()
