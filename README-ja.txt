Active Tab Highlight — v0.1.0
導入フォルダー：sd-webui-active-tab-highlight

機能：本体の選択中タブと対応する下層タブを白く表示します。
対応範囲：Windowsの実機確認記録（2026年11月21日のWebUI版表示）。
- AUTOMATIC1111（A1111）　v1.10.1 ／ Gradio 3.41.2
  Git commit: 82a973c04367123ae98bd9abdf80d9eda9b910e2
- Stable Diffusion WebUI Forge　f2.0.1v1.10.1-previous-669-gdfdcbab6 ／ Gradio 4.40.0
  Git commit: dfdcbab685e57677014f05a3309b48cc87383167
- Forge Neo　neo 2.28 ／ Python 3.13.15 ／ Gradio 4.40.0  
  Git commit: be88133c7d55234951d06e4636d72efe8d1c25c3
- EasyForgeNeo　neo 2.28 ／ Python 3.13.12 ／ Gradio 4.40.0  
  Git commit: fd64ddb9effa6b88fcb5123bcfba31926c61e3ff

WebUI本体のコミット番号は、2026年12月10日に、11月21日の実機試験記録と各環境のGit履歴を照合して確認しました。
記載した確認環境以外での動作は保証していません。WebUIや依存拡張を更新した後も同様です。
仕様・制限：標準Gradio構造を対象にします。独自のタブ構造、閉じたShadow DOM、iframe、将来の本体の構造変更への対応は保証していません。

導入：本体完全停止→同種の旧拡張をextensions外へ退避→sd-webui-active-tab-highlightを本体extensionsへ1つだけコピー→再起動→Ctrl+F5。アンインストールは停止後にフォルダーを外して再起動します。
同種拡張の旧版をextensionsの中で改名して残さないでください。

各ライセンスに従って改変・再配布できます。生成画像やモデルの権利は本品のライセンスとは別です。
LICENSE / COPYRIGHT.txt / THIRD_PARTY_NOTICES.mdに出典と権利表示をまとめています。
PACKAGE_INFO.jsonは入力ZIP、実行build、梱包版を分けて記録しています。
SOURCE_LICENSE_MAP.jsonは全実行ファイルと必要な設定データのハッシュと適用ライセンスです。
個別の導入支援・環境調査・変更や修正対応は含みません。不具合報告は任意で、調査・返信・修正・更新を約束しません。
本ツールは単体で使える無料の拡張です。実機確認の範囲と版の履歴はREADME.mdおよびPACKAGE_INFO.jsonをご覧ください。
