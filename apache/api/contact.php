<?php
// Contact form endpoint on OVH web hosting: goes to www/api/contact.php on 113xa.net.
// Takes POST JSON {name, email, message, website, subject, took, and the questions of that subject} and sends it by email. No copy of a message is kept,
// except when mail() fails, or when the message is marked [Spam], because the mail servers on the way refuse some of these and tell nobody. Copies go to a private folder, outside the public one.
// Every message gets points for signs of advertising: from DOUBT on it is sent with [Spam?] in front of its title, from SPAM on with [Spam].
// A message with an insult or a threat is sent with [Rude?] in front. None is dropped,
// except when the hidden field is filled in (only programs do that) or when the same person sends the same text and answers twice within a day.

header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');
header_remove('X-Powered-By');

const TO = 'alex.113xA@gmail.com';
const FROM = 'no-reply@113xa.net';
const MAX_PER_HOUR = 5;
const MAX_ALL_PER_HOUR = 60;      // all visitors together, against a flood from many addresses
const KEEP_DAYS = 30;             // how long a copy waits in the private folder
const MAX_COPIES = 5000000;       // bytes of [Spam] copies, against a flood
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
// Insults and threats, in English and French, with a few in Dutch and German, as rude() below reads them: small letters, no accents. Aimed at a person: "fucking awesome" or "quel con je suis" is no insult.
// A \\b is always followed by a bracket, because rude() makes one letter out of double ones, in here too.
const RUDE = [
    "/\\b(?:(?:fuck|screw) ?(?:you|u)|fuck ?(?:off|your\\w*)|go fuck|(?:kill|hang) yourself|kys|stfu|gtfo|suck my (?:dick|cock|balls)|eat shit|drop dead|hope you die|(?:go to|rot in) hell|son of a bitch|cunts?|faggots?|niggers?|i know where you live)\\b(?! (?:music|best))/u",
    "/\\b(?:(?:i will|i'll|ill|(?:i am|i'm|im|i) (?:going to|gonna)|we will|we'll) (?:find you and )?(?:kill|hurt|murder|stab|rape) you)\\b/u",
    "/\\b(?:(?:you are|you'?re|u r|u are|what) (?:(?:a|an|and|such|just|nothing|but|real|really|fucking|bloody|stupid|dumb|ugly|little|total|complete|absolute|old|dirty|filthy|worthless|pathetic|fat) ){0,6}(?:idiot|moron|loser|(?:dumb|jack)?ass|asshole|arsehole|bastard|bitch|dickhead|prick|wanker|twat|retard|scum|pussy|motherfucker|piece of shit|whore|slut|imbecile|stupid|pathetic|worthless|shit))\\b/u",
    "/\\b(?:you (?:(?:fucking|bloody|stupid|dumb|ugly|little|total|complete|absolute|old|dirty|filthy|worthless|pathetic|fat) ){0,4}(?:idiot|moron|loser|dumbass|asshole|arsehole|bastard|bitch|dickhead|prick|wanker|twat|retard|scum|pussy|motherfucker|piece of shit|whore|slut|imbecile))\\b/u",
    "/\\b(?:your (?:\\w+ ){1,2}(?:is|are) (?:(?!the |not |no |never )\\w+ )?(?:shit|crap|garbage|trash))\\b/u",
    "/\\b(?:connards?|connasses?|encules?|salopes?|trou du cul|fils de (?:pute|chien)|nique (?:ta|ton|tes|vos|votre)|niquer (?:ta|votre) (?:mere|race)|(?:ferme|fermez|vos|votre) (?:ta |vos |votre )?gueule|ta gueule(?! d)|vtff|va(?:s)? te faire (?:foutre|enculer)|allez vous faire (?:foutre|enculer)|suicide[- ]toi)\\b/u",
    "/(?:^|[.,;:!?] ?)(?:ntm|tg|va(?:s)? (?:te faire (?:voir|mettre)|crever|mourir|te pendre))\\b/u",
    "/\\b(?:(?:sale|gros|bande de|espece de|un|quel) fdp|(?:je vais|on va|j'vais) (?:te|vous) (?:tuer|buter|crever|defoncer|(?:casser|peter|exploser) la gueule)(?! (?:d'|de |les ))|je sais ou tu habites)\\b/u",
    "/\\b(?:sales? (?:con|cons|connes?|pedes?|putes?|merdes?|chiens?|gouines?|bougnoules?|negres?|noirs?|arabes?|juifs?|youpins?|races?)|(?:gros|petit) con|(?:grosse|petite) (?:conne|merde|pute)|gros (?:porc|pede)|pauvres? (?:cons?|connes?|abrutis?|merdes?|types?|taches?)|especes? d(?:e |')(?:\\w+ )?(?:cons?|abrutis?|idiots?|merdes?|cretins?|imbeciles?|debiles?|pedes?|putes?)|bandes? d(?:e |')(?:cons?|abrutis?|idiots?|merdes?|cretins?|imbeciles?|debiles?))\\b/u",
    "/\\b(?:(?:tu es|t'es|vous etes|t'as l'air) (?:vraiment |juste |trop |qu'|d'|un |une |des )*(?:gros |grosse |sale |petit |petite |pauvre |vrai |vraie )*(?:cons?|connes?|merdes?|abrutis?|cretins?|debiles?|imbeciles?|idiots?|idiote|putes?|pedes?|salaud|ordure)(?! de travail)|(?:ta|ton|tes|votre|vos) \\w+ (?:c'est|est|sont) (?:de la |une )?merde|tu fais (?:que )?de la merde)\\b/u",
    "/\\b(?:klootzak|kankerlijer|hoerenjong|kutwijf|arschloch|hurensohn|wichser|fick dich|verpiss dich)\\b/u",
];
// the words that people write with a star in them
const STARRED = ['fuck', 'fucking', 'fucker', 'shit', 'bitch', 'asshole', 'cunt', 'dick', 'connard', 'connasse', 'encule', 'pute', 'merde', 'gueule', 'nique', 'foutre'];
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

