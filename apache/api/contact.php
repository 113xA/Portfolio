<?php
// Contact form endpoint on OVH web hosting: goes to www/api/contact.php on 113xa.net.
// Takes POST JSON {name, email, message, website, subject, took, and the questions of that subject} and sends it by email. No copy of a message is kept,
// except when mail() fails: then it goes to a private log, outside the public folder.
// Every message gets points for signs of advertising: from DOUBT on it is sent with [Spam?] in front of its title, from SPAM on with [Spam]. None is dropped,
// except when the hidden field is filled in (only programs do that) or when the same person sends the same text twice within a day.

header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');
header_remove('X-Powered-By');

const TO = 'alex.113xA@gmail.com';
const FROM = 'no-reply@113xa.net';
const MAX_PER_HOUR = 5;
const MAX_ALL_PER_HOUR = 60;      // all visitors together, against a flood from many addresses
const KEEP_DAYS = 30;             // how long a message that could not be sent waits in the private log
const MAX_BODY = 65536;
const DOUBT = 3;
const SPAM = 8;
const SUBJECTS = [                // what it is about, and the questions that go with it
    'internship' => ['company' => 'Company', 'dates' => 'Dates'],
    'booking' => ['date' => 'Date', 'place' => 'Place', 'budget' => 'Budget'],
    'festival' => [],
    'other' => [],
];
// words of the advertising that contact forms receive, in English and French
const ADVERTS = '/\b(?:seo|back-?links?|guest posts?|link building|domain authority|(?:first|top) (?:page|rank\w*) (?:of|on|in) google|rank(?:ing)? (?:your|higher)|google ranking|(?:website|web) traffic|more traffic|increase (?:your )?(?:traffic|sales)|web ?design services?|(?:re)?design your (?:web ?)?site|explainer videos?|lead generation|qualified leads|bulk emails?|email lists?|casinos?|betting|slots online|viagra|cialis|crypto(?:currency)? invest\w*|bitcoin invest\w*|forex|trading bot|passive income|business loans?|loan offer|make money online|work from home|unsubscribe|opt[- ]out|special offer|limited time offer|onlyfans|escorts?|r\x{00e9}f\x{00e9}rencement|premi\x{00e8}re page de google|visibilit\x{00e9} (?:en ligne|sur google)|liens? entrants?|cr\x{00e9}ation de sites?|refonte de (?:votre )?site|pr\x{00ea}t (?:rapide|personnel|entre particuliers)|offre de pr\x{00ea}t|gagner de l.argent|investissement garanti|se d\x{00e9}sabonner)\b/iu';
// addresses that exist for a few minutes only
const THROWAWAY = ['10minutemail.com', '20minutemail.com', '33mail.com', 'burnermail.io', 'byom.de', 'discard.email', 'discardmail.com', 'dispostable.com', 'dropmail.me', 'emailondeck.com', 'emailfake.com', 'fakeinbox.com', 'fakemail.net', 'getairmail.com', 'getnada.com', 'grr.la', 'guerrillamail.com', 'guerrillamail.info', 'guerrillamail.net', 'guerrillamail.org', 'guerrillamailblock.com', 'inboxkitten.com', 'jetable.org', 'mail-temp.com', 'mail.tm', 'mailcatch.com', 'maildrop.cc', 'mailinator.com', 'mailnesia.com', 'mailnull.com', 'mailsac.com', 'mintemail.com', 'moakt.com', 'mohmal.com', 'mytemp.email', 'nada.email', 'sharklasers.com', 'spam4.me', 'spambox.us', 'spamgourmet.com', 'temp-mail.io', 'temp-mail.org', 'tempail.com', 'tempmail.com', 'tempmail.net', 'tempmailo.com', 'tempr.email', 'throwawaymail.com', 'tmail.ws', 'tmpmail.net', 'tmpmail.org', 'trashmail.com', 'trashmail.de', 'yopmail.com', 'yopmail.fr', 'yopmail.net'];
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

// The subject and its questions. The form asked nothing of this before December 2026, so all of it may be missing.
$about = array_key_exists($field('subject'), SUBJECTS) ? $field('subject') : '';
$details = [];
foreach (SUBJECTS[$about] ?? [] as $key => $label) {
    $value = mb_substr($clean($field($key)), 0, 200);
    if ($value !== '') $details[$label] = $value;
}

/** Does this domain take mail? True when the server cannot tell. */
function domain_exists(string $domain): bool {
    if (!function_exists('checkdnsrr')) return true;
    if (function_exists('idn_to_ascii')) $domain = idn_to_ascii($domain) ?: $domain;
    foreach (['MX', 'A', 'AAAA'] as $type) if (@checkdnsrr($domain . '.', $type)) return true;
    return !@checkdnsrr('gmail.com.', 'MX');      // not even this one: the name server is silent, not the domain wrong
}

