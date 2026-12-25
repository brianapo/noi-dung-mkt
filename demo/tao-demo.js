// Dựng lại demo/index.html từ web/index.html + dữ liệu giả. Chạy: node demo/tao-demo.js
const fs = require('fs'), p = require('path'), doc = (...x) => fs.readFileSync(p.join(__dirname, ...x), 'utf8');
let t = doc('..', 'web', 'index.html');
const thay = (a, b) => { const n = t.split(a).length - 1; if (n !== 1) throw new Error(n + ' lần: ' + a); t = t.replace(a, () => b); };
const logo = 'data:image/png;base64,' + fs.readFileSync(p.join(__dirname, '..', 'web', 'icon-192.png')).toString('base64');
const cdn = t.match(/<script src="https:\/\/cdn[^>]*supabase[^>]*><\/script>/);
if (!cdn) throw new Error('không thấy thư viện Supabase');
thay(cdn[0], doc('du-lieu-gia.html').trim() + '\n' + doc('du-lieu-ai.html').trim().replace('/*DOI_THU*/[]', () => JSON.stringify(JSON.parse(doc('doi-thu.json')))));
t = t.replace(/const SUPA_URL = '[^']*'/, "const SUPA_URL = ''").replace(/const SUPA_KEY = '[^']*'/, "const SUPA_KEY = ''").replaceAll('icon-192.png', logo);
thay('<body>', '<body>\n' + doc('thanh-chon-vai.html').trim());
thay('<meta charset="utf-8">', '<meta charset="utf-8">\n<meta http-equiv="Content-Security-Policy" content="connect-src \'none\'">');
thay('<title>', '<title>DEMO ');
thay('content="Nội dung MKT"', 'content="Demo nội dung"');
t = t.replace(/const DUYET_MEDIA = (true|false);/, 'const DUYET_MEDIA = true;');
t = t.replace(/const VAPID_CONG_KHAI = '[^']*'/, "const VAPID_CONG_KHAI = ''");
t = t.replace(/const NHAN_SU = (true|false);/, 'const NHAN_SU = true;');
t = t.replace(/const GHEP = (true|false);/, 'const GHEP = true;');
t = t.replace(/const THEO_BRAND = (true|false);/, 'const THEO_BRAND = true;');
t = t.replace(/const CO_AI = (true|false);/, 'const CO_AI = true;');
for (const k of ['GON', 'CONTENT_TAO', 'TU_DUYET']) t = t.replace(new RegExp('const ' + k + ' = (true|false);'), 'const ' + k + ' = true;');
thay('id="nutThoat"', 'id="nutThoat" hidden');
if (/supabase\.co/.test(t)) throw new Error('demo còn địa chỉ Supabase thật');
for (const m of t.matchAll(/<script>([\s\S]*?)<\/script>/g)) new Function(m[1]);
fs.writeFileSync(p.join(__dirname, 'index.html'), t);
// demo cũng là web app cài được, tên khác để không lẫn với trang thật
for (const f of ['sw.js', 'icon-192.png', 'icon-512.png']) fs.copyFileSync(p.join(__dirname, '..', 'web', f), p.join(__dirname, f));
fs.writeFileSync(p.join(__dirname, 'manifest.webmanifest'), JSON.stringify({...JSON.parse(doc('..', 'web', 'manifest.webmanifest')), name: 'Giao việc nội dung (demo)', short_name: 'Demo nội dung'}, null, 2));
console.log('Đã dựng demo/index.html');