// No control characters in anything that reaches a header, and no signs that turn the direction of the text around.
$clean = fn(string $s) => trim(preg_replace(['/[\x00-\x1F\x7F]+/', '/[\x{202A}-\x{202E}\x{2066}-\x{2069}]+/u'], [' ', ''], $s));
$name = $clean($name);
// Spaces and signs that nobody can see are no name and no message.
$blank = fn(string $s) => preg_replace('/[\p{Z}\p{Cc}\p{Cf}]+/u', '', $s) === '';

if ($blank($name) || mb_strlen($name) > 200) reply(400, ['error' => 'invalid']);
if (!filter_var($email, FILTER_VALIDATE_EMAIL) || mb_strlen($email) > 320) reply(400, ['error' => 'invalid']);
if ($blank($message) || mb_strlen($message) > 20000) reply(400, ['error' => 'invalid']);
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

/** The text as the filters read it: without invisible signs, wide letters as normal ones, one kind of apostrophe. */
function readable(string $s): string {
    $s = preg_replace('/\p{Cf}+/u', '', $s) ?? $s;
    if (class_exists('Normalizer')) $s = Normalizer::normalize($s, Normalizer::FORM_KC) ?: $s;
    return mb_strtolower(str_replace(["\u{2019}", "\u{2018}", '`'], "'", $s));
}

