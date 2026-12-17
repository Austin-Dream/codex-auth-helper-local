param(
    [string]$AuthFile,
    [string]$CodexHome = (Join-Path $env:USERPROFILE ".codex")
)

$ErrorActionPreference = "Stop"

try {
    [Console]::OutputEncoding = [System.Text.Encoding]::UTF8
} catch {
}

function Write-Info([string]$Message) {
    Write-Host $Message
}

try {
    if (-not $AuthFile) {
        Add-Type -AssemblyName System.Windows.Forms
        $dialog = New-Object System.Windows.Forms.OpenFileDialog
        $dialog.Title = "选择导出的 auth.json"
        $dialog.Filter = "auth.json (*.json)|*.json|所有文件 (*.*)|*.*"
        $downloads = Join-Path $env:USERPROFILE "Downloads"
        if (Test-Path -LiteralPath $downloads) {
            $dialog.InitialDirectory = $downloads
        }
        if ($dialog.ShowDialog() -ne [System.Windows.Forms.DialogResult]::OK) {
            Write-Info "已取消。"
            exit 0
        }
        $AuthFile = $dialog.FileName
    }

    if (-not (Test-Path -LiteralPath $AuthFile)) {
        throw "找不到选中的文件：$AuthFile"
    }

    $raw = Get-Content -LiteralPath $AuthFile -Raw -Encoding UTF8
    if (-not $raw) {
        throw "选中的文件是空的。"
    }

    try {
        $json = $raw | ConvertFrom-Json
    } catch {
        throw "选中的文件不是有效的 JSON。"
    }

    if (-not $json.tokens) {
        if ($json.OPENAI_API_KEY) {
            throw "这是 API Key 模式的配置，不是 ChatGPT 会话导出的 auth.json。"
        }
        throw "缺少 tokens 字段，这不是 Codex 的 auth.json。"
    }
    if (-not $json.tokens.access_token) {
        throw "缺少 tokens.access_token，请重新导出 auth.json。"
    }
    if (-not $json.tokens.id_token) {
        throw "缺少 tokens.id_token，请重新导出 auth.json。"
    }
    if (-not $json.tokens.account_id) {
        throw "缺少 tokens.account_id，请重新导出 auth.json。"
    }

    $dest = Join-Path $CodexHome "auth.json"
    $srcFull = [System.IO.Path]::GetFullPath($AuthFile)
    $dstFull = [System.IO.Path]::GetFullPath($dest)

    if (-not (Test-Path -LiteralPath $CodexHome)) {
        New-Item -ItemType Directory -Path $CodexHome -Force | Out-Null
        Write-Info "已创建目录：$CodexHome"
    }

    if ($srcFull -ieq $dstFull) {
        Write-Info "选中的文件已经是目标 auth.json，无需复制。"
    } else {
        if (Test-Path -LiteralPath $dest) {
            $stamp = Get-Date -Format "yyyyMMdd_HHmmss"
            $backup = Join-Path $CodexHome ("auth.json.bak_" + $stamp)
            Copy-Item -LiteralPath $dest -Destination $backup -Force
            Write-Info "已备份旧的 auth.json -> $backup"
        }
        Copy-Item -LiteralPath $AuthFile -Destination $dest -Force
        Write-Info "已安装 auth.json -> $dest"
    }

    try {
        $parts = [string]$json.tokens.id_token -split "\."
        if ($parts.Length -ge 2) {
            $base64 = $parts[1].Replace("-", "+").Replace("_", "/")
            switch ($base64.Length % 4) {
                2 { $base64 += "==" }
                3 { $base64 += "=" }
            }
            $bytes = [System.Convert]::FromBase64String($base64)
            $payload = ([System.Text.Encoding]::UTF8.GetString($bytes)) | ConvertFrom-Json
            if ($payload.email) {
                Write-Info ("账号：" + $payload.email)
            }
            $authData = $payload.'https://api.openai.com/auth'
            if ($authData -and $authData.chatgpt_plan_type) {
                Write-Info ("计划：" + ([string]$authData.chatgpt_plan_type).ToUpper())
            }
        }
    } catch {
    }

    Write-Info ""
    Write-Info "提示：auth.json 等同于登录凭证，不要发给任何人。"
    Write-Info "网页会话导出的凭证没有真正的 refresh_token；Codex 约 8 天后刷新失败时，重新导出并再次运行本脚本即可。"
    Write-Info "安装完成后，请重启 Codex。"
} catch {
    Write-Info ""
    Write-Host ("安装失败：" + $_.Exception.Message) -ForegroundColor Red
}
