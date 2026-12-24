<?php
// Contact form endpoint on OVH web hosting: goes to www/api/contact.php on 113xa.net.
// Takes POST JSON {name, email, message, website} and sends it by email. No copy of a message is kept,
// except when mail() fails: then it goes to a private log, outside the public folder.

header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');
header_remove('X-Powered-By');

const TO = 'alex.113xA@gmail.com';
const FROM = 'no-reply@113xa.net';
const MAX_PER_HOUR = 5;
const MAX_ALL_PER_HOUR = 60;      // all visitors together, against a flood from many addresses
const KEEP_DAYS = 30;             // how long a message that could not be sent waits in the private log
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

$log = $private . '/messages.log';
if (is_file($log)) {
    $lines = @file($log, FILE_IGNORE_NEW_LINES | FILE_SKIP_EMPTY_LINES) ?: [];
    $kept = array_filter($lines, fn($l) => strtotime((string)(json_decode($l, true)['at'] ?? '')) > $now - KEEP_DAYS * 86400);
    if (!$kept) @unlink($log);
    elseif (count($kept) < count($lines)) @file_put_contents($log, implode("\n", $kept) . "\n", LOCK_EX);
}

// Rate limit: 5 messages per visitor per hour. The address is only kept as a salted hash; it is ignored after an hour and deleted with the next message.
foreach (glob($private . '/limit-*.json') ?: [] as $old) {
    if (@filemtime($old) < $now - 3600) @unlink($old);
}
$saltFile = $private . '/salt';
if (!is_file($saltFile)) @file_put_contents($saltFile, bin2hex(random_bytes(16)), LOCK_EX);
$salt = (string)@file_get_contents($saltFile);
// REMOTE_ADDR only: X-Forwarded-For is written by whoever sends the request.
// One IPv6 visitor owns a whole /64 network, so only that half of the address counts.
$ip = $_SERVER['REMOTE_ADDR'] ?? 'unknown';
$bin = @inet_pton($ip);
if ($bin !== false && strlen($bin) === 16 && substr($bin, 0, 12) !== "\0\0\0\0\0\0\0\0\0\0\xff\xff") $ip = bin2hex(substr($bin, 0, 8));

/** Counts one message in this file; false when its hour is already full. */
function allowed(string $file, int $max, int $now): bool {
    $handle = @fopen($file, 'c+');
    if (!$handle) return true;      // no private folder: better a message too many than a lost one
    flock($handle, LOCK_EX);
    $hits = json_decode((string)stream_get_contents($handle), true) ?: [];
    $hits = array_values(array_filter($hits, fn($t) => is_int($t) && $t > $now - 3600));
    $ok = count($hits) < $max;
    if ($ok) {
        $hits[] = $now;
        ftruncate($handle, 0);
        rewind($handle);
        fwrite($handle, json_encode($hits));
    }
    fclose($handle);
    return $ok;
}
if (!allowed($private . '/limit-' . hash('sha256', $salt . $ip) . '.json', MAX_PER_HOUR, $now)) reply(429, ['error' => 'limited']);
if (!allowed($private . '/limit-all.json', MAX_ALL_PER_HOUR, $now)) reply(429, ['error' => 'limited']);

// A header word holds 75 characters at most, so a long name is cut into several.
// Plain English letters stay as they are: spam filters distrust text that is encoded without need.
$encode = fn(string $s) => preg_match('/^[A-Za-z0-9 .:\'-]{1,60}$/', $s) ? $s : implode("\r\n ", array_map(fn($p) => '=?UTF-8?B?' . base64_encode(implode('', $p)) . '?=', array_chunk(mb_str_split($s, 1, 'UTF-8'), 10)));
$subject = $encode('113xA.net: message from ' . $name);
$headers = implode("\r\n", [
    'From: 113xA.net <' . FROM . '>',
    'Reply-To: ' . $encode($name) . ' <' . $email . '>',
    'Date: ' . date('r', $now),
    'Message-ID: <' . bin2hex(random_bytes(12)) . '@113xa.net>',
    'MIME-Version: 1.0',
    'Content-Type: text/plain; charset=UTF-8',
    'Content-Transfer-Encoding: quoted-printable',
]);
$body = quoted_printable_encode(preg_replace('/\r\n|\r|\n/', "\r\n", "Name: $name\nEmail: $email\n\n$message\n"));

if (!@mail(TO, $subject, $body, $headers, '-f' . FROM)) {
    $line = json_encode(['at' => date('c', $now), 'name' => $name, 'email' => $email, 'message' => $message], JSON_UNESCAPED_UNICODE) . "\n";
    if (@file_put_contents($log, $line, FILE_APPEND | LOCK_EX) === false) reply(500, ['error' => 'send']);
}
reply(200, ['ok' => true]);