/** The insults and threats in this text. Finds them behind accents, stars, digits, repeated letters and spaced letters too. */
function rude(string $s): array {
    $s = readable($s);
    if (class_exists('Normalizer')) $s = preg_replace('/\p{Mn}+/u', '', Normalizer::normalize($s, Normalizer::FORM_D) ?: $s) ?? $s;
    else $s = strtr($s, ['à' => 'a', 'â' => 'a', 'ä' => 'a', 'ç' => 'c', 'é' => 'e', 'è' => 'e', 'ê' => 'e', 'ë' => 'e', 'î' => 'i', 'ï' => 'i', 'ô' => 'o', 'ö' => 'o', 'ù' => 'u', 'û' => 'u', 'ü' => 'u']);
    $s = preg_replace_callback('/[a-z0-9@$]*[a-z][a-z0-9@$]*/', fn($m) => strtr($m[0], ['0' => 'o', '1' => 'i', '3' => 'e', '4' => 'a', '5' => 's', '@' => 'a', '$' => 's']), $s) ?? $s;
    $s = preg_replace_callback('/\b[a-z]+(?:[*#]+[a-z]+|\*{2,})/', function ($m) {
        if (strlen($m[0]) < 4) return $m[0];      // C# and c** are no insults
        foreach (STARRED as $w) if (preg_match('/^' . preg_replace('/[*#]+/', '.+', $m[0]) . '$/', $w)) return $w;
        return $m[0];
    }, $s) ?? $s;
    $s = preg_replace('/\b(?:fvck|fcuk|phuck)/', 'fuck', $s) ?? $s;
    $s = preg_replace_callback('/(?<![\p{L}\p{N}])(?:[a-z][ ._-]{1,2}){3,}[a-z](?![\p{L}\p{N}])/u', fn($m) => preg_replace('/[^a-z]+/', '', $m[0]), $s) ?? $s;
    $s = preg_replace(['/\bsalles?\b/', '/\s+/u'], ['room', ' '], $s) ?? $s;      // "salle" would become "sale" below
    $once = fn($t) => preg_replace('/([a-z])\1+/', '$1', $t) ?? $t;
    $found = [];
    foreach (RUDE as $pattern) if (preg_match_all($once($pattern), $once($s), $m)) $found = array_merge($found, $m[0]);
    return array_slice(array_values(array_unique($found)), 0, 5);
}

/** Signs of advertising: how much each one weighs, by its name. */
function signs(string $name, string $domain, string $message, string $all, $took): array {
    $found = [];
    if (!is_int($took) && !is_float($took)) $found['not sent with the form'] = 2;
    elseif ($took < 3) $found['filled in within 3 seconds'] = 3;
    $links = preg_match_all('~https?://|(?<!/)\bwww\.~iu', $all);
    if ($links > 2) $found["$links links"] = $links > 5 ? 5 : 3;
    if (preg_match('~\[(?:url|link)[=\]]|<a\s[^>]*href~iu', $all)) $found['link written as code'] = 6;
    if (preg_match('~https?://|\bwww\.|\.(?:com|net|ru|info|top|xyz|shop)\b~iu', $name)) $found['link in the name'] = 5;
    preg_match_all(ADVERTS, readable($name . "\n" . $all), $m);
    $words = array_unique(array_map(fn($w) => mb_strtolower($w), $m[0] ?? []));
    if ($words) $found['words: ' . implode(', ', array_slice($words, 0, 5))] = min(6, 2 * count($words));
    foreach (THROWAWAY as $t) if ($domain === $t || substr($domain, -strlen($t) - 1) === '.' . $t) $found['throwaway address'] = 4;
    $letters = preg_match_all('/\p{L}/u', $message);
    if ($letters > 20 && preg_match_all('/[\p{Cyrillic}\p{Han}\p{Hiragana}\p{Katakana}\p{Hangul}\p{Thai}\p{Arabic}]/u', $message) > $letters / 2) $found['other alphabet'] = 3;
    if (($_SERVER['HTTP_USER_AGENT'] ?? '') === '') $found['no browser'] = 2;
    return $found;
}

// Private folder next to www/ (not reachable from the web).
$private = dirname(__DIR__, 2) . '/private-contact';
if (!is_dir($private)) @mkdir($private, 0700, true);
$now = time();

