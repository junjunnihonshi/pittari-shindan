# 提携案件の一括登録（2026-12-10）：5案件・18素材（管理記録）

A8.net の新規提携5案件・18素材（バナー12・テキスト6）の登録記録です。公開サイトには出しません（docs/ はビルド対象外）。報酬額・EPC・承認率は記録しません。

- 結果：**18素材すべて公開保留**（自然検索・広告専用LPとも OFF）。表示・選定・計測のコードは変更していない。
- 保留中の素材は `src/data/banners/bannerCatalog.ts` に取り込まない（既存の「取り込んでいない素材」の記録と同じ扱い）。公開するときは、下の HTML 原文を一文字も変えずに `bannerCreatives`（バナー）または案件の `affiliateHtml`（テキスト）へ転記し、`scripts/checkFixedCost.ts` の SHA-256・a8mat の確認に加える。
- 広告専用LP（/lp/internet/）：Google 広告アカウントの出稿語句・除外語句・配信地域を確認できないため、5案件とも OFF（`paidLpOfferIds` は変更なし）。
- 確認方法：公式サイトの公開ページ（下記）と、A8 が配信するバナー画像の目視。アフィリエイトリンク（px.a8.net）のクリック・申込はしていない。

## 公式条件の確認先（2026-12-10 確認）

| 案件 | 確認先 | 確認できたこと |
|---|---|---|
| DTI光 | https://dream.jp/ftth/dti/ ・ /campaign/ ・ /charge/ ・ /attention/ | 税込 ファミリー5,280円・マンション3,960円。ようこそ割（12カ月 440円/220円引き）・のりかえ割（転用・事業者変更 6カ月 550円引き）。新規派遣工事 26,400円（24回）を同額割引で実質無料、途中解約で残額一括。終了日の記載なし |
| ZOOT NATIVE | https://www.interlink.or.jp/service/zootnative/ ・ price ・ rule ・ https://www.interlink.or.jp/taiken.md?view | 月額1,100円（税込）、フレッツ光の料金は別。フレッツ光ネクスト・クロス対象、DS-Lite対応ルーター（またはHGW＋月110円）。無料体験はサービス開始日の翌月末日まで（最大2ヶ月）、退会しなければ継続利用（課金）。ベストエフォート。他社プロバイダーと併用可の記載 |
| コミュファ光 | https://www.commufa.jp/cp/web01/index.html ・ /cp/norikaecp/index.html ・ /services/information/ | 1年間980円（ホーム1G、指定WEBページから新規、2年目以降5,170円）。光乗りかえキャンペーン2（他社解除料等を全額還元）。980円と乗りかえ2は併用不可。県内でも一部提供外 |
| Fon光 | https://fon.ne.jp/fon-hikari/ （fon-hikari.net から転送） | 2ギガ：2026/6/10以降申込 税込4,928円（4,378円は2026/6/9までの申込分）。下り最大2Gbps（技術規格上の最大値）。3年自動更新・解除料3,520円。提供エリアは一部地域のみ |
| BIGLOBE光（アウン） | 確認できず | 専用申込窓口はリンク先のみで、クリックせずに確認できない |

## 案件

| 入力ID | 実装ID | 案件 | プログラムID | 自然検索 | 広告専用LP |
|---|---|---|---|---|---|
| dti-hikari | dti-hikari | DTI光 | s00000008091019 | OFF | OFF |
| zoot-native | zoot-native | ZOOT NATIVE | s00000001004013 | OFF | OFF |
| commufa | commufa | コミュファ光 | s00000017718071 | OFF | OFF |
| fon-hikari | fon-hikari | Fon光 | s00000023877001 | OFF | OFF |
| biglobe-aun | biglobe-aun（サービスグループ biglobe。既存の offerId biglobe とは別ID） | BIGLOBE光（アウンカンパニー） | s00000016275008 | OFF | OFF |

## 素材

### dti-hikari-001

| 項目 | 内容 |
|---|---|
| 種類・寸法 | バナー 300×250 |
| a8mat | 4BIML9+FHAIA+1QFI+355UY9 |
| SHA-256 | 55f661d7105fcab192fcf7346b5177fde42c80d2b556c10e604c2c5c537d7114 |
| 状態 | 自然検索 OFF・広告専用LP OFF |
| 保留理由 | 画像の「月額基本料2,900円〜（税込3,190円）〜」が公式料金ページに無い（公式は税込：ファミリー5,280円・マンション3,960円。3,190円はクロス割1〜6カ月目、またはマンション転用・事業者変更時の1〜6カ月目）。A8専用窓口の条件も未確認 |

