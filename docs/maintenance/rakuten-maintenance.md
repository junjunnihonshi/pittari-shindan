# 楽天の商品リンク・商品画像のメンテナンス（引継ぎ）

最終更新 2026-12-16。前回の記録：`rakuten-api-images-2026-12-16.md`。

## 運用方針（当サイト独自）

- **月1回、楽天の商品情報を再取得する。** 画像の表示期限（取得日から90日）が切れて「画像準備中」にならないようにするための当サイトの運用方針。楽天の規約で定められた周期ではない。
- 表示期限90日も当サイトの設定（`src/lib/rakutenImages.ts` の `RAKUTEN_IMAGE_MAX_AGE_DAYS`）。運営者から示された「その他3か月」の基準に合わせたもので、規約本文では未確認（下記）。
- 価格・在庫は API から取得して表示していない。

## 月1回の手順

1. `npm run rakuten:status`：画像の取得日・表示期限・次回の目安（期限の30日前）を確認する。ネットに接続しない。
2. `npm run rakuten:refresh -- --check-links`：取得のみ（ファイルは変更しない）。結果を確認する。
3. `npm run rakuten:refresh -- --write`：問題がなければ反映する。
4. `npm run check`・`npm run build`、差分（`rakutenUrl`・`imageUrl`・`src/data/rakutenApiImages.ts` だけか）を確認してから commit・push。

- 認証情報は `.env.local`（git の対象外）。別の場所のファイルを使うときは `RAKUTEN_ENV_FILE` にパスを指定する。
- 詳細な結果は `data/rakuten-candidates/maintenance/`（git の対象外）に保存される。認証情報は伏せ字。
- `npm run check` は、表示期限まで30日を切ると警告を出す（失敗にはしない）。

## 週次の自動チェック（確認だけ）

- `npm run rakuten:weekly`（`scripts/rakuten/weekly.ts`）。GitHub Actions の `rakuten-weekly`（`.github/workflows/rakuten-weekly.yml`）が毎週月曜 3:00（日本時間）に実行する。手動実行も可（workflow_dispatch）。
- 内容：`rakuten:refresh -- --check-links` の確認モード（同じ間隔1.2秒・同じ安全装置）で、楽天リンク（API で見つかるか・商品ページの HTTP）・在庫（availability）・API のリンク／画像と商品データの違いを確認。表示中の画像は画像サーバーで取得できるか（250ms 間隔）、画像の表示期限（30日以内は注意、14日以内・期限切れは要対応）も確認する。
- 記録：商品ID・状態（表示中／非表示）・原因・対応候補を `data/rakuten-candidates/maintenance/weekly-<日付>.json`・`.md` に保存（git の対象外）。Actions では Summary と成果物 `rakuten-weekly-report`（90日保存）。要対応（リンク切れ・取得失敗・画像の取得不可・期限14日以内）か、チェック自体の中止があればジョブが失敗になる。
- **商品の差し替え・非表示は自動で行わない。** 対応は人が判断し、上の月1回の手順・`disabled-5-replacement-2026-12-17.md` の選定条件で行う。
- 必要なリポジトリのシークレット：`RAKUTEN_APPLICATION_ID`・`RAKUTEN_ACCESS_KEY`・`RAKUTEN_AFFILIATE_ID`。ジョブ内で一時ファイルに書き、終了時に削除。ログ・記録は伏せ字。未登録ならジョブはエラーで止まる。
- heater-106 と Amazon のリンクだけの8商品は楽天リンクが無いため対象外（現状維持）。

## 安全装置

