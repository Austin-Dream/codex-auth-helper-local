/* Codex 认证助手 · 本地版书签脚本
 *
 * 用法：在已登录 ChatGPT 的 https://chatgpt.com 页面执行。
 * 只请求同源的 /api/auth/session，不在本机之外保存任何数据。
 *
 * 生成 auth.json 的字段与上游插件 zhishile/codex-auth-helper
 * （extension/popup/popup.js 的 generateCodexAuthJson）保持一致。
 */
(function () {
  "use strict";

  var HOST = "chatgpt.com";
  var PANEL_ID = "cah-panel";
  var STYLE_ID = "cah-style";
  var countdownTimer = null;

  if (location.hostname !== HOST) {
    alert("请先打开并登录 https://chatgpt.com，再点击这个书签。");
    return;
  }

  if (document.getElementById(PANEL_ID)) {
    return;
  }

  ensureStyle();
  var panel = document.createElement("div");
  panel.id = PANEL_ID;
  panel.setAttribute("role", "dialog");
  panel.setAttribute("aria-label", "Codex 认证助手");
  document.body.appendChild(panel);
  showLoading(panel);

  var controller = new AbortController();
  var timeout = setTimeout(function () {
    controller.abort();
  }, 20000);

  fetch("https://chatgpt.com/api/auth/session", {
    method: "GET",
    credentials: "include",
    cache: "no-store",
    signal: controller.signal,
    headers: {
      "Cache-Control": "no-cache",
      "Pragma": "no-cache"
    }
  })
    .then(function (response) {
      if (response.status === 401 || response.status === 403) {
        throw new Error("UNAUTHORIZED");
      }
      if (!response.ok) {
        throw new Error("HTTP_" + response.status);
      }
      return response.json();
    })
    .then(function (session) {
      clearTimeout(timeout);
      if (!session || !session.accessToken) {
        throw new Error("TOKEN_EMPTY");
      }
      renderPanel(panel, session);
    })
    .catch(function (error) {
      clearTimeout(timeout);
      showError(panel, error);
    });

  function ensureStyle() {
    if (document.getElementById(STYLE_ID)) {
      return;
    }
    var style = document.createElement("style");
    style.id = STYLE_ID;
    style.textContent = [
      "#cah-panel{position:fixed;right:24px;bottom:24px;width:364px;max-width:calc(100vw - 32px);z-index:2147483647;background:#fff;color:#17201a;border:1px solid #d8e0d8;border-radius:16px;box-shadow:0 24px 80px rgba(21,23,19,.28);font-family:system-ui,-apple-system,BlinkMacSystemFont,'Segoe UI','Microsoft YaHei',sans-serif;font-size:13px;line-height:1.5;padding:18px;box-sizing:border-box;text-align:left;color-scheme:light}",
      "#cah-panel *{box-sizing:border-box}",
      "#cah-panel button{font-family:inherit;font-size:13px;line-height:1.2;border:0;cursor:pointer;margin:0}",
      "#cah-panel code{font-family:ui-monospace,SFMono-Regular,Consolas,monospace;font-size:11px;background:#f0f4ef;border-radius:4px;padding:1px 4px;word-break:break-all}",
      "#cah-panel .cah-head{display:flex;justify-content:space-between;align-items:flex-start;gap:12px;border-bottom:1px solid #e6ece4;padding-bottom:12px;margin-bottom:14px}",
      "#cah-panel .cah-title{font-size:15px;font-weight:800;color:#101710;letter-spacing:.01em}",
      "#cah-panel .cah-sub{font-size:11px;color:#7a847b;margin-top:2px}",
      "#cah-panel .cah-close{width:28px;height:28px;border-radius:8px;background:#f0f4ef;color:#4c574e;font-size:18px;line-height:1;display:flex;align-items:center;justify-content:center;flex:0 0 auto}",
      "#cah-panel .cah-close:hover{background:#e4ebe1}",
      "#cah-panel .cah-loading{display:flex;align-items:center;gap:10px;padding:6px 2px;color:#4c574e;font-size:13px}",
      "#cah-panel .cah-spinner{width:16px;height:16px;border-radius:50%;border:2px solid #d8e0d8;border-top-color:#178a4b;display:inline-block;animation:cah-spin .8s linear infinite;flex:0 0 auto}",
      "@keyframes cah-spin{to{transform:rotate(360deg)}}",
      "#cah-panel .cah-error{color:#a12b2b;font-size:13px;line-height:1.6;border:1px solid #f1c9c9;background:#fff7f7;border-radius:10px;padding:12px;word-break:break-word}",
      "#cah-panel .cah-profile{display:flex;align-items:center;gap:10px;margin-bottom:14px}",
      "#cah-panel .cah-avatar{width:38px;height:38px;border-radius:50%;background:linear-gradient(135deg,#1d8f5a,#78d6a7);color:#fff;font-weight:800;font-size:15px;display:flex;align-items:center;justify-content:center;flex:0 0 auto;overflow:hidden}",
      "#cah-panel .cah-user{min-width:0;flex:1 1 auto}",
      "#cah-panel .cah-name{font-size:13px;font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}",
      "#cah-panel .cah-email{font-size:11px;color:#7a847b;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}",
      "#cah-panel .cah-plan{font-size:10px;font-weight:800;letter-spacing:.06em;border-radius:999px;padding:4px 8px;background:#eef3ed;color:#4c574e;flex:0 0 auto}",
      "#cah-panel .cah-plan.cah-paid{background:#e9f8ef;color:#177a45}",
      "#cah-panel .cah-rows{border:1px solid #e6ece4;border-radius:10px;overflow:hidden;margin-bottom:12px}",
      "#cah-panel .cah-row{display:flex;justify-content:space-between;align-items:center;gap:12px;padding:8px 11px;border-bottom:1px solid #eef3ed;font-size:12px}",
      "#cah-panel .cah-row:last-child{border-bottom:0}",
      "#cah-panel .cah-row span:first-child{color:#7a847b;flex:0 0 auto}",
      "#cah-panel .cah-row span:last-child{font-weight:700;text-align:right;word-break:break-word}",
      "#cah-panel .cah-ok{color:#178a4b}",
      "#cah-panel .cah-danger{color:#b23b3b}",
      "#cah-panel .cah-warn{font-size:11px;line-height:1.55;color:#805a19;background:#fff9ec;border:1px solid #f1dfb8;border-radius:10px;padding:9px 11px;margin-bottom:12px}",
      "#cah-panel .cah-actions{display:grid;grid-template-columns:1fr 1fr;gap:8px}",
      "#cah-panel .cah-btn{min-height:38px;border-radius:9px;background:#17201a;color:#fff;font-weight:800;padding:0 12px}",
      "#cah-panel .cah-btn:hover{background:#243027}",
      "#cah-panel .cah-btn.cah-secondary{background:#fff;color:#17201a;border:1px solid #d8e0d8}",
      "#cah-panel .cah-btn.cah-secondary:hover{background:#f5f8f4}",
      "#cah-panel .cah-note{margin-top:10px;color:#7a847b;font-size:11px;line-height:1.55}",
      "#cah-panel .cah-status{margin-top:8px;min-height:16px;font-size:11px;line-height:1.4;color:#178a4b;font-weight:700}",
      "#cah-panel .cah-status.cah-bad{color:#b23b3b}"
    ].join("");
    (document.head || document.documentElement).appendChild(style);
  }

  function bindClose(target) {
    var close = target.querySelector("#cah-close");
    if (close) {
      close.addEventListener("click", closePanel);
    }
  }

  function closePanel() {
    if (countdownTimer) {
      clearInterval(countdownTimer);
      countdownTimer = null;
    }
    var p = document.getElementById(PANEL_ID);
    if (p) {
      p.remove();
    }
    var s = document.getElementById(STYLE_ID);
    if (s) {
      s.remove();
    }
  }

  function showLoading(target) {
    target.innerHTML = [
      '<div class="cah-head">',
      '  <div><div class="cah-title">Codex 认证助手</div><div class="cah-sub">本地版 · Austin-Dream 维护</div></div>',
      '  <button type="button" class="cah-close" id="cah-close" aria-label="关闭">×</button>',
      "</div>",
      '<div class="cah-loading"><span class="cah-spinner"></span><span>正在读取 ChatGPT 会话…</span></div>'
    ].join("");
    bindClose(target);
  }

  function showError(target, error) {
    var message = "读取失败，请确认已在当前浏览器登录 ChatGPT，然后刷新页面重试。";
    if (error && error.message === "UNAUTHORIZED") {
      message = "当前 ChatGPT 页面未登录，请先登录后再试。";
    } else if (error && error.message === "TOKEN_EMPTY") {
      message = "没有读取到 accessToken。请确认当前账号已正常登录 ChatGPT。";
    } else if (error && error.name === "AbortError") {
      message = "读取会话超时，请刷新 ChatGPT 页面后重试。";
    } else if (error && error.message && error.message.indexOf("HTTP_") === 0) {
      message = "会话接口返回异常（" + error.message.slice(5) + "），请稍后重试。";
    } else if (error && error.message) {
      message = "读取失败：" + error.message;
    }
    target.innerHTML = [
      '<div class="cah-head">',
      '  <div><div class="cah-title">Codex 认证助手</div><div class="cah-sub">本地版 · Austin-Dream 维护</div></div>',
      '  <button type="button" class="cah-close" id="cah-close" aria-label="关闭">×</button>',
      "</div>",
      '<div class="cah-error" id="cah-error-text"></div>'
    ].join("");
    target.querySelector("#cah-error-text").textContent = message;
    bindClose(target);
  }

  function base64UrlEncode(value) {
    var bytes = new TextEncoder().encode(JSON.stringify(value));
    var binary = "";
    for (var i = 0; i < bytes.length; i++) {
      binary += String.fromCharCode(bytes[i]);
    }
    return btoa(binary).replace(/=/g, "").replace(/\+/g, "-").replace(/\//g, "_");
  }

  // 与上游插件 popup.js 的 generateCodexAuthJson() 保持一致。
  function generateCodexAuthJson(session) {
    var accountId = (session.account && session.account.id) || "";
    var email = (session.user && session.user.email) || "";
    var planType = (session.account && session.account.planType) || "free";
    var userId = (session.user && session.user.id) || "";
    var iat = Math.floor(Date.now() / 1000);
    var exp = session.expires
      ? Math.floor(new Date(session.expires).getTime() / 1000)
      : iat + 30 * 24 * 3600;

    var jwtHeader = { alg: "none", typ: "JWT", cpa_synthetic: true };
    var jwtPayload = {
      iat: iat,
      exp: exp,
      "https://api.openai.com/auth": {
        chatgpt_account_id: accountId,
        chatgpt_plan_type: planType,
        chatgpt_user_id: userId,
        user_id: userId
      },
      email: email
    };

    var authConfig = {
      auth_mode: "chatgpt",
      OPENAI_API_KEY: null,
      tokens: {
        id_token: base64UrlEncode(jwtHeader) + "." + base64UrlEncode(jwtPayload) + ".synthetic",
        access_token: session.accessToken,
        refresh_token: session.sessionToken || "placeholder",
        account_id: accountId
      },
      last_refresh: new Date().toISOString()
    };

    return JSON.stringify(authConfig, null, 2);
  }

  function decodeJwtPayload(token) {
    try {
      var parts = String(token).split(".");
      if (parts.length < 2) {
        return null;
      }
      var base64 = parts[1].replace(/-/g, "+").replace(/_/g, "/");
      while (base64.length % 4) {
        base64 += "=";
      }
      var binary = atob(base64);
      var bytes = new Uint8Array(binary.length);
      for (var i = 0; i < binary.length; i++) {
        bytes[i] = binary.charCodeAt(i);
      }
      return JSON.parse(new TextDecoder().decode(bytes));
    } catch (error) {
      return null;
    }
  }

  function pad(value) {
    return String(value).padStart(2, "0");
  }

  function formatLocalDate(date) {
    return date.getFullYear() + "-" + pad(date.getMonth() + 1) + "-" + pad(date.getDate()) +
      " " + pad(date.getHours()) + ":" + pad(date.getMinutes());
  }

  function formatRemaining(ms) {
    if (ms <= 0) {
      return "已过期";
    }
    var days = Math.floor(ms / 86400000);
    var hours = Math.floor((ms % 86400000) / 3600000);
    var minutes = Math.floor((ms % 3600000) / 60000);
    var seconds = Math.floor((ms % 60000) / 1000);
    if (days > 0) {
      return days + "天 " + hours + "时 " + minutes + "分";
    }
    if (hours > 0) {
      return hours + "时 " + minutes + "分 " + seconds + "秒";
    }
    return minutes + "分 " + seconds + "秒";
  }

  function sessionExpiry(session) {
    if (session.expires) {
      var fromSession = new Date(session.expires);
      if (!isNaN(fromSession.getTime())) {
        return fromSession;
      }
    }
    var payload = decodeJwtPayload(session.accessToken);
    if (payload && payload.exp) {
      var fromToken = new Date(payload.exp * 1000);
      if (!isNaN(fromToken.getTime())) {
        return fromToken;
      }
    }
    return null;
  }

  function copyText(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      return navigator.clipboard.writeText(text).catch(function () {
        return copyByTextarea(text);
      });
    }
    return copyByTextarea(text);
  }

  function copyByTextarea(text) {
    return new Promise(function (resolve, reject) {
      var ta = document.createElement("textarea");
      ta.value = text;
      ta.setAttribute("readonly", "");
      ta.setAttribute("data-cah-copy", "1");
      ta.style.position = "fixed";
      ta.style.top = "-9999px";
      ta.style.left = "-9999px";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.focus();
      ta.select();
      var ok = false;
      try {
        ok = document.execCommand("copy");
      } catch (error) {
        ok = false;
      }
      ta.remove();
      if (ok) {
        resolve();
      } else {
        reject(new Error("copy_failed"));
      }
    });
  }

  function renderPanel(target, session) {
    var authJsonString = generateCodexAuthJson(session);
    var user = session.user || {};
    var account = session.account || {};
    var planType = String(account.planType || "free");
    var planUpper = planType.toUpperCase();
    var displayName = user.name || "ChatGPT 用户";
    var displayEmail = user.email || "未绑定邮箱";
    var initial = (user.name || user.email || "C").trim().charAt(0).toUpperCase();
    var expiresAt = sessionExpiry(session);

    target.innerHTML = [
      '<div class="cah-head">',
      '  <div><div class="cah-title">Codex 认证助手</div><div class="cah-sub">本地版 · Austin-Dream 维护</div></div>',
      '  <button type="button" class="cah-close" id="cah-close" aria-label="关闭">×</button>',
      "</div>",
      '<div class="cah-profile">',
      '  <div class="cah-avatar" id="cah-avatar"></div>',
      '  <div class="cah-user"><div class="cah-name" id="cah-name"></div><div class="cah-email" id="cah-email"></div></div>',
      '  <div class="cah-plan" id="cah-plan"></div>',
      "</div>",
      '<div class="cah-rows">',
      '  <div class="cah-row"><span>状态</span><span class="cah-ok">本地生成完成</span></div>',
      '  <div class="cah-row"><span>令牌到期</span><span id="cah-exp"></span></div>',
      '  <div class="cah-row"><span>剩余时间</span><span id="cah-countdown"></span></div>',
      "</div>",
      '<div class="cah-warn">网页会话里只有 access_token，没有真正的 refresh_token。Codex 大约 8 天后（或令牌到期时）会尝试刷新并失败；届时重新导出一次覆盖即可。长期使用请走官方登录。</div>',
      '<div class="cah-actions">',
      '  <button type="button" class="cah-btn" id="cah-save">保存 auth.json</button>',
      '  <button type="button" class="cah-btn cah-secondary" id="cah-copy">复制配置</button>',
      "</div>",
      '<div class="cah-note">保存后放到 <code>%USERPROFILE%\\.codex\\auth.json</code>（Windows）。若没有弹出保存窗口，会自动下载到下载目录。</div>',
      '<div class="cah-status" id="cah-status"></div>'
    ].join("");

    target.querySelector("#cah-avatar").textContent = initial;
    target.querySelector("#cah-name").textContent = displayName;
    target.querySelector("#cah-email").textContent = displayEmail;
    var planEl = target.querySelector("#cah-plan");
    planEl.textContent = planUpper;
    planEl.classList.add(/^(plus|pro|team|business|enterprise)$/i.test(planType) ? "cah-paid" : "cah-free");

    var expEl = target.querySelector("#cah-exp");
    var countdownEl = target.querySelector("#cah-countdown");
    if (expiresAt) {
      expEl.textContent = formatLocalDate(expiresAt);
      countdownEl.textContent = formatRemaining(expiresAt.getTime() - Date.now());
      countdownTimer = setInterval(function () {
        var remaining = expiresAt.getTime() - Date.now();
        countdownEl.textContent = formatRemaining(remaining);
        if (remaining <= 0) {
          countdownEl.classList.add("cah-danger");
          clearInterval(countdownTimer);
          countdownTimer = null;
        }
      }, 1000);
    } else {
      expEl.textContent = "未知";
      countdownEl.textContent = "未知";
    }

    var statusEl = target.querySelector("#cah-status");
    function setStatus(message, bad) {
      statusEl.textContent = message;
      statusEl.className = "cah-status" + (bad ? " cah-bad" : "");
    }

    bindClose(target);

    target.querySelector("#cah-copy").addEventListener("click", function () {
      copyText(authJsonString)
        .then(function () {
          setStatus("已复制 auth.json 的全部内容");
        })
        .catch(function () {
          setStatus("复制失败，请改用“保存 auth.json”", true);
        });
    });

    target.querySelector("#cah-save").addEventListener("click", function () {
      saveAuthJson(authJsonString, setStatus);
    });
  }

  function saveAuthJson(text, setStatus) {
    function downloadFallback() {
      try {
        var blob = new Blob([text], { type: "application/json" });
        var url = URL.createObjectURL(blob);
        var link = document.createElement("a");
        link.href = url;
        link.download = "auth.json";
        link.style.display = "none";
        document.body.appendChild(link);
        link.click();
        link.remove();
        setTimeout(function () {
          URL.revokeObjectURL(url);
        }, 60000);
        setStatus("已开始下载 auth.json");
      } catch (error) {
        setStatus("保存失败，请改用“复制配置”", true);
      }
    }

    if (window.showSaveFilePicker) {
      try {
        window.showSaveFilePicker({
          suggestedName: "auth.json",
          types: [{ description: "JSON 文件", accept: { "application/json": [".json"] } }]
        }).then(function (handle) {
          return handle.createWritable().then(function (writable) {
            return writable.write(text).then(function () {
              return writable.close();
            });
          });
        }).then(function () {
          setStatus("已保存 auth.json");
        }).catch(function (error) {
          if (error && error.name === "AbortError") {
            setStatus("已取消保存");
            return;
          }
          downloadFallback();
        });
      } catch (error) {
        downloadFallback();
      }
      return;
    }

    downloadFallback();
  }
})();
