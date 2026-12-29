# Active Tab Highlight

**配布版 · Release**　`v0.1.0`

> 表示が不自然なときは、ブラウザーの翻訳メニューで「原文を表示」または元の言語を選んでください。
>
> If the text looks wrong, choose “Show original” or select the original language in your browser’s translation menu.

Stable Diffusion WebUI向けの無料拡張です。
各メインタブと対応するサブタブで、選択に合わせて白い強調表示が切り替わります。

A free extension for Stable Diffusion WebUI.
The white highlight follows the selection in the main tab bar and in supported subtabs.

************************************************

## 実演動画 · Video demos

選択中のメインタブと対応するサブタブを白く強調する動作を、実際のWebUI画面で紹介します。

The demo shows how the selected main tab and supported subtabs are highlighted in the WebUI.

| 日本語版 | English |
| --- | --- |
| [![日本語の実演動画](https://github.com/user-attachments/assets/b6e1dbe8-1e17-450f-b847-ef2267c1de67)](https://youtu.be/hLgrO06vNrk) | [![English demo video](https://github.com/user-attachments/assets/aea521f6-bb59-45ca-a786-f74b72ee19c0)](https://youtu.be/JTNDuK_zIUk) |
| [YouTubeで実演を見る](https://youtu.be/hLgrO06vNrk) | [Watch the demo on YouTube](https://youtu.be/JTNDuK_zIUk) |

[公式サイトで拡張のオン・オフを見比べる（日本語）](https://pilandok-vdwhm5.my.canva.site/forge-applications-active-tab-10/active-tab-highlight-) · [See the on/off comparison on the official site (English)](https://pilandok-vdwhm5.my.canva.site/forge-applications-active-tab-10/active-tab-highlight-english)

************************************************

## 動作確認環境 · Tested environments

以下は2026年11月21日のWindows実機試験で使ったWebUIの構成です。
確認した操作と前提条件はツールごとに異なります。

The following WebUI configurations were used in the Windows tests on November 21, 2026.
Tested workflows and requirements vary by tool.

- **AUTOMATIC1111（A1111）**　`v1.10.1` ／ Gradio `3.41.2`  
  Git commit: `82a973c04367123ae98bd9abdf80d9eda9b910e2`
- **Stable Diffusion WebUI Forge**　`f2.0.1v1.10.1-previous-669-gdfdcbab6` ／ Gradio `4.40.0`  
  Git commit: `dfdcbab685e57677014f05a3309b48cc87383167`
- **Forge Neo**　`neo 2.28` ／ Python `3.13.15` ／ Gradio `4.40.0`  
  Git commit: `be88133c7d55234951d06e4636d72efe8d1c25c3`
- **EasyForgeNeo**　`neo 2.28` ／ Python `3.13.12` ／ Gradio `4.40.0`  
  Git commit: `fd64ddb9effa6b88fcb5123bcfba31926c61e3ff`

WebUI本体のコミット番号は、2026年12月10日に、11月21日の実機試験記録と各環境のGit履歴を照合して確認しました。
記載した確認環境以外での動作は保証していません。WebUIや依存拡張を更新した後も同様です。

The WebUI commits used in the November 21 tests were verified on December 10, 2026, against the test record and the local Git histories.
Operation outside the recorded test configurations is not guaranteed, including after WebUI or dependency updates.

4環境に共通する実機試験では、標準ライトテーマで `txt2img` と `img2img` を切り替え、白い強調表示が選択に追従することを確認しました。
確認したサブタブは環境ごとに異なります。

In a test shared across all four Windows WebUIs, we switched between `txt2img` and `img2img`
in the standard light theme and verified that the white highlight followed the selection.
The subtabs tested vary by WebUI.

************************************************

### Forge Neo 2.34での追加確認 · Additional Forge Neo 2.34 testing

Windowsの公式Forge Neo 2.34とEasyForgeNeo（Forge Neo 2.34）で、配布版 `v0.1.0` の動作を確認しました。

The existing `v0.1.0` release was tested on Windows with official Forge Neo 2.34 and EasyForgeNeo running Forge Neo 2.34.

#### EasyForgeNeoでの追加実機確認（2026-12-28） · Additional EasyForgeNeo testing (2026-12-28)

Windows 11のEasyForgeNeo（Forge Neo 2.34）、Python `3.13.18`、PyTorch `2.16.0+cu134`、NVIDIA GeForce RTX 3070（VRAM 8 GB）で確認しました。配布版 `v0.1.0` で `txt2img` と `img2img` を切り替え、選択したメインタブに白い強調が移ることを確認しました。

Tested on Windows 11 with EasyForgeNeo (Forge Neo 2.34), Python `3.13.18`, PyTorch `2.16.0+cu134`, and an NVIDIA GeForce RTX 3070 (8 GB VRAM). With release `v0.1.0`, we switched between `txt2img` and `img2img` and verified that the white highlight followed the selected main tab.

#### Forge Neo 2.34の標準表示と本拡張の範囲 · Built-in styling and extension scope

Forge Neo 2.34では、標準のメインタブとSettingsの選択タブも色や太字で見分けられます。本拡張は、白い強調表示を選びたい場合や、Extra Networksなど対応するサブタブにも同じ強調を使いたい場合に追加できます。

Forge Neo 2.34 already distinguishes the selected main tab and the selected Settings tab through its own styling. This extension is optional if you prefer its white highlight and want it on supported subtabs such as Extra Networks.

## 入手・導入 · Download and install

1. このリポジトリの **Releases** から `sd-webui-active-tab-highlight-v0.1.0.zip` を入手し、展開します。  
   Download `sd-webui-active-tab-highlight-v0.1.0.zip` from this repository’s **Releases** and extract it.
2. WebUIを完全に終了し、旧版があれば `extensions` の外に退避します。  
   Fully stop the WebUI and move any older copy of this extension outside `extensions`.
3. 展開した `sd-webui-active-tab-highlight` フォルダーを `extensions` の直下に1つだけ置きます。中に `javascript` が直接入っているフォルダーです。  
   Place one copy of `sd-webui-active-tab-highlight` directly under `extensions`. Use the folder containing `javascript` directly.
4. WebUIを起動してブラウザーで `Ctrl+F5` を押し、メインタブとサブタブを切り替えて、選択中のタブが白くなることを確認します。  
   Start the WebUI, press `Ctrl+F5` in the browser, and switch between main and nested tabs to verify that the selected tab turns white.

************************************************

## 更新・取り外し · Update and remove

ZIP版の更新も同じ手順で行います。
取り外すときはWebUIを終了し、拡張フォルダーを `extensions` の外に移して再起動し、ブラウザーを再読み込みします。
前の版へ戻す場合は、起動前に退避した版を1つ戻してください。

For a ZIP update, follow the same steps with the new ZIP. To uninstall, stop the WebUI, move the
extension folder outside `extensions`, then restart and reload the browser. To roll back, restore
one backed-up copy before restarting.

************************************************

## ライセンス · License

AGPL-3.0-only. [LICENSE](LICENSE) · [THIRD_PARTY_NOTICES](THIRD_PARTY_NOTICES.md)

************************************************

## サポート案内 · Support

サポートは、このREADMEとリリースノートでの案内です。
動作確認の範囲と導入手順は上の各項目をご覧ください。
導入後に表示が崩れた場合は、「更新・取り外し」の手順で拡張を外すか、退避した前の版に戻してください。

Support is provided through this README and the release notes. See the sections above for tested
configurations and installation steps. If you encounter display issues after installation, follow
“Update and remove” to remove the extension or restore a backed-up version.

************************************************

## 関連作品 · Related projects

**Extra Networks Drawer**は、LoRAやチェックポイントの一覧を画面右側の開閉式パネルに配置するWebUI拡張です。
[Drawer本体をBOOTHで見る（480円）](https://forge-app.booth.pm/items/9343795?utm_source=github&utm_medium=referral&utm_campaign=extra_networks_drawer)

**Extra Networks Drawer** puts the LoRA and checkpoint browser in a collapsible right-hand panel.
[See Extra Networks Drawer on BOOTH (¥480)](https://booth.pm/en/items/9343795?utm_source=github&utm_medium=referral&utm_campaign=extra_networks_drawer)

**Drawer Favorites**はDrawer本体の追加オプションです。[公式ガイドと動作確認（日本語）](https://pilandok-vdwhm5.my.canva.site/forge-applications-active-tab-10/favorites-)

**Drawer Favorites** is an add-on for Extra Networks Drawer. [Official guide and compatibility (English)](https://pilandok-vdwhm5.my.canva.site/forge-applications-active-tab-10/favorites-english)

************************************************

## 開発を支援する · Support development

**Active Tab Highlight** は単体で無料配布しています。
役に立ったら、[Ko-fi](https://ko-fi.com/noyoshimatsu)でこのツールの開発を応援していただけるとうれしいです。
支援は任意です。

**Active Tab Highlight** is available as a free standalone download. If you find it useful, you’re
welcome to support its development on [Ko-fi](https://ko-fi.com/noyoshimatsu). Contributions are optional.
