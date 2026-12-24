"""Export the offline demo from local, saved predictions (Python 3.9+, pyarrow, Pillow).

Run python tools/export_demo.py from any directory. Only the selected test media
is encoded for the site. Metrics come from the full held-out-split CSVs.
"""

import csv
import io
import json
import math
from pathlib import Path

import pyarrow.parquet as pq
from PIL import Image, ImageOps


ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "docs/data/demo"
CAP = ROOT / "task1/artifacts/experiments"
REC = ROOT / "task2/artifacts"
PLATE = ROOT / "task3/artifacts/plate6"
PI = PLATE / "pi"
FIELDS = ("total_weight_g", "total_calories_kcal", "protein_g", "fat_g", "carbohydrate_g")
TEXT = ("BLEU-1", "BLEU-2", "BLEU-3", "BLEU-4", "METEOR", "ROUGE-L", "CIDEr-D", "SPICE")
REC_RUNS = {
    "7": REC / "full-recipe-seven-schema-v2/qwen-depth-regression-qlora",
    "8": REC / "rgbd-depth-89-v1/08-qwen-original-depth-lora",
}
RUNS = ("6", "rgb-extra", "9", "10", "11")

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
    with Image.open(src) as original:
        image = ImageOps.exif_transpose(original).convert("RGB")
        image.thumbnail((1200, 1000), Image.Resampling.LANCZOS)
        image.save(OUT / filename, "WEBP", quality=87, method=5, exif=b"")
    return f"data/demo/{filename}"


def captions():
    paths = {"E1": next((CAP / "unified-v2/vit-b16-transformer/predictions").glob("*test-captions.jsonl"))}
    for i in range(2, 7):
        group = f"E{i}"
        paths[group] = CAP / ("grpo-v1" if i <= 3 else "tuned-v1") / group / "test-captions.jsonl"
    outputs = {key: read_jsonl(path, "index", 4938) for key, path in paths.items()}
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


def dishes():
    truth = read_jsonl(ROOT / "task2_annotations/test.jsonl", "dish_id", 506)
    rec = {k: read_jsonl(next(run.glob("*test-predictions.jsonl")), "dish_id", 506)
           for k, run in REC_RUNS.items()}
    plate = {k: read_jsonl(PLATE / "runs" / k / "test.jsonl", "dish_id", 506) for k in RUNS}
    # All RSI candidates rolled back to v0. Check its entire test split against
    # the frozen final policy and its expert before using the original trajectories.
    final = {r["dish_id"]: r for r in rows(PI / "test-cases.csv")
             if r["model"] == "Pi-12C" and r["split"] == "test"}
    traces = read_jsonl(PI / "runs/v0/test.jsonl", "dish_id", 506)
    if any(set(run) != set(truth) for run in (*rec.values(), *plate.values(), traces, final)):
        raise ValueError("Nutrition5k split mismatch")
    for key, t in traces.items():
        if t["status"] != final[key]["decision"]:
            raise ValueError(f"Pi decision mismatch at {key}")
        for i, field in enumerate(FIELDS):
            expected = (plate["10"][key]["prediction"][field], float(final[key]["prediction_" + field]),
                        float(final[key]["target_" + field]))
            actual = (t["expert"][i], t["prediction"][i], truth[key]["target"][field])
            if not all(math.isclose(a, b, abs_tol=1e-6) for a, b in zip(expected, actual)):
                raise ValueError(f"Pi trace or target mismatch at {key}/{field}")

    samples = []
    for suffix, (name, zh) in PLATES.items():
        key = "dish_" + suffix
        image = export_image(ROOT / truth[key]["image"], key + ".webp")
        task2 = {k: run[key]["prediction"] for k, run in rec.items()}
        task3 = {k: run[key]["prediction"] for k, run in plate.items()}
        pi = {k: traces[key][k] for k in ("status", "reason", "expert", "prediction", "delta", "trace")}
        task3["Pi-12C"] = dict(zip(FIELDS, pi["prediction"]))
        samples.append(dict(id=key, name=name, zh=zh, image=image, target=truth[key]["target"],
                            task2=task2, task3=task3, pi=pi))
    return samples


def scores():
    # Caption metrics use the project's display convention (x100); F1 is unscaled.
    task1, task2, task3 = {}, {}, {}
    for row in rows(CAP / "tuned-v1/comparison.csv"):
        if row["group"] not in {f"E{i}" for i in range(1, 7)}:
            continue
        if row["complete"] != "True" or int(row["samples"]) != 4938:
            raise ValueError("Incomplete caption evaluation")
        task1[row["group"]] = {k: float(row[k]) * 100 for k in TEXT}
        task1[row["group"]].update(repeat=100 * float(row["repeated_trigram_rate"]),
                                   category_hit=100 * float(row["category_hit_rate"]),
                                   detail_f1=float(row["detail_f1"]))
    for row in rows(REC / "rgbd-depth-89-v1/comparison.csv"):
        if row["route"] not in REC_RUNS:
            continue
        if int(row["samples"]) != 506:
            raise ValueError("Incomplete structured evaluation")
        score = dict(f1=float(row["f1"]), mae=float(row["all_item_mae_g"]),
                     mse=float(row["all_item_mse_g2"]), pmae=float(row["mean_pmae_percent"]),
                     json_valid=100 * float(row["json_valid_rate"]),
                     schema_valid=100 * float(row["schema_valid_rate"]))
        score.update({k: float(row[k]) * 100 for k in TEXT})
        for field in FIELDS:
            for m, column in (("mae", "mae"), ("mse", "mse"), ("pmae", "pmae_percent")):
                score[f"{m}_{field}"] = float(row[f"{field}_{column}"])
        task2[row["route"]] = score
    for row in rows(PLATE / "report/metrics.csv"):
        if row["split"] != "test" or row["group"] not in RUNS:
            continue
        if int(row["n"]) != 506:
            raise ValueError("Incomplete plate evaluation")
        score = {"pmae": float(row["mean_pmae_pct"])}
        for field in FIELDS:
            for m in ("mae", "mse", "pmae"):
                score[f"{m}_{field}"] = float(row[f"{m}_{field}"])
        task3[row["group"]] = score
    pi_score = next(float(r["mean_pmae_pct"]) for r in rows(PI / "summary.csv")
                    if r["model"] == "Pi-12C" and r["split"] == "test"
                    and r["subset"] == "all" and int(r["n"]) == 506)
    task3["Pi-12C"] = {"pmae": pi_score}
    for row in rows(PI / "metrics.csv"):
        if row["model"] == "Pi-12C" and row["split"] == "test":
            for m in ("mae", "mse", "pmae"):
                task3["Pi-12C"][f"{m}_{row['field']}"] = float(row[m])
    if (len(task1), len(task2), len(task3)) != (6, 2, 6):
        raise ValueError("Missing evaluation rows")
    for score in (*task2.values(), *task3.values()):
        if not math.isclose(score["pmae"], sum(score["pmae_" + k] for k in FIELDS) / len(FIELDS)):
            raise ValueError("Inconsistent PMAE")
    return dict(task1=task1, task2=task2, task3=task3)


def main():
    OUT.mkdir(parents=True, exist_ok=True)
    data = dict(captions=captions(), dishes=dishes(), scores=scores())
    js = json.dumps(data, ensure_ascii=False, allow_nan=False, separators=(",", ":"))
    (OUT / "index.js").write_text(f"window.DEMO_DATA={js};\n", encoding="utf-8")
    print(f"Exported {len(data['captions'])} Food500Cap and {len(data['dishes'])} Nutrition5k cases to {OUT}")


if __name__ == "__main__":
    main()