```html
<a href="https://px.a8.net/svt/ejp?a8mat=4BIML9+FHAIA+1QFI+355UY9" rel="nofollow">
<img border="0" width="300" height="250" alt="" src="https://www21.a8.net/svt/bgt?aid=261209565026&wid=001&eno=01&mid=s00000008091019007000&mc=1"></a>
<img border="0" width="1" height="1" src="https://www12.a8.net/0.gif?a8mat=4BIML9+FHAIA+1QFI+355UY9" alt="">
```

### dti-hikari-002

| 項目 | 内容 |
|---|---|
| 種類・寸法 | テキスト |
| a8mat | 4BIML9+FHAIA+1QFI+356XJ6 |
| SHA-256 | 1dbdae5348208f8afa81ffae6c6ce4eba19193ae99a3997c45d140cd94af21de |
| 状態 | 自然検索 OFF・広告専用LP OFF |
| 保留理由 | 「最低利用期間も違約金もない」：公式トップは「契約期間の縛りがない」だが、ご注意事項に「最低利用期間内に解約した場合、契約解除料が発生する場合」（他の光コラボへの事業者変更）の記載があり、一致を確認できない |

```html
<a href="https://px.a8.net/svt/ejp?a8mat=4BIML9+FHAIA+1QFI+356XJ6" rel="nofollow">最低利用期間も違約金もないお得なインターネット回線は「DTI 光」</a>
<img border="0" width="1" height="1" src="https://www15.a8.net/0.gif?a8mat=4BIML9+FHAIA+1QFI+356XJ6" alt="">
```

### dti-hikari-003

| 項目 | 内容 |
|---|---|
| 種類・寸法 | バナー 320×50 |
| a8mat | 4BIML9+FHAIA+1QFI+3562O1 |
| SHA-256 | fb38907fade7ca7330a35decc72a67f4a25a1e5f44de20a95a84c30893cb179b |
| 状態 | 自然検索 OFF・広告専用LP OFF |
| 保留理由 | dti-hikari-001 と同じ（月額基本料2,900円〜の表記が公式で確認できない） |

```html
<a href="https://px.a8.net/svt/ejp?a8mat=4BIML9+FHAIA+1QFI+3562O1" rel="nofollow">
<img border="0" width="320" height="50" alt="" src="https://www20.a8.net/svt/bgt?aid=261209565026&wid=001&eno=01&mid=s00000008091019008000&mc=1"></a>
<img border="0" width="1" height="1" src="https://www10.a8.net/0.gif?a8mat=4BIML9+FHAIA+1QFI+3562O1" alt="">
```

### dti-hikari-004

| 項目 | 内容 |
|---|---|
| 種類・寸法 | テキスト |
| a8mat | 4BIML9+FHAIA+1QFI+356PTE |
| SHA-256 | 86c9f9e4e51099986960d345bab27f95702fca3fa5ae40cdb9ba4066494e90e1 |
| 状態 | 自然検索 OFF・広告専用LP OFF |
| 保留理由 | dti-hikari-002 と同じ |

```html
<a href="https://px.a8.net/svt/ejp?a8mat=4BIML9+FHAIA+1QFI+356PTE" rel="nofollow">DTIの光回線サービス「DTI 光」は最低利用期間も違約金もなし！</a>
<img border="0" width="1" height="1" src="https://www19.a8.net/0.gif?a8mat=4BIML9+FHAIA+1QFI+356PTE" alt="">
```

### zoot-native-001

| 項目 | 内容 |
|---|---|
| 種類・寸法 | バナー 300×250 |
| a8mat | 4BIND2+5YC2K2+7QW+25GX8H |
| SHA-256 | d07efbc727679697e80e1a3ed332e31332b3627527639a8a73de7c93a4f5eae2 |
| 状態 | 自然検索 OFF・広告専用LP OFF |
| 保留理由 | 画像の「混雑しない。遅くならない。」が、公式の「通信速度はベストエフォートであり、品質の保証はありません」と整合しない（速度の保証と受け取れる表現）。加えて、掲載先を速度・IPv6の記事に限る既存の仕組みがない |

```html
<a href="https://px.a8.net/svt/ejp?a8mat=4BIND2+5YC2K2+7QW+25GX8H" rel="nofollow">
<img border="0" width="300" height="250" alt="" src="https://www20.a8.net/svt/bgt?aid=261210566360&wid=001&eno=01&mid=s00000001004013012000&mc=1"></a>
<img border="0" width="1" height="1" src="https://www13.a8.net/0.gif?a8mat=4BIND2+5YC2K2+7QW+25GX8H" alt="">
```

