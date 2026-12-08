// Servidor local de desenvolvimento: serve a pasta do projeto e aceita PUT
// apenas para salvar .wav processados em com.kevinraian.babydeck.ulanziPlugin/sounds/
const http = require('http');
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const SOUNDS = path.join(ROOT, 'com.kevinraian.babydeck.ulanziPlugin', 'sounds');
const RAW = path.join(ROOT, 'downloads', 'raw');
const PORT =+process.argv[2] || 8766;
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.json': 'application/json',
    '.wav': 'audio/wav', '.ogg': 'audio/ogg', '.oga': 'audio/ogg', '.opus': 'audio/ogg', '.flac': 'audio/flac',
    '.mp3': 'audio/mpeg', '.webm': 'audio/webm', '.png': 'image/png' };

http.createServer((req, res) => {
    const url = new URL(req.url, 'http://localhost');
    // /save    -> sons processados (sounds/*.wav do plugin)
    // /saveraw -> gravações originais baixadas (downloads/raw/)
    const targets = { '/save': [SOUNDS, /^[a-z]+\.wav$/], '/saveraw': [RAW, /^[a-z0-9]+\.(ogg|oga|wav)$/] };
    if (req.method === 'PUT' && targets[url.pathname]) {
        const [dir, re] = targets[url.pathname];
        const name = url.searchParams.get('name') || '';
        if (!re.test(name)) { res.writeHead(400); return res.end('nome invalido'); }
        fs.mkdirSync(dir, { recursive: true });
        const chunks = [];
        req.on('data', c => chunks.push(c));
        req.on('end', () => {
            fs.writeFileSync(path.join(dir, name), Buffer.concat(chunks));
            res.end('ok');
        });
        return;
    }
    const file = path.normalize(path.join(ROOT, decodeURIComponent(url.pathname)));
    if (!file.startsWith(ROOT) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) {
        res.writeHead(404); return res.end('404');
    }
    res.writeHead(200, { 'Content-Type': TYPES[path.extname(file).toLowerCase()] || 'application/octet-stream' });
    fs.createReadStream(file).pipe(res);
}).listen(PORT, () => console.log('pronto em http://localhost:' + PORT));