/** Signs of advertising: how much each one weighs, by its name. */
function signs(string $name, string $domain, string $message, string $all, $took): array {
    $found = [];
    if (!is_int($took) && !is_float($took)) $found['not sent with the form'] = 2;
    elseif ($took < 3) $found['filled in within 3 seconds'] = 3;
    $links = preg_match_all('~https?://|\bwww\.~iu', $all);
    if ($links > 2) $found["$links links"] = $links > 5 ? 5 : 3;
    if (preg_match('~\[(?:url|link)[=\]]|<a\s[^>]*href~iu', $all)) $found['link written as code'] = 6;
    if (preg_match('~https?://|\bwww\.|\.(?:com|net|ru|info|top|xyz|shop)\b~iu', $name)) $found['link in the name'] = 5;
    preg_match_all(ADVERTS, $all, $m);
    $words = array_unique(array_map(fn($w) => mb_strtolower($w), $m[0] ?? []));
    if ($words) $found['words: ' . implode(', ', array_slice($words, 0, 5))] = min(6, 2 * count($words));
    foreach (THROWAWAY as $t) if ($domain === $t || substr($domain, -strlen($t) - 1) === '.' . $t) $found['throwaway address'] = 4;
    $letters = preg_match_all('/\p{L}/u', $message);
    if ($letters > 20 && preg_match_all('/[\p{Cyrillic}\p{Han}\p{Hangul}\p{Thai}\p{Arabic}]/u', $message) > $letters / 2) $found['other alphabet'] = 3;
    if (($_SERVER['HTTP_USER_AGENT'] ?? '') === '') $found['no browser'] = 2;
    return $found;
}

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
    if (!$handle) { error_log('contact form: the private folder cannot be written'); return true; }      // better a message too many than a lost one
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

$domain = mb_strtolower(substr(strrchr($email, '@'), 1));
if (!domain_exists($domain)) reply(400, ['error' => 'domain']);      // the form says so, and the visitor can correct it

$signs = signs($name, $domain, $message, implode("\n", [$message, ...array_values($details)]), $data['took'] ?? null);

// The same text again within a day: from the same address it has already been sent, from another one it is advertising. Only salted hashes are kept.
$seenFile = $private . '/seen.json';
$handle = @fopen($seenFile, 'c+');
$text = hash('sha256', $salt . preg_replace('/\s+/u', ' ', mb_strtolower($message)));
$sender = hash('sha256', $salt . mb_strtolower($email));
$seen = [];
if ($handle) {
    flock($handle, LOCK_EX);
    $seen = array_filter(json_decode((string)stream_get_contents($handle), true) ?: [], fn($s) => is_array($s) && ($s[1] ?? 0) > $now - 86400);
}
$twice = isset($seen[$text]) && $seen[$text][0] === $sender;
if (isset($seen[$text]) && !$twice && mb_strlen($message) > 30) $signs['same text from another address'] = 5;

$weight = array_sum($signs);
if ($twice) reply(200, ['ok' => true]);
$doubt = $weight >= DOUBT;
$mark = $weight >= SPAM ? '[Spam] ' : ($doubt ? '[Spam?] ' : '');

// A header word holds 75 characters at most, so a long name is cut into several.
// Plain English letters stay as they are: spam filters distrust text that is encoded without need.
$encode = fn(string $s) => preg_match('/^[A-Za-z0-9 .:\'-]{1,60}$/', $s) ? $s : implode("\r\n ", array_map(fn($p) => '=?UTF-8?B?' . base64_encode(implode('', $p)) . '?=', array_chunk(mb_str_split($s, 1, 'UTF-8'), 10)));
$subject = $mark . $encode('113xA.net: ' . ($about === '' || $about === 'other' ? '' : $about . ' ') . 'message from ' . $name);
$headers = implode("\r\n", [
    'From: 113xA.net <' . FROM . '>',
    'Reply-To: ' . (preg_match('/^[A-Za-z0-9 .:\'-]{1,60}$/', $name) ? '"' . $name . '"' : $encode($name)) . ' <' . $email . '>',      // a dot or a colon in a name needs the quotes
    'Date: ' . date('r', $now),
    'Message-ID: <' . bin2hex(random_bytes(12)) . '@113xa.net>',
    'MIME-Version: 1.0',
    'Content-Type: text/plain; charset=UTF-8',
    'Content-Transfer-Encoding: quoted-printable',
]);
$words = "Name: $name\nEmail: $email\n" . ($about === '' ? '' : 'Subject: ' . ucfirst($about) . "\n");
foreach ($details as $label => $value) $words .= "$label: $value\n";
$words .= "\n$message\n" . ($doubt ? "\n--\nMarked as doubtful: " . implode('; ', array_keys($signs)) . "\n" : '');
$body = quoted_printable_encode(preg_replace('/\r\n|\r|\n/', "\r\n", $words));

if (!@mail(TO, $subject, $body, $headers, '-f' . FROM)) {
    $line = json_encode(['at' => date('c', $now), 'name' => $name, 'email' => $email, 'subject' => $about, 'details' => $details, 'message' => $message], JSON_UNESCAPED_UNICODE) . "\n";
    if (@file_put_contents($log, $line, FILE_APPEND | LOCK_EX) === false) reply(500, ['error' => 'send']);
}
if ($handle) {
    $seen[$text] = [$sender, $now];
    ftruncate($handle, 0);
    rewind($handle);
    fwrite($handle, json_encode(array_slice($seen, -500, null, true)));
    fclose($handle);
}
reply(200, ['ok' => true]);