$log = $private . '/messages.log';
$copies = $private . '/spam.log';
foreach ([$log, $copies] as $file) if (is_file($file)) {
    $lines = @file($file, FILE_IGNORE_NEW_LINES | FILE_SKIP_EMPTY_LINES) ?: [];
    $kept = array_filter($lines, fn($l) => strtotime((string)(json_decode($l, true)['at'] ?? '')) > $now - KEEP_DAYS * 86400);
    if (!$kept) @unlink($file);
    elseif (count($kept) < count($lines)) @file_put_contents($file, implode("\n", $kept) . "\n", LOCK_EX);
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

$all = implode("\n", [$message, ...array_values($details)]);
$signs = signs($name, $domain, $message, $all, $data['took'] ?? null);
$insults = rude($name . ".\n" . $all);

// The same text again within a day: from the same address it has already been sent, from another one it is advertising. Only salted hashes are kept.
$seenFile = $private . '/seen.json';
$handle = @fopen($seenFile, 'c+');
$same = fn(string $s) => hash('sha256', $salt . preg_replace('/\s+/u', ' ', mb_strtolower($s)));
$text = $same($message);
$answers = $same($about . "\n" . implode("\n", $details));      // the same text with a corrected date is a new message
$sender = hash('sha256', $salt . mb_strtolower($email));
$seen = [];
if ($handle) {
    flock($handle, LOCK_EX);
    $seen = array_filter(json_decode((string)stream_get_contents($handle), true) ?: [], fn($s) => is_array($s) && ($s[1] ?? 0) > $now - 86400);
}
$known = isset($seen[$text]) && $seen[$text][0] === $sender;
$twice = $known && ($seen[$text][2] ?? $answers) === $answers;
if (isset($seen[$text]) && !$known && mb_strlen($message) > 30) $signs['same text from another address'] = 5;

$weight = array_sum($signs);
if ($twice) reply(200, ['ok' => true]);
$doubt = $weight >= DOUBT;
$mark = $weight >= SPAM ? '[Spam] ' : ($doubt ? '[Spam?] ' : '');
if ($insults) $mark .= '[Rude?] ';

// A header word holds 75 characters at most, so a long name is cut into several.
// Plain English letters stay as they are: spam filters distrust text that is encoded without need.
$encode = fn(string $s) => preg_match('/^[A-Za-z0-9 .:\'-]{1,60}$/', $s) ? $s : implode("\r\n ", array_map(fn($p) => '=?UTF-8?B?' . base64_encode(implode('', $p)) . '?=', array_chunk(mb_str_split($s, 1, 'UTF-8'), 10)));
// The name stays out of a marked title: "[Spam] ... message from SEO Test" was refused on the way, twice, with the same text as one that arrived.
$subject = $mark . $encode('113xA.net: ' . ($about === '' || $about === 'other' ? '' : $about . ' ') . 'message' . ($mark === '' ? ' from ' . $name : ''));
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
$notes = ($doubt ? 'Marked as doubtful: ' . implode('; ', array_keys($signs)) . "\n" : '') . ($insults ? 'Marked as rude: ' . implode('; ', $insults) . "\n" : '');
$words .= "\n$message\n" . ($notes === '' ? '' : "\n--\n$notes");
$body = quoted_printable_encode(preg_replace('/\r\n|\r|\n/', "\r\n", $words));

$line = json_encode(['at' => date('c', $now), 'name' => $name, 'email' => $email, 'subject' => $about, 'details' => $details, 'message' => $message], JSON_UNESCAPED_UNICODE) . "\n";
if ($weight >= SPAM && (int)@filesize($copies) < MAX_COPIES) @file_put_contents($copies, $line, FILE_APPEND | LOCK_EX);
if (!@mail(TO, $subject, $body, $headers, '-f' . FROM)) {
    if (@file_put_contents($log, $line, FILE_APPEND | LOCK_EX) === false) reply(500, ['error' => 'send']);
}
if ($handle) {
    $seen[$text] = [$sender, $now, $answers];
    ftruncate($handle, 0);
    rewind($handle);
    fwrite($handle, json_encode(array_slice($seen, -500, null, true)));
    fclose($handle);
}
reply(200, ['ok' => true]);