### zoot-native-002

| 項目 | 内容 |
|---|---|
| 種類・寸法 | バナー 728×90 |
| a8mat | 4BIND2+5YC2K2+7QW+25GA35 |
| SHA-256 | 026532ac76d0223e4311853778adc1e5569ae04d646c758d734b78a9b57a858c |
| 状態 | 自然検索 OFF・広告専用LP OFF |
| 保留理由 | zoot-native-001 と同じ |

```html
<a href="https://px.a8.net/svt/ejp?a8mat=4BIND2+5YC2K2+7QW+25GA35" rel="nofollow">
<img border="0" width="728" height="90" alt="" src="https://www29.a8.net/svt/bgt?aid=261210566360&wid=001&eno=01&mid=s00000001004013009000&mc=1"></a>
<img border="0" width="1" height="1" src="https://www19.a8.net/0.gif?a8mat=4BIND2+5YC2K2+7QW+25GA35" alt="">
```

### zoot-native-003

| 項目 | 内容 |
|---|---|
| 種類・寸法 | テキスト |
| a8mat | 4BIND2+5YC2K2+7QW+25EKCY |
| SHA-256 | cd880a7cdb81414cbd9abfff72068983c9297dc5d53fb5c76e821262ba0c2532 |
| 状態 | 自然検索 OFF・広告専用LP OFF |
| 保留理由 | 文言（速度重視の新規格・最大2カ月の無料体験）は公式と一致。ただしテキスト広告を出せる既存枠は結果カードと掲載サービス一覧だけで、プロバイダーの ZOOT NATIVE は結果・一覧の対象外（回線ではない）。速度・IPv6記事に限定して出す既存枠がない |

```html
<a href="https://px.a8.net/svt/ejp?a8mat=4BIND2+5YC2K2+7QW+25EKCY" rel="nofollow">速度重視の新規格のインターネット。最大2カ月の無料体験。</a>
<img border="0" width="1" height="1" src="https://www19.a8.net/0.gif?a8mat=4BIND2+5YC2K2+7QW+25EKCY" alt="">
```

### zoot-native-004

| 項目 | 内容 |
|---|---|
| 種類・寸法 | バナー 336×280 |
| a8mat | 4BIND2+5YC2K2+7QW+25GHSX |
| SHA-256 | 23d37c0ab2f538d0e614e0c844241cc680bea7f16ec24c82142b67e7ef71184c |
| 状態 | 自然検索 OFF・広告専用LP OFF |
| 保留理由 | zoot-native-001 と同じ |

```html
<a href="https://px.a8.net/svt/ejp?a8mat=4BIND2+5YC2K2+7QW+25GHSX" rel="nofollow">
<img border="0" width="336" height="280" alt="" src="https://www22.a8.net/svt/bgt?aid=261210566360&wid=001&eno=01&mid=s00000001004013010000&mc=1"></a>
<img border="0" width="1" height="1" src="https://www13.a8.net/0.gif?a8mat=4BIND2+5YC2K2+7QW+25GHSX" alt="">
```

### commufa-001

| 項目 | 内容 |
|---|---|
| 種類・寸法 | バナー 100×100 |
| a8mat | 4BIND2+8IM9BM+3SPO+BQRH8H |
| SHA-256 | 5d9deb26c80e7dd7da7c77bd983c066c582f20d6c4351aaf6f36a0a6165d90cc |
| 状態 | 自然検索 OFF・広告専用LP OFF |
| 保留理由 | 対象5県の地域限定。既存のバナー枠には地域の判定・注記の仕組みがない（地域不明の利用者に表示されてしまう） |

```html
<a href="https://px.a8.net/svt/ejp?a8mat=4BIND2+8IM9BM+3SPO+BQRH8H" rel="nofollow">
<img border="0" width="100" height="100" alt="" src="https://www23.a8.net/svt/bgt?aid=261210566515&wid=001&eno=01&mid=s00000017718071008000&mc=1"></a>
<img border="0" width="1" height="1" src="https://www19.a8.net/0.gif?a8mat=4BIND2+8IM9BM+3SPO+BQRH8H" alt="">
```

### commufa-002

