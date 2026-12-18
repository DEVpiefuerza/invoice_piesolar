<?php
/*
 * Pie Solar invoice builder: keeps the price list and presets in sync between devices.
 *
 * GET  api.php            -> { rev, updatedAt, data }   (data is null until the first save)
 * POST api.php            <- { baseRev, data }           -> { rev, updatedAt }
 *                            409 with the current copy if another device saved first.
 *
 * Every request needs the header X-Sync-Key: the passphrase saved as the INVOICE_SYNC_KEY
 * GitHub secret. Only its SHA-256 hash reaches the server, in sync-config.php, which the
 * deploy workflow writes. The list is stored outside public_html when the host allows it,
 * with the last 30 versions kept in history/.
 */
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');
header('X-Content-Type-Options: nosniff');

function out($code, $body) { http_response_code($code); echo json_encode($body, JSON_UNESCAPED_SLASHES); exit; }

$cfg  = @include __DIR__ . '/sync-config.php';
$hash = is_array($cfg) ? strtolower((string)($cfg['key_hash'] ?? '')) : '';
if (!preg_match('/^[0-9a-f]{64}$/', $hash)) out(503, ['error' => 'not_configured']);

$key = (string)($_SERVER['HTTP_X_SYNC_KEY'] ?? '');
if ($key === '' || !hash_equals($hash, hash('sha256', $key))) { usleep(500000); out(401, ['error' => 'bad_key']); }

/* storage folder: ~/pie-invoice-data (outside the website), else a locked folder here */
$dir = dirname(__DIR__, 3) . '/pie-invoice-data';
if (!(is_dir($dir) || @mkdir($dir, 0700, true)) || !is_writable($dir)) {
    $dir = __DIR__ . '/data';
    if (!is_dir($dir)) @mkdir($dir, 0700, true);
    if (!file_exists("$dir/.htaccess")) {
        @file_put_contents("$dir/.htaccess", "<IfModule mod_authz_core.c>\nRequire all denied\n</IfModule>\n<IfModule !mod_authz_core.c>\nDeny from all\n</IfModule>\n");
    }
}
if (!is_dir($dir) || !is_writable($dir)) out(500, ['error' => 'storage_unwritable']);
$file = "$dir/pricebook.json";

function current_copy($file) {
    if (!is_file($file)) return ['rev' => 0, 'updatedAt' => null, 'data' => null];
    $j = json_decode((string)file_get_contents($file), true);
    return is_array($j) ? $j : ['rev' => 0, 'updatedAt' => null, 'data' => null];
}

$method = $_SERVER['REQUEST_METHOD'] ?? 'GET';
if ($method === 'GET') out(200, current_copy($file));
if ($method !== 'POST') out(405, ['error' => 'method']);

$raw = file_get_contents('php://input', false, null, 0, 2000001);
if ($raw === false || strlen($raw) > 2000000) out(413, ['error' => 'too_large']);
$in = json_decode($raw, true);
$data = $in['data'] ?? null;
if (!is_array($data) || !isset($data['over'], $data['added'], $data['kits'])
    || !is_array($data['added']) || !is_array($data['kits'])) out(400, ['error' => 'bad_data']);

$lock = fopen("$dir/pricebook.lock", 'c');
if (!$lock || !flock($lock, LOCK_EX)) out(500, ['error' => 'lock']);
$cur = current_copy($file);
if ((int)($in['baseRev'] ?? -1) !== (int)$cur['rev']) { flock($lock, LOCK_UN); out(409, $cur); }

if (is_file($file)) {
    $hist = "$dir/history";
    if (!is_dir($hist)) @mkdir($hist, 0700, true);
    @copy($file, sprintf('%s/pricebook-%s-rev%d.json', $hist, gmdate('Ymd-His'), (int)$cur['rev']));
    $old = glob("$hist/pricebook-*.json") ?: [];
    sort($old);
    foreach (array_slice($old, 0, max(0, count($old) - 30)) as $f) @unlink($f);
}
$next = ['rev' => (int)$cur['rev'] + 1, 'updatedAt' => gmdate('c'), 'data' => $data];
$tmp = "$file.tmp";
if (file_put_contents($tmp, json_encode($next, JSON_UNESCAPED_SLASHES | JSON_PRETTY_PRINT)) === false || !rename($tmp, $file)) {
    flock($lock, LOCK_UN); out(500, ['error' => 'write_failed']);
}
flock($lock, LOCK_UN);
out(200, ['rev' => $next['rev'], 'updatedAt' => $next['updatedAt']]);
