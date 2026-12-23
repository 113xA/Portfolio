<?php
// Contact form endpoint on OVH web hosting: goes to www/api/contact.php on 113xa.net.
// Takes POST JSON {name, email, message, website} and sends it by email. No copy of a message is kept,
// except when mail() fails: then it goes to a private log, outside the public folder.

header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');

const TO = 'alex.113xA@gmail.com';
const FROM = 'no-reply@113xa.net';
const MAX_PER_HOUR = 5;
const MAX_BODY = 65536;
const ORIGINS = ['https://verral.vercel.app', 'https://113xa.net', 'https://www.113xa.net'];

function reply(int $code, array $body): void {
    http_response_code($code);
    echo json_encode($body);
    exit;
}

$origin = $_SERVER['HTTP_ORIGIN'] ?? '';
header('Vary: Origin');
if (in_array($origin, ORIGINS, true)) header('Access-Control-Allow-Origin: ' . $origin);
elseif ($origin !== '') reply(403, ['error' => 'origin']);

$method = $_SERVER['REQUEST_METHOD'] ?? '';
if ($method === 'OPTIONS') {
    header('Access-Control-Allow-Methods: POST, OPTIONS');
    header('Access-Control-Allow-Headers: Content-Type');
    header('Access-Control-Max-Age: 86400');
    http_response_code(204);
    exit;
}
if ($method !== 'POST') reply(405, ['error' => 'method']);
// JSON only: another site cannot send it without asking first (preflight).
if (stripos($_SERVER['CONTENT_TYPE'] ?? '', 'application/json') !== 0) reply(415, ['error' => 'type']);

if ((int)($_SERVER['CONTENT_LENGTH'] ?? 0) > MAX_BODY) reply(413, ['error' => 'large']);
$raw = (string)file_get_contents('php://input', false, null, 0, MAX_BODY + 1);
if (strlen($raw) > MAX_BODY) reply(413, ['error' => 'large']);
$data = json_decode($raw, true);
if (!is_array($data)) reply(400, ['error' => 'invalid']);

$field = fn(string $k) => is_string($data[$k] ?? null) ? trim($data[$k]) : '';
$name = $field('name');
$email = $field('email');
$message = $field('message');

// Hidden field only bots fill in: report success, store nothing.
if ($field('website') !== '') reply(200, ['ok' => true]);

// No control characters in anything that reaches a header.
$clean = fn(string $s) => trim(preg_replace('/[\x00-\x1F\x7F]+/', ' ', $s));
$name = $clean($name);

if ($name === '' || mb_strlen($name) > 200) reply(400, ['error' => 'invalid']);
if (!filter_var($email, FILTER_VALIDATE_EMAIL) || mb_strlen($email) > 320) reply(400, ['error' => 'invalid']);
if ($message === '' || mb_strlen($message) > 20000) reply(400, ['error' => 'invalid']);
$email = $clean($email);

// Private folder next to www/ (not reachable from the web).
$private = dirname(__DIR__, 2) . '/private-contact';
if (!is_dir($private)) @mkdir($private, 0700, true);
$now = time();

// Rate limit: 5 messages per visitor per hour. The address is only kept as a salted hash, in a file deleted after an hour.
foreach (glob($private . '/limit-*.json') ?: [] as $old) {
    if (@filemtime($old) < $now - 3600) @unlink($old);
}
$saltFile = $private . '/salt';
if (!is_file($saltFile)) @file_put_contents($saltFile, bin2hex(random_bytes(16)), LOCK_EX);
$salt = (string)@file_get_contents($saltFile);
// REMOTE_ADDR only: X-Forwarded-For is written by whoever sends the request.
$limitFile = $private . '/limit-' . hash('sha256', $salt . ($_SERVER['REMOTE_ADDR'] ?? 'unknown')) . '.json';
if ($handle = @fopen($limitFile, 'c+')) {
    flock($handle, LOCK_EX);
    $hits = json_decode((string)stream_get_contents($handle), true) ?: [];
    $hits = array_values(array_filter($hits, fn($t) => is_int($t) && $t > $now - 3600));
    $limited = count($hits) >= MAX_PER_HOUR;
    if (!$limited) {
        $hits[] = $now;
        ftruncate($handle, 0);
        rewind($handle);
        fwrite($handle, json_encode($hits));
    }
    fclose($handle);
    if ($limited) reply(429, ['error' => 'limited']);
}

// A header word holds 75 characters at most, so a long name is cut into several.
$encode = fn(string $s) => implode("\r\n ", array_map(fn($p) => '=?UTF-8?B?' . base64_encode(implode('', $p)) . '?=', array_chunk(mb_str_split($s, 1, 'UTF-8'), 10)));
$subject = $encode('113xA.net: message from ' . $name);
$headers = implode("\r\n", [
    'From: 113xA.net <' . FROM . '>',
    'Reply-To: ' . $encode($name) . ' <' . $email . '>',
    'MIME-Version: 1.0',
    'Content-Type: text/plain; charset=UTF-8',
    'Content-Transfer-Encoding: base64',
]);
$body = chunk_split(base64_encode("Name: $name\nEmail: $email\n\n$message\n"));

if (!@mail(TO, $subject, $body, $headers, '-f' . FROM)) {
    $line = json_encode(['at' => date('c', $now), 'name' => $name, 'email' => $email, 'message' => $message], JSON_UNESCAPED_UNICODE) . "\n";
    if (@file_put_contents($private . '/messages.log', $line, FILE_APPEND | LOCK_EX) === false) reply(500, ['error' => 'send']);
}
reply(200, ['ok' => true]);