| 項目 | 内容 |
|---|---|
| 種類・寸法 | テキスト |
| a8mat | 4BIND2+8IM9BM+3SPO+BQPZ82 |
| SHA-256 | 0ff7496c2069c6cad017024f207eaf7b3e54c6ac893844390394966f8883043b |
| 状態 | 自然検索 OFF・広告専用LP OFF |
| 保留理由 | 「1年間ずっと月額980円〜」は公式「1年間980円キャンペーン」（ホーム1G、2年目以降5,170円）だが、条件が「コミュファ光が指定するWEBページからの新規申込」で、A8リンク先がその窓口かを確認できない（実クリック禁止）。結果の地域判定は既存の任意条件（九州のみ）に無く、地域の追加はしない方針 |

```html
<a href="https://px.a8.net/svt/ejp?a8mat=4BIND2+8IM9BM+3SPO+BQPZ82" rel="nofollow">超高速インターネットが1年間ずっと月額980円〜！【コミュファ光】</a>

<img border="0" width="1" height="1" src="https://www14.a8.net/0.gif?a8mat=4BIND2+8IM9BM+3SPO+BQPZ82" alt="">
```

### commufa-003

| 項目 | 内容 |
|---|---|
| 種類・寸法 | バナー 300×250 |
| a8mat | 4BIND2+8IM9BM+3SPO+BQROY9 |
| SHA-256 | dca8fd8b79b73fe48b0c612d1e247969eb78b17dea89bc68d9bbd72f9034c3b0 |
| 状態 | 自然検索 OFF・広告専用LP OFF |
| 保留理由 | commufa-001 と同じ。訴求（乗りかえ時の契約解除料全額還元・新規初期費用0円）は公式キャンペーンページで確認済み |

```html
<a href="https://px.a8.net/svt/ejp?a8mat=4BIND2+8IM9BM+3SPO+BQROY9" rel="nofollow">
<img border="0" width="300" height="250" alt="" src="https://www27.a8.net/svt/bgt?aid=261210566515&wid=001&eno=01&mid=s00000017718071009000&mc=1"></a>
<img border="0" width="1" height="1" src="https://www11.a8.net/0.gif?a8mat=4BIND2+8IM9BM+3SPO+BQROY9" alt="">
```

### commufa-004

| 項目 | 内容 |
|---|---|
| 種類・寸法 | バナー 468×60 |
| a8mat | 4BIND2+8IM9BM+3SPO+BQR9IP |
| SHA-256 | 4831a9d8d81c0b1dab1873effd31b6412ee6e4d76660aa89922ef8d36867b3a0 |
| 状態 | 自然検索 OFF・広告専用LP OFF |
| 保留理由 | commufa-001 と同じ |

```html
<a href="https://px.a8.net/svt/ejp?a8mat=4BIND2+8IM9BM+3SPO+BQR9IP" rel="nofollow">
<img border="0" width="468" height="60" alt="" src="https://www27.a8.net/svt/bgt?aid=261210566515&wid=001&eno=01&mid=s00000017718071007000&mc=1"></a>
<img border="0" width="1" height="1" src="https://www16.a8.net/0.gif?a8mat=4BIND2+8IM9BM+3SPO+BQR9IP" alt="">
```

### fon-hikari-001

| 項目 | 内容 |
|---|---|
| 種類・寸法 | バナー 300×250 |
| a8mat | 4BIND2+AJUKQA+548I+609HT |
| SHA-256 | 878a12510264842802f48df2dccdb8929829a2b0330e8eb6c3223dad015cd643 |
| 状態 | 自然検索 OFF・広告専用LP OFF |
| 保留理由 | 画像の「月額¥3,980（税抜）・税込¥4,378」は旧料金（2022/7/1〜2026/6/9申込分）。2026/6/10以降の申込は税込4,928円 |

```html
<a href="https://px.a8.net/svt/ejp?a8mat=4BIND2+AJUKQA+548I+609HT" rel="nofollow">
<img border="0" width="300" height="250" alt="" src="https://www21.a8.net/svt/bgt?aid=261210566638&wid=001&eno=01&mid=s00000023877001009000&mc=1"></a>
<img border="0" width="1" height="1" src="https://www17.a8.net/0.gif?a8mat=4BIND2+AJUKQA+548I+609HT" alt="">
```

### fon-hikari-002

| 項目 | 内容 |
|---|---|
| 種類・寸法 | テキスト |
| a8mat | 4BIND2+AJUKQA+548I+5Z6WY |
| SHA-256 | 2620f89856ed9a91dd033ee4f925eaa6b68b21a4aa7d2559605975e7e613a7c6 |
| 状態 | 自然検索 OFF・広告専用LP OFF |
| 保留理由 | 「下り最大2Gbps」は公式と一致（技術規格上の最大値と注記あり）。ただし提供エリア限定（北海道・関東・東海・関西・福岡・佐賀・広島・岡山の一部）で、既存回答で地域を判定できず、A8専用窓口の現行条件も未確認 |

