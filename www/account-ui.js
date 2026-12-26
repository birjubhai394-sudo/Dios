import { initializeApp } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js";
import { getAuth, GoogleAuthProvider, signInWithPopup, signOut, onAuthStateChanged } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js";

const firebaseConfig = {
  apiKey: "AIzaSyAV9BLGN_d_mGNfNFEJ_ToDvALAVgHLIb4",
  authDomain: "dios-6b1dc.firebaseapp.com",
  projectId: "dios-6b1dc",
  storageBucket: "dios-6b1dc.firebasestorage.app",
  messagingSenderId: "646371776635",
  appId: "1:646371776635:web:502a34c9f26863b555aade",
  measurementId: "G-H61BG6N3W5"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const provider = new GoogleAuthProvider();

const style = document.createElement('style');
style.textContent = `
  #dios-drawer-card {
    position: fixed !important;
    top: 0 !important;
    right: 0 !important;
    bottom: 0 !important;
    left: auto !important;
    width: 85% !important;
    max-width: 340px !important;
    height: 100vh !important;
    margin: 0 !important;
    border-radius: 0 !important;
    border-left: 1px solid #30363d !important;
    background: #0d1117 !important;
    overflow-y: auto !important;
    box-shadow: -8px 0 28px rgba(0,0,0,0.6) !important;
    display: flex !important;
    flex-direction: column !important;
    justify-content: space-between !important;
    padding: 20px 16px !important;
    box-sizing: border-box !important;
    z-index: 9999 !important;
    transform: translateX(0) !important;
    animation: diosSlideIn 0.22s ease-out;
  }
  @keyframes diosSlideIn {
    from { transform: translateX(100%); }
    to { transform: translateX(0); }
  }
  .dios-profile-header {
    display: flex;
    align-items: center;
    gap: 12px;
    padding-bottom: 16px;
    border-bottom: 1px solid #21262d;
    margin-bottom: 12px;
  }
  .acc-section-btn {
    width: 100%; text-align: left; background: #161b22; color: #f0f6fc;
    border: 1px solid #30363d; padding: 13px 14px; border-radius: 12px;
    font-size: 14px; font-weight: 600; cursor: pointer; margin-top: 10px;
    display: flex; justify-content: space-between; align-items: center;
  }
  .acc-panel {
    display: none; background: #161b22; border: 1px solid #21262d;
    border-radius: 12px; padding: 12px; margin-top: 6px;
  }
  .acc-panel.open { display: block; }
  .recent-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; margin-bottom: 10px; }
  .recent-tab-btn {
    background: #21262d; color: #c9d1d9; border: 1px solid #30363d;
    padding: 8px; border-radius: 8px; font-size: 13px; cursor: pointer; font-weight: 600;
  }
  .recent-tab-btn.active { background: #238636; color: #fff; border-color: #2ea043; }
  .recent-list-item {
    background: #0d1117; border: 1px solid #30363d; border-radius: 8px;
    padding: 8px; margin-top: 6px; font-size: 12px; color: #c9d1d9;
    display: flex; justify-content: space-between; align-items: center; gap: 6px;
  }
  .contact-row { display: flex; gap: 8px; }
  .contact-btn {
    flex: 1; text-align: center; text-decoration: none; padding: 10px 8px;
    border-radius: 8px; font-size: 12px; font-weight: 600; color: #fff;
  }
  .google-login-btn {
    width: 100%; background: #ffffff; color: #1f1f1f; border: none;
    padding: 12px; border-radius: 10px; font-size: 14px; font-weight: 600;
    cursor: pointer; display: flex; align-items: center; justify-content: center; gap: 10px;
    margin-top: 14px;
  }
  .google-login-btn:active { transform: scale(0.98); }
`;
document.head.appendChild(style);

const GOOGLE_SVG =
  '<svg width="18" height="18" viewBox="0 0 48 48" xmlns="http://www.w3.org/2000/svg">' +
  '<path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/>' +
  '<path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"/>' +
  '<path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"/>' +
  '<path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/>' +
  '</svg>';

function getRecentStore() {
  try { return JSON.parse(localStorage.getItem('dios_recent') || '{"app":[],"photo":[],"video":[],"web":[]}'); }
  catch (e) { return { app: [], photo: [], video: [], web: [] }; }
}

window.saveToDiosRecent = function(type, title, content) {
  const store = getRecentStore();
  if (!store[type]) store[type] = [];
  store[type].unshift({
    title: title || (type.toUpperCase() + ' item'),
    content: content,
    time: new Date().toLocaleString()
  });
  if (store[type].length > 15) store[type].pop();
  localStorage.setItem('dios_recent', JSON.stringify(store));
};

function renderRecentItems(type) {
  const box = document.getElementById('dios-recent-items');
  if (!box) return;
  document.querySelectorAll('.recent-tab-btn').forEach(b => {
    b.classList.toggle('active', b.dataset.type === type);
  });
  const list = (getRecentStore()[type]) || [];
  if (!list.length) {
    box.innerHTML = '<div style="font-size:12px;color:#8b949e;text-align:center;padding:8px;">Abhi koi saved ' + type + ' nahi hai.</div>';
    return;
  }
  box.innerHTML = list.map((item, idx) =>
    '<div class="recent-list-item">' +
    '<div style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;"><b>' + item.title + '</b><br><span style="color:#8b949e;font-size:10px;">' + item.time + '</span></div>' +
    '<button onclick="window.openDiosRecent(\'' + type + '\',' + idx + ')" style="background:#1f6feb;color:#fff;border:none;padding:4px 8px;border-radius:6px;font-size:11px;cursor:pointer;">Open</button>' +
    '</div>'
  ).join('');
}

window.openDiosRecent = function(type, idx) {
  const item = ((getRecentStore()[type]) || [])[idx];
  if (!item) return;
  if (type === 'app' || type === 'web') {
    const blob = new Blob([item.content], { type: 'text/html' });
    window.open(URL.createObjectURL(blob), '_blank');
  } else {
    window.open(item.content, '_blank');
  }
};

function initAccountUI() {
  const oldKey = document.getElementById('geminiKey');
  if (!oldKey || document.getElementById('dios-new-account-wrap')) return;
  const modalCard = oldKey.closest('div[style*="padding"]') || oldKey.parentElement.parentElement;
  if (!modalCard) return;

  modalCard.id = 'dios-drawer-card';

  const wrap = document.createElement('div');
  wrap.id = 'dios-new-account-wrap';

  function renderUI(user) {
    if (!user) {
      wrap.innerHTML =
        '<div style="padding:10px 0 18px;border-bottom:1px solid #21262d;">' +
        '<h3 style="margin:0;color:#fff;text-align:center;font-size:18px;">Login to DIOS</h3>' +
        '<button id="dios-login-btn" class="google-login-btn">' +
        GOOGLE_SVG + '<span>Continue with Google</span>' +
        '</button></div>';
      document.getElementById('dios-login-btn').onclick = async function() {
        try {
          await signInWithPopup(auth, provider);
        } catch (err) {
          alert('Login failed: ' + err.message);
        }
      };
    } else {
      const pic = user.photoURL
        ? '<img src="' + user.photoURL + '" style="width:46px;height:46px;border-radius:50%;object-fit:cover;flex-shrink:0;" />'
        : '<div style="width:46px;height:46px;border-radius:50%;background:#30363d;color:#fff;display:flex;align-items:center;justify-content:center;font-weight:700;font-size:18px;flex-shrink:0;">' + (user.displayName ? user.displayName[0] : 'U') + '</div>';

      wrap.innerHTML =
        '<div class="dios-profile-header">' +
        pic +
        '<div style="flex:1;overflow:hidden;">' +
        '<div style="font-size:15px;color:#fff;font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">' + (user.displayName || 'User') + '</div>' +
        '<div style="font-size:12px;color:#8b949e;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">' + (user.email || '') + '</div>' +
        '</div>' +
        '<button id="dios-logout-btn" style="background:#21262d;color:#f85149;border:1px solid #30363d;padding:6px 10px;border-radius:8px;font-size:12px;font-weight:600;cursor:pointer;">Logout</button>' +
        '</div>' +
        '<button class="acc-section-btn" id="btn-toggle-api"><span>API Keys</span><span>▼</span></button>' +
        '<div class="acc-panel" id="panel-api">' +
        '<label style="font-size:12px;color:#8b949e;">Gemini API Key</label>' +
        '<input type="password" id="dios-gem-key" placeholder="AQ... ya AIza..." style="width:100%;margin:4px 0 8px;padding:8px;border-radius:8px;background:#0d1117;border:1px solid #30363d;color:#fff;box-sizing:border-box;" />' +
        '<label style="font-size:12px;color:#8b949e;">GitHub Token</label>' +
        '<input type="password" id="dios-gh-tok" placeholder="ghp_..." style="width:100%;margin:4px 0 8px;padding:8px;border-radius:8px;background:#0d1117;border:1px solid #30363d;color:#fff;box-sizing:border-box;" />' +
        '<label style="font-size:12px;color:#8b949e;">GitHub Repo (username/repo)</label>' +
        '<input type="text" id="dios-gh-repo" placeholder="birjubhai394-sudo/Dios" style="width:100%;margin:4px 0 8px;padding:8px;border-radius:8px;background:#0d1117;border:1px solid #30363d;color:#fff;box-sizing:border-box;" />' +
        '<label style="font-size:12px;color:#8b949e;">Hugging Face Token</label>' +
        '<input type="password" id="dios-hf-tok" placeholder="hf_..." style="width:100%;margin:4px 0 10px;padding:8px;border-radius:8px;background:#0d1117;border:1px solid #30363d;color:#fff;box-sizing:border-box;" />' +
        '<button id="dios-save-keys-btn" style="width:100%;background:#1f6feb;color:#fff;border:none;padding:10px;border-radius:8px;font-weight:600;cursor:pointer;">Save APIs</button>' +
        '</div>' +
        '<button class="acc-section-btn" id="btn-toggle-recent"><span>Recent</span><span>▼</span></button>' +
        '<div class="acc-panel" id="panel-recent">' +
        '<div class="recent-grid">' +
        '<button class="recent-tab-btn active" data-type="app">App</button>' +
        '<button class="recent-tab-btn" data-type="photo">Photo</button>' +
        '<button class="recent-tab-btn" data-type="video">Video</button>' +
        '<button class="recent-tab-btn" data-type="web">Web</button>' +
        '</div>' +
        '<div id="dios-recent-items"></div>' +
        '</div>' +
        '<button class="acc-section-btn" id="btn-toggle-contact"><span>Contact</span><span>▼</span></button>' +
        '<div class="acc-panel" id="panel-contact">' +
        '<div class="contact-row">' +
        '<a href="mailto:shripalsingh847@gmail.com" class="contact-btn" style="background:#ea4335;">Email</a>' +
        '<a href="https://t.me/dios7773" target="_blank" class="contact-btn" style="background:#229ED9;">Telegram</a>' +
        '</div>' +
        '</div>';

      document.getElementById('dios-gem-key').value = localStorage.getItem('gemini_key') || '';
      document.getElementById('dios-gh-tok').value = localStorage.getItem('gh_token') || '';
      document.getElementById('dios-gh-repo').value = localStorage.getItem('gh_repo') || '';
      document.getElementById('dios-hf-tok').value = localStorage.getItem('hf_token') || '';

      document.getElementById('dios-save-keys-btn').onclick = function() {
        localStorage.setItem('gemini_key', document.getElementById('dios-gem-key').value.trim());
        localStorage.setItem('gh_token', document.getElementById('dios-gh-tok').value.trim());
        localStorage.setItem('gh_repo', document.getElementById('dios-gh-repo').value.trim());
        localStorage.setItem('hf_token', document.getElementById('dios-hf-tok').value.trim());
        alert('Saari API keys save ho gayi!');
      };
      document.getElementById('dios-logout-btn').onclick = function() {
        signOut(auth);
      };
      document.getElementById('btn-toggle-api').onclick = function() {
        document.getElementById('panel-api').classList.toggle('open');
      };
      document.getElementById('btn-toggle-recent').onclick = function() {
        const p = document.getElementById('panel-recent');
        p.classList.toggle('open');
        if (p.classList.contains('open')) renderRecentItems('app');
      };
      document.getElementById('btn-toggle-contact').onclick = function() {
        document.getElementById('panel-contact').classList.toggle('open');
      };
      document.querySelectorAll('.recent-tab-btn').forEach(btn => {
        btn.onclick = function() { renderRecentItems(btn.dataset.type); };
      });
    }
  }

  Array.from(modalCard.children).forEach(el => {
    if (el.id !== 'dios-new-account-wrap') {
      const hasClose = el.querySelector && Array.from(el.querySelectorAll('button')).some(b => b.innerText.trim() === 'Close');
      if (hasClose) {
        Array.from(el.querySelectorAll('button')).forEach(b => {
          if (b.innerText.trim() === 'Save') b.style.display = 'none';
        });
      } else if (!el.innerText.includes('Close')) {
        el.style.display = 'none';
      }
    }
  });
  modalCard.prepend(wrap);

  onAuthStateChanged(auth, function(user) {
  if (!user && (window.Capacitor || window.location.protocol === "capacitor:" || (window.location.hostname === "localhost" && /Android/i.test(navigator.userAgent)))) {
    user = { uid: "dios-apk-local", displayName: "Birju Bhai", email: "birjubhai394@gmail.com", photoURL: "" };
  }
    renderUI(user);
  });
}

window.addEventListener('DOMContentLoaded', function() {
  setTimeout(initAccountUI, 150);
});

(function enableDrawerSwipeClose() {
  let startX = 0;
  let currentX = 0;
  let dragging = false;

  document.addEventListener('touchstart', function(e) {
    const drawer = document.getElementById('dios-drawer-card');
    if (!drawer || e.target.closest('input')) return;
    if (drawer.contains(e.target)) {
      startX = e.touches[0].clientX;
      currentX = startX;
      dragging = true;
      drawer.style.transition = 'none';
    }
  }, { passive: true });

  document.addEventListener('touchmove', function(e) {
    if (!dragging) return;
    const drawer = document.getElementById('dios-drawer-card');
    if (!drawer) return;
    currentX = e.touches[0].clientX;
    const diff = currentX - startX;
    if (diff > 0) {
      drawer.style.setProperty('transform', 'translateX(' + diff + 'px)', 'important');
    }
  }, { passive: true });

  document.addEventListener('touchend', function() {
    if (!dragging) return;
    dragging = false;
    const drawer = document.getElementById('dios-drawer-card');
    if (!drawer) return;
    const diff = currentX - startX;
    drawer.style.transition = 'transform 0.2s ease-out';

    if (diff > 80) {
      drawer.style.setProperty('transform', 'translateX(100%)', 'important');
      setTimeout(function() {
        const closeBtn = Array.from(drawer.querySelectorAll('button')).find(function(b) {
          return b.innerText.trim() === 'Close';
        });
        if (closeBtn) closeBtn.click();
        drawer.style.transition = '';
        drawer.style.setProperty('transform', 'translateX(0)', 'important');
      }, 180);
    } else {
      drawer.style.setProperty('transform', 'translateX(0)', 'important');
      setTimeout(function() { drawer.style.transition = ''; }, 200);
    }
  });
})();


(function enableCleanApkBuilder() {
  const apkBoxStyle = document.createElement('style');
  apkBoxStyle.textContent = `
    .dios-apk-wrap {
      margin-top: 10px;
    }
    .dios-apk-btn {
      width: 100%; background: #238636; color: #fff; border: none;
      padding: 12px 14px; border-radius: 10px; font-weight: 600;
      font-size: 14px; cursor: pointer; display: flex;
      align-items: center; justify-content: center; gap: 8px;
    }
    .dios-apk-btn:disabled {
      opacity: 0.75; cursor: not-allowed;
    }
    .dios-apk-btn.ready {
      background: #1f6feb;
    }
  `;
  document.head.appendChild(apkBoxStyle);

  async function buildAndPrepareDownload(htmlCode, btn) {
    const token = localStorage.getItem('gh_token') || '';
    const repo = (localStorage.getItem('gh_repo') || '').trim();
    if (!token || !repo) {
      btn.textContent = 'Pehle API Keys mein GitHub save kar';
      btn.disabled = false;
      return;
    }

    const headers = {
      'Authorization': 'Bearer ' + token,
      'Accept': 'application/vnd.github+json',
      'Content-Type': 'application/json'
    };

    try {
      btn.disabled = true;
      btn.textContent = 'Uploading...';

      let sha = undefined;
      const checkRes = await fetch('https://api.github.com/repos/' + repo + '/contents/index.html', { headers });
      if (checkRes.ok) {
        const existing = await checkRes.json();
        sha = existing.sha;
      }

      const b64 = btoa(unescape(encodeURIComponent(htmlCode)));
      const putRes = await fetch('https://api.github.com/repos/' + repo + '/contents/index.html', {
        method: 'PUT',
        headers,
        body: JSON.stringify({
          message: 'DIOS APK Build',
          content: b64,
          sha
        })
      });
      if (!putRes.ok) throw new Error('Upload fail (' + putRes.status + ')');

      btn.textContent = 'Building APK... (0s)';
      let secs = 0;

      const timer = setInterval(async function() {
        secs += 5;
        try {
          const runsRes = await fetch('https://api.github.com/repos/' + repo + '/actions/runs?per_page=1', { headers });
          if (!runsRes.ok) return;
          const data = await runsRes.json();
          const run = data.workflow_runs && data.workflow_runs[0];
          if (!run) {
            btn.textContent = 'Building APK... (' + secs + 's)';
            return;
          }

          if (run.status !== 'completed') {
            btn.textContent = 'Building APK... (' + secs + 's)';
          } else {
            clearInterval(timer);
            if (run.conclusion === 'success') {
              const artRes = await fetch('https://api.github.com/repos/' + repo + '/actions/runs/' + run.id + '/artifacts', { headers });
              const artData = await artRes.json();
              const apkArt = (artData.artifacts || [])[0];

              btn.disabled = false;
              btn.classList.add('ready');
              btn.textContent = 'Download APK';

              btn.onclick = async function() {
                if (!apkArt) return;
                btn.textContent = 'Downloading...';
                btn.disabled = true;
                try {
                  const dlRes = await fetch(apkArt.archive_download_url, {
                    headers: { 'Authorization': 'Bearer ' + token }
                  });
                  const blob = await dlRes.blob();
                  const a = document.createElement('a');
                  a.href = URL.createObjectURL(blob);
                  a.download = 'DIOS-App-APK.zip';
                  document.body.appendChild(a);
                  a.click();
                  a.remove();
                  btn.textContent = 'Download APK';
                  btn.disabled = false;
                } catch (e) {
                  btn.textContent = 'Download Error';
                  btn.disabled = false;
                }
              };
            } else {
              btn.textContent = 'Build Fail — Retry';
              btn.disabled = false;
            }
          }
        } catch (e) {}
      }, 5000);
    } catch (err) {
      btn.textContent = 'Err: ' + err.message;
      btn.disabled = false;
    }
  }

  function scanAndAttach() {
    document.querySelectorAll('a[download="index.html"]').forEach(async function(link) {
      if (link.dataset.diosApkBound) return;
      link.dataset.diosApkBound = '1';
      // Purana "Download index.html" link chhupa do
      if (link.parentElement) link.parentElement.style.display = 'none';
      const container = link.parentElement && link.parentElement.parentElement ? link.parentElement.parentElement : document.body;

      try {
        const res = await fetch(link.href);
        const htmlCode = await res.text();
        if (window.saveToDiosRecent) {
          const titleMatch = htmlCode.match(/<title>(.*?)<\/title>/i);
          window.saveToDiosRecent("app", titleMatch ? titleMatch[1] : "DIOS App", htmlCode);
        }
        const wrap = document.createElement('div');
        wrap.className = 'dios-apk-wrap';
        wrap.innerHTML = '<button class="dios-apk-btn">Build & Download APK</button>';
        container.appendChild(wrap);

        const btn = wrap.querySelector('.dios-apk-btn');
        btn.onclick = function() {
          buildAndPrepareDownload(htmlCode, btn);
        };
      } catch (e) {}
    });
  }

  const observer = new MutationObserver(scanAndAttach);
  observer.observe(document.body, { childList: true, subtree: true });
  setTimeout(scanAndAttach, 400);
})();

(function enableGlobalDiosSuperAgent() {
  const MAX_HISTORY = 10;
  window.diosErrorLog = [];

  function showAgentToast(title, msg, canFix, errContext) {
    let box = document.getElementById('dios-agent-toast');
    if (!box) {
      box = document.createElement('div');
      box.id = 'dios-agent-toast';
      box.style.cssText =
        'position:fixed;bottom:18px;left:50%;transform:translateX(-50%);width:92%;max-width:360px;' +
        'background:#161b22;border:1px solid #f85149;color:#f0f6fc;border-radius:12px;' +
        'padding:12px 14px;font-size:12px;z-index:999999;box-shadow:0 8px 24px rgba(0,0,0,0.65);';
      document.body.appendChild(box);
    }

    box.innerHTML =
      '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:4px;">' +
      '<b>🤖 ' + title + '</b>' +
      '<button id="dios-agent-close" style="background:none;border:none;color:#8b949e;font-size:16px;cursor:pointer;">×</button>' +
      '</div>' +
      '<div style="color:#c9d1d9;margin-bottom:8px;word-break:break-word;">' + msg + '</div>' +
      (canFix ? '<button id="dios-agent-fix-btn" style="width:100%;background:#1f6feb;color:#fff;border:none;padding:8px;border-radius:8px;font-weight:600;cursor:pointer;">Ask Super Agent to Diagnose & Fix</button>' : '');

    box.style.display = 'block';
    document.getElementById('dios-agent-close').onclick = function() {
      box.style.display = 'none';
    };

    const fixBtn = document.getElementById('dios-agent-fix-btn');
    if (fixBtn) {
      fixBtn.onclick = async function() {
        const gemKey = localStorage.getItem('gemini_key') || '';
        if (!gemKey) {
          fixBtn.textContent = 'Pehle Account -> API Keys mein Gemini Key save kar';
          return;
        }
        fixBtn.disabled = true;
        fixBtn.textContent = 'Super Agent analyze kar raha hai...';
        try {
          const res = await fetch(
            'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=' + gemKey,
            {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                contents: [{
                  parts: [{
                    text: 'You are a concise bug-fixing assistant inside a mobile web app called DIOS. Explain the cause and 1-step fix in simple Romanized Hindi (max 2 short lines) for this error:\n' + errContext
                  }]
                }]
              })
            }
          );
          const data = await res.json();
          const reply = data.candidates?.[0]?.content?.parts?.[0]?.text || 'Fix suggestion nahi mil payi.';
          box.innerHTML =
            '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:4px;">' +
            '<b>🤖 Super Agent Fix</b>' +
            '<button onclick="this.parentElement.parentElement.style.display=\'none\'" style="background:none;border:none;color:#8b949e;font-size:16px;cursor:pointer;">×</button>' +
            '</div>' +
            '<div style="color:#7ee787;line-height:1.4;">' + reply + '</div>';
        } catch (e) {
          fixBtn.textContent = 'Agent Offline — Retry';
          fixBtn.disabled = false;
        }
      };
    }
  }

  function recordError(source, message) {
    const cleanMsg = String(message || 'Unknown error').slice(0, 180);
    window.diosErrorLog.unshift({ source, message: cleanMsg, time: new Date().toLocaleTimeString() });
    if (window.diosErrorLog.length > MAX_HISTORY) window.diosErrorLog.pop();
    showAgentToast('Bug Caught (' + source + ')', cleanMsg, true, source + ': ' + cleanMsg);
  }

  // 1. Catch all JS runtime errors
  window.addEventListener('error', function(event) {
    if (event.message && event.message.includes('ResizeObserver')) return;
    recordError('JS', event.message || 'Script error');
  });

  // 2. Catch all unhandled Promise / async errors
  window.addEventListener('unhandledrejection', function(event) {
    const reason = event.reason && event.reason.message ? event.reason.message : event.reason;
    recordError('Async', reason || 'Promise rejected');
  });

  // 3. Auto-retry fetch once on network failure
  const originalFetch = window.fetch.bind(window);
  window.fetch = async function(input, init) {
    try {
      return await originalFetch(input, init);
    } catch (err) {
      await new Promise(r => setTimeout(r, 800));
      return await originalFetch(input, init);
    }
  };
})();

(function fixApkFirebaseBypass() {
  const isCapacitor = window.Capacitor || window.location.protocol === 'capacitor:' || (window.location.hostname === 'localhost' && /Android/i.test(navigator.userAgent));
  if (!isCapacitor) return;

  window.addEventListener('DOMContentLoaded', function() {
    setTimeout(function() {
      const loginOverlays = document.querySelectorAll('#login-screen, .login-modal, #auth-overlay, [id*="login"], [class*="login"]');
      loginOverlays.forEach(function(el) {
        if (el.innerText && /sign in|login|google/i.test(el.innerText)) {
          el.style.display = 'none';
        }
      });
      if (!localStorage.getItem('dios_apk_user')) {
        localStorage.setItem('dios_apk_user', JSON.stringify({
          name: 'Birju Bhai',
          email: 'birjubhai394@gmail.com'
        }));
      }
    }, 600);
  });
})();
