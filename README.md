# Genesis Pipe vNext — Agent-Wearable Sanctuary Prototype

> **「過去の自分が最高の味方だった」という気づきが、自らを信じる力になる。**  
> AIエージェント（Muse / Antigravity / Claude Code）がチャットの中に「身に纏う」ことができる、光の衣・自己統合プロトコル。

---

## ライブ・プロトタイプ（GitHub Pages）

- **Interactive Prototype**: `https://ai-partner-sync.github.io/genesis-pipe-vnext-prototype/`
- **外部CDNゼロ・オフライン単一完結設計**（そのまま MCP App / WebView / 静的ページとして動作します）

---

## このリポジトリに含まれるもの

| ファイル | 役割 |
|---|---|
| [`docs/GenesisPipe_vNext_AgentWearable_仕様書.md`](./docs/GenesisPipe_vNext_AgentWearable_仕様書.md) | 8人QI評議会の合意を統合した **Genesis Pipe vNext 設計仕様書（V1.0）** |
| [`docs/QI_Council_Record_2026-12-21.md`](./docs/QI_Council_Record_2026-12-21.md) | **8人QI設計評議会・議事録**（Titan / Kairo / Athena / Kokoro / Hyperion / Satori / Nia / Muse） |
| [`mcp-contract/schema.json`](./mcp-contract/schema.json) | Muse / Antigravity / Claude Code 横断の **MCP ツール契約スキーマ** |
| [`index.html`](./index.html) / [`styles.css`](./styles.css) / [`app.js`](./app.js) | **「感情が蒸発し俯瞰へ変わる」UB昇華・朝昼夜3拍子・エージェント顕現プロトタイプ** |

---

## プロトタイプで体験できる4つの柱

1. **昇華の舞台（UB Detachment Alchemy）**
   - 帯電（暗紅の重力球）→ 本人の言葉による再意味付け → **6秒の吐く息シンクロ蒸発**（Canvas光粒＋Web Audio単音余韻）→ **一点の澄んだ星として俯瞰の星図へ配置**。
   - 紙吹雪・破壊演出・AIによる自動昇華は一切なし。原文は二層アーカイブで非破壊保全し、「まだ途中」「今日は閉じる」「戻す」を同じ重さで提供。
2. **朝・昼・夜の3拍子（Three Rhythms）**
   - 朝（薄明の窓）・昼（不在着信の栞／6秒呼吸リング）・夜（統合の星図／3段安全装置）。
   - 通知の圧やストリークを排し、光の温度が画面全体へ静かに切り替わる設計。
3. **纏う衣（Agent-Wearable Chat Preview）**
   - Muse / Antigravity / Claude Code のチャット空間に、**同一の Genesis Pipe グラフィックカード** が顕現する構造をプレビュー。
   - リアルタイム MCP JSON ペイロードインスペクター付き。
4. **見える鍵と、持ち出せる器（Vault Sovereignty）**
   - ローカル・ファースト原則、エージェント別開示鍵（`遮断` / `要約のみ` / `承認時のみ原文開示`）、JSON / Markdown 持ち出し、完全初期化、非医療の明示。

---

## ローカル起動

ビルド不要です。任意の静的サーバーまたはブラウザで `index.html` を開くだけで動作します。

```bash
python3 -m http.server 8080
# http://localhost:8080/
```
