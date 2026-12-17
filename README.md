# Codex 认证助手 · 本地版

> 仓库：<https://github.com/Austin-Dream/codex-auth-helper-local>
> 把已登录的 ChatGPT 网页会话，导出为 Codex 使用的 `auth.json`。
> 基于 GitHub 开源插件 [zhishile/codex-auth-helper](https://github.com/zhishile/codex-auth-helper)（上游 commit `6325382`，扩展 v1.1.0）做成本地可用的版本。
> 本地维护：[Austin-Dream](https://github.com/Austin-Dream)；打包时间：2026-12-17。

## 先看这里

- 这个包**不包含 Codex 客户端本身**，只负责生成 `auth.json`。电脑上需要另装 Codex 客户端或 CLI。
- 浏览器会话里只能拿到 `access_token`，**拿不到真正的 OAuth `refresh_token`**。Codex 约 8 天后（或令牌到期时）会尝试刷新并失败，届时**重新导出**一次覆盖即可；这不是本包能修复的限制。GitHub 上游 issue 也大量反馈过这个问题。
- 长期稳定使用只能走**官方 OAuth 登录**，拿到带真正 `refresh_token` 的凭证。
- 本工具只使用**已经登录**的 ChatGPT 会话，不能替代 ChatGPT 登录流程。
- 生成的 `auth.json` 等同于登录凭证：**不要发给别人，不要上传网盘、仓库或聊天软件。**

## 最快用法

1. 双击打开本文件夹里的 **`开始使用.html`**。
2. 把页面上的绿色按钮 **“Codex 认证助手”** 拖到浏览器书签栏。
3. 在同一个浏览器里登录 <https://chatgpt.com/>，点一下书签，在右下角面板里点 **“保存 auth.json”**。
4. 双击 **`安装auth.json到Codex.bat`**，选择刚下载的 auth.json，自动备份旧文件并安装到 `%USERPROFILE%\.codex\auth.json`。
5. 重启 Codex。

书签拖不动或点击没反应时，可以直接用页面上的**“粘贴 session JSON 生成”**备用方案（不装扩展、不建书签，也不需要开发者工具）。

## 四种方式

### 方式一：书签（推荐，免安装）

`开始使用.html` 内嵌了书签脚本，页面是纯离线文件，不会请求任何第三方资源。

- 页面按钮可直接拖到书签栏。
- 也可以点“复制书签链接”，手动新建书签后，把 `javascript:...` 整段粘贴到书签的**网址**字段。

> 注意：Chrome 在地址栏直接粘贴 `javascript:` 时会自动剥掉前缀，所以书签需要通过“新建书签”或拖拽链接来创建。

脚本在 chatgpt.com 页面执行，只请求同源的 `/api/auth/session`，然后弹出面板显示账号、计划、到期时间，并可保存/复制 `auth.json`。

### 方式二：粘贴 session JSON（备用，最稳）

1. 在已登录 ChatGPT 的浏览器里打开 <https://chatgpt.com/api/auth/session>。
2. 全选页面内容并复制（是一段 JSON）。
3. 回到 `开始使用.html`，粘贴到“粘贴 session JSON 生成”文本框，点“生成 auth.json”。

这条路径完全在本页内完成，不使用书签注入，也不依赖扩展。**粘贴内容只存在于页面内存，关闭/刷新页面即清空。**

### 方式三：本地加载 Chrome 扩展（上游原版）

本包的 `extension\` 就是上游插件的完整扩展目录，内容与 GitHub 仓库一致，没有改写。

1. Chrome 地址栏输入 `chrome://extensions/`（Edge 用 `edge://extensions/`）。
2. 打开右上角“开发者模式”。
3. 点“加载已解压的扩展程序”，选择本包的 `extension` 文件夹（里面直接有 `manifest.json`）。
4. 在工具栏固定“Codex认证助手”，打开 ChatGPT 页面后点击它。

Chrome 重启后可能提示“停用开发者模式扩展程序”，选择保留/关闭提示即可。这是本地加载未上架扩展的正常提示。

### 方式四：控制台脚本

在 chatgpt.com 按 `F12` 打开开发者工具，切到 Console，粘贴页面“复制控制台脚本”按钮复制出的脚本并回车。效果与书签相同。

控制台粘贴前，Chrome 可能提示“不允许粘贴”；按提示输入 `allow pasting` 即可。只粘贴你信任的代码。

## 安装到 Codex

Windows 配置目录：

```text
%USERPROFILE%\.codex\auth.json
```

- 双击 `安装auth.json到Codex.bat`，选择刚导出的 `auth.json`。
- 脚本会先校验 `tokens.access_token` / `id_token` / `account_id`，若已有旧文件，会自动备份为 `auth.json.bak_yyyyMMdd_HHmmss`，再覆盖安装。
- 不需要管理员权限。
- 也可以双击 `打开Codex配置目录.bat` 打开目录，再手动把 `auth.json` 复制进去。
- 安装后重启 Codex。

如果本机还没有 `%USERPROFILE%\.codex`，说明这台电脑上还没有安装/登录过 Codex；安装助手会自动创建该目录，但 Codex 客户端本身仍需另外安装。

## 文件清单

| 路径 | 说明 |
|---|---|
| `开始使用.html` | 本地主页面（书签、备用生成、自检、说明都在这里） |
| `预览.png` | 主页面截图预览 |
| `extension\` | 上游 Chrome 扩展原版（MV3），用于“加载已解压的扩展程序” |
| `source\bookmarklet.js` | 书签/控制台脚本的可读源码 |
| `source\page.template.html` | 主页面模板 |
| `tools\build-page.mjs` | 由模板 + 书签源码生成 `开始使用.html` |
| `tools\install-auth.ps1` | 安装助手（被 `.bat` 调用） |
| `安装auth.json到Codex.bat` | 双击安装 `auth.json` |
| `打开Codex配置目录.bat` | 创建并打开 `.codex` 目录 |
| `LICENSE` | MIT 许可与版权声明（保留上游署名） |
| `NOTICE.md` | 上游来源、书签思路来源与本地维护者说明 |
| `.gitignore` | 忽略生成的 `auth.json` 等凭证文件，避免误提交 |

修改书签脚本后，重建主页面：

```powershell
node tools\build-page.mjs
```

## 生成的 auth.json 结构

```json
{
  "auth_mode": "chatgpt",
  "OPENAI_API_KEY": null,
  "tokens": {
    "id_token": "<Synthetic JWT>",
    "access_token": "<ChatGPT 会话的 accessToken>",
    "refresh_token": "<sessionToken 或 placeholder>",
    "account_id": "<chatgpt_account_id>"
  },
  "last_refresh": "<生成时刻，ISO 8601>"
}
```

- 字段和上游插件 `extension/popup/popup.js` 的 `generateCodexAuthJson()` 保持一致。
- `id_token` 是 Synthetic JWT，payload 中包含 `chatgpt_account_id`、`chatgpt_plan_type`、`email` 等字段。
- `refresh_token` 来自会话里的 `sessionToken`（没有则写 `placeholder`），**它不是 OpenAI OAuth 的 `refresh_token`，无法用于刷新**；这一点和上游插件一致。
- `last_refresh` 是生成时刻。Codex 大约 8 天后会尝试刷新令牌；失败时界面通常提示 `Your access token could not be refreshed`。

## 常见问题

| 现象 | 处理 |
|---|---|
| 书签点了没反应 / 提示未登录 | 确认当前浏览器已登录 chatgpt.com；刷新页面重试；改用“粘贴 session JSON”方式 |
| 书签拖不动 | 点“复制书签链接”，新建书签，把整段链接粘贴到书签**网址**字段 |
| 保存时没有弹窗 | 会自动触发下载，去浏览器“下载”目录找 `auth.json` |
| 下载文件名不是 auth.json | 另存为 / 重命名成 `auth.json`，扩展名必须保留 `.json` |
| 扩展加载提示缺少 manifest | 选错目录了；要选 `extension` 文件夹，而不是上一级 |
| Codex 仍提示未登录 | 检查 `%USERPROFILE%\.codex\auth.json` 是否存在且文件名正确；用页面“检查 auth.json”自检；重启 Codex |
| 提示 `Your access token could not be refreshed` | 这是已知限制；重新登录 ChatGPT → 重新导出 → 覆盖安装。长期使用需走官方 OAuth |
| 需要手机验证 | 本工具不替代 ChatGPT 登录；只在已有登录会话的前提下导出凭证 |

## 隐私与安全

- `开始使用.html` 是离线文件，没有外部 CDN、统计脚本、字体或图片请求。
- 书签脚本只请求 `https://chatgpt.com/api/auth/session`（同源），不向任何第三方发送数据。
- 书签脚本源码在页面的“查看书签脚本源码”里可直接审计，也在 `source\bookmarklet.js`。
- `auth.json` 和 session JSON 都是登录凭证，请像密码一样保管。
- 建议使用完后删除“下载”目录里多余的凭证副本。

## 维护者、来源与许可

- 本地维护者：[Austin-Dream](https://github.com/Austin-Dream)
- 上游插件：[zhishile/codex-auth-helper](https://github.com/zhishile/codex-auth-helper)，commit `6325382`。`extension\` 目录直接复制自该仓库，未改写。
- 书签化思路参考：[chengchengking/codex-](https://github.com/chengchengking/codex-)（Unlicense）。
- 上游 README 声明 MIT，但上游仓库在 commit `6325382` 中没有 LICENSE 文件；本包保留了来源说明，并附上了 `LICENSE` 与 `NOTICE.md`，请不要删除。如果上游后续补充了正式 LICENSE，请以其为准。
- 本地新增的页面、书签脚本、安装助手由 Austin-Dream 维护，并按 MIT 许可随项目发布；上游扩展版权归其原作者。
- 本包是非官方本地封装，与 OpenAI、上述上游作者均无隶属关系。
