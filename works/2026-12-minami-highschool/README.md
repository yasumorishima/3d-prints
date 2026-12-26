# 横浜市立南高校の 3D 模型（画面で見る用）

横浜市立南高校の校舎・野球場・グラウンドと、周りの道を 3D にした模型です。印刷用ではなく、画面で回して見るために作りました。学校とは関係のない、個人が作った非公式の模型です。

![全体](look.png)

![道路からの入口と駐車場](gate.png)

![野球場](field.png)

![校舎](school.png)

- 作った日：2026-12-26（自分の設計）
- ライセンス：[CC BY 4.0](https://creativecommons.org/licenses/by/4.0/deed.ja)（作者 yasumorishima）。ただし、`web/campus-data.json` は OpenStreetMap のデータを含むので [ODbL](https://opendatacommons.org/licenses/odbl/) です。ほかの元データにも下の条件が付きます

## 3D で見る

| ファイル | 中身 |
| --- | --- |
| [`minami_highschool_view.stl`](stl/minami_highschool_view.stl) | 開くと、GitHub の画面でそのまま回して見られる（形だけ。色・窓・ネットの網は入らない） |
| [`web/`](web/) | 色つきの模型。ダウンロードして、`web/` の中で `python3 -m http.server` を動かし、ブラウザで `http://localhost:8000` を開く（three.js を読み込むので、ネットにつながっている必要がある） |

STL は 1 mm を 1 m とした大きさ（348 × 240 mm）で、立体どうしがつながっていないため、そのままでは印刷に向きません。

## もとにしたデータ（使うとき・作り変えるときも、この表示を残す）

- 建物の形と高さ：出典：[3D都市モデル（Project PLATEAU）横浜市（2024年度）（国土交通省）](https://www.geospatial.jp/ckan/dataset/plateau-14100-yokohama-shi-2024)を加工して作成
- 敷地の高低差・木・コート・通路の位置：[国土地理院](https://maps.gsi.go.jp/development/ichiran.html) 標高タイル・全国最新写真（シームレス）を加工して作成
- 敷地の外形・道路：© [OpenStreetMap](https://www.openstreetmap.org/copyright) contributors（ODbL）

航空写真や、見比べるのに使った写真は、模型にもここにも入れていません。

## 本物とのずれ

- 測量データから：敷地の高低差、建物の平面の形
- 推定：棟ごとの高さ（公開されている学校の空撮と見比べて。ずれは 1〜2 m ほどの見込み）、野球場の壁・ベンチ・客席・照明・ネット（地上の写真と見比べて。±1 m ほど）、体育館の壁と窓
- 目安：校舎の北側の低い棟の高さ、窓の細かい形、グラウンドとテニスコートのネットの高さ、門・塀の高さ、駐車場の車の色
- レフトポールの脇の階段は、航空写真と測量の標高からの推定です。段の数と壁の高さは目安です。
- 確かめられなかったもの：校舎と体育館の北と西の面、東と北の道路側の門
- 周りの家は、形を簡単にした箱
