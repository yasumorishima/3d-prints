# 3d-prints

3D プリンターで作ったものの置き場です。自分で設計したものと、ライセンス上載せてよい人のモデル（出どころのリンクつき）を置きます。何を作ったか忘れないように、1 作品 1 フォルダで残します。

Things I printed — my own designs and openly licensed models, with links to the originals.

## プリンター

| | |
| --- | --- |
| 機種 | FlashForge Adventurer 3 |
| 造形サイズ | 150 × 150 × 150 mm |
| 素材 | PLA / ABS |
| スライサー | FlashPrint |

## 作ったもの

| 写真 | 日付 | 名前 | 出どころ | ひとこと |
| --- | --- | --- | --- | --- |
| <a href="2023-11-battery-crate/"><img src="2023-11-battery-crate/photos/aa-aaa.jpg" width="140" alt="電池ケース"></a> | 2023-11-29 | [電池ケース（ビールケース型）AA・AAA](2023-11-battery-crate/) | [Printables 173788](https://www.printables.com/model/173788)・CAD-Guy・CC0 | 単 3・単 4 を立てて入れる。各 6 回印刷 |
| <a href="2025-12-minecraft-pig-creeper/"><img src="2025-12-minecraft-pig-creeper/photos/creeper-pig.jpg" width="140" alt="ブタとクリーパー"></a> | 2025-12-25 | [マイクラのブタとクリーパー](2025-12-minecraft-pig-creeper/) | [Printables 114839](https://www.printables.com/model/114839)・cieldeb・CC BY-NC-SA ／ [96048](https://www.printables.com/model/96048)・sokol・CC BY-NC | 置き物。STL は置かずリンクだけ |
| <a href="2026-01-picture-frame-stand/"><img src="2026-01-picture-frame-stand/photos/stand.jpg" width="140" alt="写真立てのスタンド"></a> | 2026-01-03 | [写真立てのスタンド](2026-01-picture-frame-stand/) | [Printables 290540](https://www.printables.com/model/290540)・Bernie・CC0 | A 字型。PLA レッド |

## フォルダの作り方

`_template/` をコピーして `YYYY-MM-名前/` にします。

```
2026-12-coaster/
├── README.md      何か・なぜ作ったか・印刷の設定・感想
├── source/        元データ（.scad / .f3d / .step など）
├── stl/           STL
└── photos/        仕上がりの写真
```

出来上がったら、上の「作ったもの」の表に写真つきで 1 行足します。

## ここに置かないもの

- 人からもらったモデルで、再配布してよいと書いていないもの → 非公開の `3d-prints-private`
- 家の寸法など個人的な情報を含むもの → 同上
- プリンターのシリアル番号・登録コード・MAC アドレス
