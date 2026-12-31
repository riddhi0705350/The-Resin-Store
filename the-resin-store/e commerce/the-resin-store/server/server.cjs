const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = 8000;
const HOST = '0.0.0.0';
const DATA_DIR = path.join(__dirname, 'data');
const DATA_FILE = path.join(DATA_DIR, 'data.json');
const KEYS = [
    'resin-products',
    'resin-users',
    'resin-orders',
    'resin-custom-orders',
    'resin-notifications',
];

const emptyData = Object.fromEntries(KEYS.map((key) => [key, []]));

function ensureDataFile() {
    fs.mkdirSync(DATA_DIR, { recursive: true });
    if (!fs.existsSync(DATA_FILE)) {
        fs.writeFileSync(DATA_FILE, JSON.stringify(emptyData, null, 2));
    }
}

function readData() {
    ensureDataFile();
    try {
        const parsed = JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'));
        return {...emptyData, ...parsed };
    } catch {
        return {...emptyData };
    }
}

function writeData(data) {
    ensureDataFile();
    fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2));
}

function send(res, status, payload) {
    res.writeHead(status, {
        'Content-Type': 'application/json; charset=utf-8',
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
        'Access-Control-Allow-Headers': 'Content-Type',
    });
    res.end(JSON.stringify(payload));
}

const server = http.createServer((req, res) => {
    if (req.method === 'OPTIONS') {
        res.writeHead(204, {
            'Access-Control-Allow-Origin': '*',
            'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
            'Access-Control-Allow-Headers': 'Content-Type',
        });
        return res.end();
    }

    if (req.url === '/api/health' && req.method === 'GET') {
        return send(res, 200, { ok: true });
    }

    if (req.url === '/api/state' && req.method === 'GET') {
        return send(res, 200, readData());
    }

    if (req.url === '/api/state' && req.method === 'POST') {
        let body = '';

        req.on('data', (chunk) => {
            body += chunk;
            if (body.length > 15 * 1024 * 1024) req.destroy();
        });

        req.on('end', () => {
            try {
                const incoming = JSON.parse(body || '{}');
                const current = readData();

                for (const key of KEYS) {
                    if (Object.prototype.hasOwnProperty.call(incoming, key)) {
                        current[key] = Array.isArray(incoming[key]) ? incoming[key] : [];
                    }
                }

                writeData(current);
                return send(res, 200, current);
            } catch (error) {
                return send(res, 400, { error: 'Invalid JSON data.' });
            }
        });

        return;
    }

    return send(res, 404, { error: 'Not found' });
});

server.listen(PORT, HOST, () => {
    const DATA_DIR = path.join(__dirname, '..', 'database');
    const DATA_FILE = path.join(DATA_DIR, 'data.json');
});