| 対象 | 内容 |
|---|---|
| 取得失敗時の既存データ保護 | `--write` でも、次の場合は何も書き込まない：API が 400/401/403（認証・許可サイトの設定の誤り）、5件続けて失敗、失敗が5%超、未取得の商品が残る、見つからない商品が前回より30件超増加、取得0件。429・5xx・通信エラーは各3回まで再試行。検証：誤ったアクセスキー・通信遮断で中止し、ファイルの変更なしを確認（2026-12-16） |
| 取得できない商品 | 見つからない・失敗した商品のリンク・画像は変更しない。画像は前回の取得日のまま期限で自然に非表示 |
| 書き換えの範囲 | 商品データの `rakutenUrl`・`imageUrl` の値と `src/data/rakutenApiImages.ts` だけ。診断の質問・採点・順位、広告、SEO、コラムは変更しない |
| アフィリエイトID | 楽天が作るリンク `hgc/A.B.A.C/` の B・C の先頭5文字は同じアフィリエイトIDなら全商品で同じ（ID そのものは含まれない）。取得結果がこの目印と違えば採用しない。`npm run check` で全リンクの目印が1種類か確認（674件すべて同じ、2026-12-16） |
| 秘密情報 | affiliateUrl 末尾の rafcid（アプリID入り）だけ除去し、ほかは原文のまま。書き込む内容・保存する結果にアプリID・アクセスキーが含まれたら中止。`npm run check` で src・public・docs・scripts・dist に `.env.local` の値と rafcid の値（アプリID入りの接頭辞）が無いことを確認 |
| 公式クレジット | フッターの公式 HTML（テキスト版）を `npm run check` で原文一致を確認。ビルド結果にも含まれることを確認 |
| 検査の検証 | クレジットの改変・rafcid の混入・別のアフィリエイトID・アプリIDの混入を、それぞれ `npm run check` が検出することを確認（2026-12-16） |

## 調査結果（2026-12-16）

- **取得566件と画像表示561件の差（前回）**：5組の商品が同じ楽天の商品ページ（同じ itemCode）を指しているため、画像URLが5件重複していた。566件すべて表示されており、欠けはなかった。
  - 同じページを指す5組：heater-103/104（山善 HF-L122 / DSF-TL1）、toaster-101/109、toaster-102/103（2枚焼き／4枚焼き）、security-camera-105/106（Tapo C520WS / C560WS）、pressure-washer-105/106（50Hz / 60Hz）。**型番違いの商品が同じページ・画像になっている。** 複数の型番から選ぶページか確認が必要（未対応）。
- **取得不可108件（前回）の内訳**
  - 40件：API の既定（availability=1、在庫ありのみ）で除外されていた。今回 availability=0 で取得（在庫なし38件・在庫あり2件）し、画像・リンクを API の値に更新。
  - 58件：楽天の商品ページが無い（HTTP 404）。リンク切れ。56件は診断に表示中。代わりの商品の選び直しが必要（未対応）。
  - 10件：商品ページはあるが API で取得できない。画像は準備中のまま、リンクは従来のまま。
- **今回の結果**：674件中606件を取得（画像表示606件・登録601件、重複5件）。リンクの変更3件・画像の変更41件（在庫なし等で前回取得できなかった商品）。

## 規約の確認状況

公式ページ（webservice.rakuten.co.jp）は自動取得で 503 のため、Internet Archive の写しで確認。

**確認できた範囲**
- 利用規約（2026-10-24 の写し）：第2条2項 アプリIDを他人に知られないよう管理。第4条(7) 取得した商品情報（URL・画像を含む）を定められた以外の方法で複製・改変しない。第13条 クレジット表示。
- クレジット（2026-10-05 の写し）：API を使うサイトは指定の HTML をそのまま表示（改変不可）。
- 商品検索API の仕様（2026-06-15 の写し）：affiliateUrl は affiliateId を指定したときに返る。mediumImageUrls は 128×128。
- 楽天アフィリエイトのガイドライン（affiliate.rakuten.co.jp/guideline/rule/）：リンク作成ページの画像は利用可、画像への文字入れ・切り取り不可、リンクの改変不可。

**未確認（引継ぎ）**
1. API で取得した情報の保存（キャッシュ）期間。運営者から示された「価格・在庫24時間、その他3か月」は、確認できた規約本文に記載がない。
2. 公式FAQ（API で取得した情報を商品紹介・その商品へのリンクに使ってよい）の原文。未取得。
3. rafcid の除去が第4条(7)の「改変」に当たるか（アプリIDの非公開を優先して除去を継続、2026-12-16 運営者判断）。
4. 診断の価格帯（priceRange）は過去の取得価格から作った区分。24時間の基準の対象かどうか。
5. 在庫なしの商品の画像・リンクを掲載し続けてよいか（規約上の制限は未確認。表示は継続）。