```html
<a href="https://px.a8.net/svt/ejp?a8mat=4BIND2+AJUKQA+548I+5Z6WY" rel="nofollow">下り最大2Gbpsの超高速光回線【Fon光】</a>
<img border="0" width="1" height="1" src="https://www17.a8.net/0.gif?a8mat=4BIND2+AJUKQA+548I+5Z6WY" alt="">
```

### fon-hikari-003

| 項目 | 内容 |
|---|---|
| 種類・寸法 | テキスト |
| a8mat | 4BIND2+AJUKQA+548I+5ZMCI |
| SHA-256 | 164c17ee255b02ea6ae681f446ff8d05e871ea4c53eeef328b0c0a9e341726ae |
| 状態 | 自然検索 OFF・広告専用LP OFF |
| 保留理由 | 「2Gbpsを安く使いたいなら」：公式に他社との比較根拠が無い |

```html
<a href="https://px.a8.net/svt/ejp?a8mat=4BIND2+AJUKQA+548I+5ZMCI" rel="nofollow">2Gbpsを安く使いたいならFon光</a>
<img border="0" width="1" height="1" src="https://www12.a8.net/0.gif?a8mat=4BIND2+AJUKQA+548I+5ZMCI" alt="">
```

### biglobe-aun-001

| 項目 | 内容 |
|---|---|
| 種類・寸法 | バナー 300×250 |
| a8mat | 4BIND2+BH6ULU+3HKU+1BNYOX |
| SHA-256 | 8abcf1fda9677f12d74253f7c09ca270e34f3dccdd7c0e4a1269cb86ea651819 |
| 状態 | 自然検索 OFF・広告専用LP OFF |
| 保留理由 | 画像は「当社限定 最大50,000円キャッシュバック・最短開通確認後即日振込み」。A8のPR文（最大45,000円）と相違し、アウンの専用申込窓口はリンク先（実クリック禁止）でしか確認できない |

```html
<a href="https://px.a8.net/svt/ejp?a8mat=4BIND2+BH6ULU+3HKU+1BNYOX" rel="nofollow">
<img border="0" width="300" height="250" alt="" src="https://www23.a8.net/svt/bgt?aid=261210566694&wid=001&eno=01&mid=s00000016275008006000&mc=1"></a>
<img border="0" width="1" height="1" src="https://www19.a8.net/0.gif?a8mat=4BIND2+BH6ULU+3HKU+1BNYOX" alt="">
```

### biglobe-aun-002

| 項目 | 内容 |
|---|---|
| 種類・寸法 | バナー 468×60 |
| a8mat | 4BIND2+BH6ULU+3HKU+1BNJ9D |
| SHA-256 | 77161a6827d438944f25582db5c19f2b1d4e025682d0d06a959fe1270543d035 |
| 状態 | 自然検索 OFF・広告専用LP OFF |
| 保留理由 | biglobe-aun-001 と同じ |

```html
<a href="https://px.a8.net/svt/ejp?a8mat=4BIND2+BH6ULU+3HKU+1BNJ9D" rel="nofollow">
<img border="0" width="468" height="60" alt="" src="https://www26.a8.net/svt/bgt?aid=261210566694&wid=001&eno=01&mid=s00000016275008004000&mc=1"></a>
<img border="0" width="1" height="1" src="https://www16.a8.net/0.gif?a8mat=4BIND2+BH6ULU+3HKU+1BNJ9D" alt="">
```

### biglobe-aun-003

| 項目 | 内容 |
|---|---|
| 種類・寸法 | バナー 234×60 |
| a8mat | 4BIND2+BH6ULU+3HKU+1BO6EP |
| SHA-256 | 7ed8d6bdb3b2659d0c1366d51dc9f229662cca439d3c3aaea3a4a6a244f2cfd4 |
| 状態 | 自然検索 OFF・広告専用LP OFF |
| 保留理由 | biglobe-aun-001 と同じ |

```html
<a href="https://px.a8.net/svt/ejp?a8mat=4BIND2+BH6ULU+3HKU+1BO6EP" rel="nofollow">
<img border="0" width="234" height="60" alt="" src="https://www23.a8.net/svt/bgt?aid=261210566694&wid=001&eno=01&mid=s00000016275008007000&mc=1"></a>
<img border="0" width="1" height="1" src="https://www12.a8.net/0.gif?a8mat=4BIND2+BH6ULU+3HKU+1BO6EP" alt="">
```