## 商品の一覧（2026-12-16）

### 商品ページが無い（HTTP 404）58 件

| 商品ID | 診断 | 商品名 | 診断での表示 |
|---|---|---|---|
| hair-dryer-102 | ドライヤー診断 | パナソニック ヘアードライヤー イオニティ EH-NE7N | 表示中 |
| vacuum-102 | 掃除機診断 | パナソニック 紙パック式キャニスター掃除機 MC-PJ25A | 表示中 |
| vacuum-107 | 掃除機診断 | 日立 サイクロン式クリーナー CV-SP300M | 表示中 |
| frying-pan-105 | フライパン診断 | ティファール IHチタン・エクセレンス モカ フライパン 26cm G17205 | 表示中 |
| electric-kettle-101 | 電気ケトル診断 | ティファール ジャスティン ロック 1.2L KO5901JP | 表示中 |
| desk-chair-109 | デスクチェア診断 | エルゴヒューマン プロ2 ハイタイプ 5D EHP2-HAM-5D-DR | 表示中 |
| shower-head-105 | シャワーヘッド診断 | アラミック シルクシャワーシリーズ03 高節水 SSS-03 | 表示中 |
| shower-head-109 | シャワーヘッド診断 | アイリスオーヤマ MiCOLA ウルトラファインバブル クレンジングシャワーヘッド SH-M01 | 表示中 |
| heater-105 | ヒーター診断 | 山善 ワイド＆スポット レトロカーボンヒーター DCT-B08 | 表示中 |
| heater-106 | ヒーター診断 | 山善 大風量セラミックファンヒーター（温度センサー）DHF-S121 | 表示中 |
| air-purifier-101 | 空気清浄機診断 | アイリスオーヤマ 空気清浄機 10畳 AAP-S20C | 表示中 |
| electric-blanket-108 | 電気毛布診断 | 山善 電気敷毛布 フランネル YMS-F33P | 表示中 |
| rice-cooker-104 | 炊飯器診断 | タイガー IHジャー炊飯器 炊きたて JPW-K100 | 表示中 |
| rice-cooker-106 | 炊飯器診断 | 日立 圧力＆スチームIHジャー炊飯器 ふっくら御膳 RZ-V100KM | 表示中 |
| coffee-maker-106 | コーヒーメーカー診断 | シロカ コーン式全自動コーヒーメーカー カフェばこPRO SC-C251 | 表示中 |
| hot-plate-103 | ホットプレート診断 | タイガー ホットプレート CRC-B102 | 表示中 |
| hair-iron-103 | ヘアアイロン診断 | テスコム elims マイナスイオン 2WAYスチームヘアアイロン 32mm TW553B | 表示中 |
| electric-toothbrush-106 | 電動歯ブラシ診断 | Braun Oral-B iO6 iOM62I61KWT | 表示中 |
| hair-treatment-107 | ヘアトリートメント診断 | TSUBAKI プレミアムEX リペアマスク 180g | 表示中 |
| body-soap-101 | ボディソープ診断 | キュレル 泡ボディウォッシュ 480mL | 表示中 |
| washing-machine-101 | 洗濯機診断 | AQUA 全自動洗濯機 AQW-P7A（洗濯7kg） | 表示中 |
| washing-machine-106 | 洗濯機診断 | Panasonic ドラム式洗濯乾燥機 NA-SD10UBL（洗濯10kg／乾燥5kg） | 表示中 |
| washing-machine-108 | 洗濯機診断 | SHARP ドラム式洗濯乾燥機 ES-12X2（洗濯12kg／乾燥6kg） | 表示中 |
| washing-machine-110 | 洗濯機診断 | 東芝 ZABOON TW-127XP5（洗濯12kg／乾燥7kg） | 表示中 |
| wireless-earbuds-106 | ワイヤレスイヤホン診断 | Sony LinkBuds Fit WF-LS910N | 表示中 |
| tablet-114 | タブレット診断 | Samsung Galaxy Tab S11 Ultra | 表示中 |
| smartwatch-102 | スマートウォッチ診断 | Xiaomi Watch S4 41mm | 表示中 |
| robot-vacuum-111 | ロボット掃除機診断 | iRobot Roomba Plus 515 Combo + AutoWash | 表示中 |
| monitor-101 | PCモニター診断 | BenQ GW2490T | 非表示 |
| monitor-113 | PCモニター診断 | MSI MAG 321UP QD-OLED X24 | 表示中 |
| monitor-115 | PCモニター診断 | EIZO FlexScan EV2740X-BK | 表示中 |
| tv-106 | テレビ診断 | Hisense 55U7R | 表示中 |
| tv-112 | テレビ診断 | Hisense 65U7R | 表示中 |
| tv-113 | テレビ診断 | REGZA 65Z970R | 表示中 |
| wifi-router-102 | Wi-Fiルーター診断 | ELECOM WRC-BE36QS-B | 表示中 |
| wifi-router-114 | Wi-Fiルーター診断 | TP-Link Archer BE805 | 表示中 |
| electric-pressure-cooker-102 | 電気圧力鍋・自動調理鍋診断 | アイリスオーヤマ PC-MA4-W | 表示中 |
| soundbar-104 | サウンドバー診断 | Sonos Ray | 表示中 |
| soundbar-115 | サウンドバー診断 | JBL Bar 1000MK2 | 表示中 |
| air-fryer-101 | エアフライヤー診断 | MAXZEN ノンオイルフライヤー MAF-LT01 | 表示中 |
| refrigerator-101 | 冷蔵庫診断 | 三菱電機 MR-P15M | 表示中 |
| refrigerator-102 | 冷蔵庫診断 | 三菱電機 MR-P17M | 表示中 |
| refrigerator-115 | 冷蔵庫診断 | 日立 R-HWC62Y | 表示中 |
| circulator-fan-110 | サーキュレーター・扇風機診断 | 山善 YLR-YD301E | 表示中 |
| air-conditioner-104 | エアコン診断 | 三菱電機 霧ヶ峰 MSZ-GV2826 | 表示中 |
| air-conditioner-107 | エアコン診断 | Panasonic エオリア CS-406DJR2 | 表示中 |
| air-conditioner-110 | エアコン診断 | ダイキン Eシリーズ S566ATEP | 表示中 |
| drive-recorder-104 | ドライブレコーダー診断 | ケンウッド ドライブレコーダー DRV-MR480 | 表示中 |
| drive-recorder-105 | ドライブレコーダー診断 | ユピテル ドライブレコーダー SUPER NIGHT Y-350d | 非表示 |
| drive-recorder-110 | ドライブレコーダー診断 | コムテック ミラー型ドライブレコーダー ZDR-880M | 表示中 |
| iron-steamer-111 | アイロン・衣類スチーマー診断 | パナソニック 衣類スチーマー NI-FS60C-H | 表示中 |
| portable-power-station-101 | ポータブル電源診断 | Jackery ポータブル電源 240 New（JE-240A） | 表示中 |
| wireless-keyboard-114 | ワイヤレスキーボード診断 | バッファロー 無線静音フルキーボード BSKBW340BK | 表示中 |
| external-ssd-101 | 外付けSSD診断 | BUFFALO SSD-SDH500U3-BA | 表示中 |
| external-ssd-108 | 外付けSSD診断 | SanDisk Portable SSD 1TB SDSSDE30-1T00-J27 | 表示中 |
| external-ssd-110 | 外付けSSD診断 | SanDisk Extreme Portable SSD V2 4TB SDSSDE61-4T00-J25 | 表示中 |
| external-ssd-111 | 外付けSSD診断 | Samsung Portable SSD T7 Shield 1TB MU-PE1T0S-IT | 表示中 |
| usb-c-hub-114 | USB-Cハブ・ドッキングステーション診断 | UGREEN Revodok 9-in-1 USB-Cハブ（15375） | 表示中 |

### 商品ページはあるが API で取得できない 10 件（画像は準備中、リンクは従来のまま）

| 商品ID | 診断 | 商品名 | 診断での表示 |
|---|---|---|---|
| electric-kettle-104 | 電気ケトル診断 | タイガー 蒸気レス電気ケトル PCV-A100 | 表示中 |
| electric-blanket-110 | 電気毛布診断 | コイズミ 電気掛敷毛布 快眠タイマー KDK-75258T | 表示中 |
| rice-cooker-101 | 炊飯器診断 | タイガー IHジャー炊飯器 炊きたて JPW-K180 | 表示中 |
| microwave-105 | 電子レンジ・オーブンレンジ診断 | シャープ 過熱水蒸気オーブンレンジ PLAINLY 27L RE-WF277 | 表示中 |
| coffee-maker-104 | コーヒーメーカー診断 | シロカ 全自動コーヒーメーカー カフェばこ SC-A352 | 表示中 |
| hot-plate-104 | ホットプレート診断 | 象印 ホットプレート やきやき EA-KC10 | 表示中 |
| electric-toothbrush-103 | 電動歯ブラシ診断 | Panasonic ドルツ EW-DM74 | 表示中 |
| mens-shaver-102 | メンズシェーバー診断 | BRAUN シリーズ5 53-B12000s | 表示中 |
| circulator-fan-111 | サーキュレーター・扇風機診断 | SHARP PJ-U3AS | 表示中 |
| circulator-fan-112 | サーキュレーター・扇風機診断 | SHARP PJ-U3DS | 表示中 |

### 在庫なし（API の availability=0）38 件（画像・リンクは API の値。在庫は表示していない）

suitcase-107、humidifier-110、heater-110、electric-blanket-102、electric-blanket-109、rice-cooker-107、hot-plate-105、electric-toothbrush-102、electric-toothbrush-107、shampoo-102、hair-treatment-105、body-soap-102、dehumidifier-101、dehumidifier-109、dehumidifier-110、dishwasher-108、wireless-earbuds-104、tablet-107、robot-vacuum-107、robot-vacuum-110、monitor-102、monitor-110、tv-111、electric-pressure-cooker-101、electric-pressure-cooker-109、electric-pressure-cooker-110、bluetooth-speaker-106、circulator-fan-107、air-conditioner-109、air-conditioner-115、futon-dryer-112、drive-recorder-101、iron-steamer-114、iron-steamer-115、portable-power-station-114、usb-microphone-112、external-ssd-103、pressure-washer-115

## リンク切れ58件の対応（2026-12-16）

- 43件：同じ型番の新品を楽天市場商品検索APIで探し、別のショップのリンク・画像（API の値）に差し替えた。条件は在庫あり、型番一致（型番が無い商品は商品名の語をすべて含む）、診断の価格帯の±25%以内、中古・セット・部品・ふるさと納税などを除外、アフィリエイトIDの目印が一致すること。商品の評価値・価格帯は変えていない。
- 15件：同じ型番が見つからなかった（終売の可能性）、または誤一致の候補しかなかったため（soundbar-115・usb-c-hub-114・external-ssd-111）、楽天リンクを外した。
  - ほかの購入先リンクがない5件は非表示（`temporarily-disabled-products.md`）：heater-106、robot-vacuum-111、air-fryer-101、external-ssd-101、soundbar-115
  - Amazon のリンクが残る8件：electric-blanket-108、coffee-maker-106、tablet-114、tv-106、circulator-fan-110、portable-power-station-101、usb-c-hub-114、external-ssd-111
  - もともと非表示の2件：monitor-101、drive-recorder-105
- 2026-12-17：非表示5件のうち4件を再表示（robot-vacuum-111・external-ssd-101 は同じ型番の新品、air-fryer-101・soundbar-115 は代わりの商品。`disabled-5-replacement-2026-12-17.md`）。heater-106 は見送り。
- 未対応：残りの後継・代わりの商品の選定（heater-106、Amazon のリンクが残る8件）。
