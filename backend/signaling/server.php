<?php
declare(strict_types=1);

// Minimal RFC 6455 signaling relay using PHP streams; no Node or Socket.IO runtime.
set_time_limit(0);
error_reporting(E_ALL & ~E_NOTICE & ~E_WARNING);

function signalingEnv(string $key, string $fallback): string
{
    $value = getenv($key);
    if ($value !== false && $value !== '') return $value;
    $file = dirname(__DIR__) . '/.env';
    if (is_file($file)) {
        foreach (file($file, FILE_IGNORE_NEW_LINES | FILE_SKIP_EMPTY_LINES) ?: [] as $line) {
            if (preg_match('/^\s*' . preg_quote($key, '/') . '\s*=\s*(.*?)\s*$/', $line, $matches)) {
                return trim($matches[1], " \t\n\r\0\x0B\"'");
            }
        }
    }
    return $fallback;
}

function websocketFrame(string $payload, int $opcode = 1): string
{
    $length = strlen($payload);
    $frame = chr(0x80 | $opcode);
    if ($length < 126) $frame .= chr($length);
    elseif ($length <= 65535) $frame .= chr(126) . pack('n', $length);
    else $frame .= chr(127) . pack('NN', intdiv($length, 4294967296), $length & 0xffffffff);
    return $frame . $payload;
}

function writeSocket($socket, string $data): bool
{
    $offset = 0;
    $length = strlen($data);
    while ($offset < $length) {
        $written = @fwrite($socket, substr($data, $offset));
        if ($written === false || $written === 0) return false;
        $offset += $written;
    }
    return true;
}

function sendEvent(array &$clients, int $clientId, string $event, mixed $data = null): void
{
    if (!isset($clients[$clientId]['socket'])) return;
    $payload = json_encode(['event' => $event, 'data' => $data], JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE);
    if (!is_string($payload) || !writeSocket($clients[$clientId]['socket'], websocketFrame($payload))) {
        $clients[$clientId]['closed'] = true;
    }
}

function sendToRoom(array &$clients, array &$rooms, string $roomId, string $event, mixed $data, ?int $except = null): void
{
    foreach (array_keys($rooms[$roomId] ?? []) as $clientId) {
        if ($clientId !== $except) sendEvent($clients, (int)$clientId, $event, $data);
    }
}

function sendToUser(array &$clients, array &$users, string $userId, string $event, mixed $data): void
{
    foreach (array_keys($users[$userId] ?? []) as $clientId) sendEvent($clients, (int)$clientId, $event, $data);
}

function removeClient(array &$clients, array &$rooms, array &$users, int $clientId): void
{
    if (!isset($clients[$clientId])) return;
    foreach (array_keys($clients[$clientId]['rooms']) as $roomId) {
        unset($rooms[$roomId][$clientId]);
        if (empty($rooms[$roomId])) unset($rooms[$roomId]);
        sendToRoom($clients, $rooms, $roomId, 'user-left', ['userId' => $clients[$clientId]['userId'] ?? null, 'socketId' => $clients[$clientId]['id']]);
    }
    foreach (array_keys($clients[$clientId]['users']) as $userId) {
        unset($users[$userId][$clientId]);
        if (empty($users[$userId])) unset($users[$userId]);
    }
    @fclose($clients[$clientId]['socket']);
    unset($clients[$clientId]);
}

function dispatchEvent(array &$clients, array &$rooms, array &$users, int $clientId, string $event, array $data): void
{
    $roomId = (string)($data['roomId'] ?? '');
    switch ($event) {
        case 'join-room':
            if ($roomId === '') return;
            $clients[$clientId]['rooms'][$roomId] = true;
            $clients[$clientId]['userId'] = (string)($data['userId'] ?? '');
            $rooms[$roomId][$clientId] = true;
            sendToRoom($clients, $rooms, $roomId, 'user-joined', ['userId' => $data['userId'] ?? null, 'socketId' => $clients[$clientId]['id']], $clientId);
            return;
        case 'leave-room':
            if ($roomId === '') return;
            unset($rooms[$roomId][$clientId], $clients[$clientId]['rooms'][$roomId]);
            if (empty($rooms[$roomId])) unset($rooms[$roomId]);
            sendToRoom($clients, $rooms, $roomId, 'user-left', ['userId' => $data['userId'] ?? null, 'socketId' => $clients[$clientId]['id']]);
            return;
        case 'signal':
            if ($roomId !== '') sendToRoom($clients, $rooms, $roomId, 'signal', ['data' => $data['data'] ?? null, 'from' => $clients[$clientId]['id']], $clientId);
            return;
        case 'end-call':
            if ($roomId !== '') sendToRoom($clients, $rooms, $roomId, 'room-ended', ['roomId' => $roomId, 'reason' => 'ended']);
            return;
        case 'request-to-join':
            sendToUser($clients, $users, (string)($data['supervisorId'] ?? ''), 'incoming-join-request', ['roomId' => $roomId, 'studentId' => $data['studentId'] ?? null, 'studentName' => $data['studentName'] ?? null]);
            return;
        case 'join-accepted':
            sendToUser($clients, $users, (string)($data['studentId'] ?? ''), 'join-accepted', ['roomId' => $roomId]);
            return;
        case 'join-rejected':
            sendToUser($clients, $users, (string)($data['studentId'] ?? ''), 'room-ended', ['roomId' => $roomId, 'reason' => 'rejected']);
            return;
        case 'supervisor-start-meeting':
            foreach (($data['studentIds'] ?? []) as $studentId) {
                sendToUser($clients, $users, (string)$studentId, 'incoming-supervisor-call', ['roomId' => $roomId, 'supervisorId' => $data['supervisorId'] ?? null, 'supervisorName' => $data['supervisorName'] ?? null]);
            }
            return;
        case 'student-accept-call':
            sendToUser($clients, $users, (string)($data['supervisorId'] ?? ''), 'supervisor-call-accepted', ['roomId' => $roomId, 'studentId' => $data['studentId'] ?? null]);
            return;
        case 'student-reject-call':
            sendToUser($clients, $users, (string)($data['supervisorId'] ?? ''), 'supervisor-call-rejected', ['roomId' => $roomId, 'studentId' => $data['studentId'] ?? null, 'studentName' => $data['studentName'] ?? null]);
            if ($roomId !== '') sendToRoom($clients, $rooms, $roomId, 'room-ended', ['roomId' => $roomId, 'reason' => 'rejected']);
            return;
        case 'join-user-room':
            $userId = (string)($data['userId'] ?? '');
            if ($userId !== '') { $clients[$clientId]['users'][$userId] = true; $users[$userId][$clientId] = true; }
            return;
        case 'send-message':
            $recipientId = (string)($data['recipientId'] ?? '');
            if ($recipientId !== '') sendToUser($clients, $users, $recipientId, 'new-message', $data);
            return;
        case 'meeting-scheduled':
            $studentId = (string)($data['studentId'] ?? '');
            if ($studentId !== '') sendToUser($clients, $users, $studentId, 'meeting-notification', $data);
            return;
    }
}

$host = signalingEnv('SIGNALING_HOST', '0.0.0.0');
$port = (int)signalingEnv('SIGNALING_PORT', '4001');
$server = @stream_socket_server("tcp://$host:$port", $errorCode, $errorMessage);
if ($server === false) { fwrite(STDERR, "Could not start signaling server: $errorMessage ($errorCode)\n"); exit(1); }
stream_set_blocking($server, false);
$clients = []; $rooms = []; $users = [];
echo "PHP WebSocket signaling listening on $host:$port\n";

while (true) {
    $readable = [$server];
    foreach ($clients as $client) if (!$client['closed']) $readable[] = $client['socket'];
    $writable = null; $except = null;
    $changed = @stream_select($readable, $writable, $except, 1);
    if ($changed === false) continue;

    foreach ($readable as $socket) {
        if ($socket === $server) {
            $peer = @stream_socket_accept($server, 0);
            if ($peer === false) continue;
            stream_set_blocking($peer, false);
            $clientId = (int)$peer;
            $clients[$clientId] = ['socket' => $peer, 'id' => bin2hex(random_bytes(8)), 'buffer' => '', 'handshaken' => false, 'rooms' => [], 'users' => [], 'closed' => false];
            continue;
        }

        $clientId = (int)$socket;
        if (!isset($clients[$clientId])) continue;
        $chunk = @fread($socket, 65536);
        if ($chunk === false || $chunk === '') { $clients[$clientId]['closed'] = true; continue; }
        $clients[$clientId]['buffer'] .= $chunk;

        if (!$clients[$clientId]['handshaken']) {
            $boundary = strpos($clients[$clientId]['buffer'], "\r\n\r\n");
            if ($boundary === false) continue;
            $request = substr($clients[$clientId]['buffer'], 0, $boundary);
            $clients[$clientId]['buffer'] = substr($clients[$clientId]['buffer'], $boundary + 4);
            if (!preg_match('/^Sec-WebSocket-Key:\s*(.+)$/mi', $request, $match)) { $clients[$clientId]['closed'] = true; continue; }
            $key = trim($match[1]);
            $accept = base64_encode(sha1($key . '258EAFA5-E914-47DA-95CA-C5AB0DC85B11', true));
            $headers = "HTTP/1.1 101 Switching Protocols\r\nUpgrade: websocket\r\nConnection: Upgrade\r\nSec-WebSocket-Accept: $accept\r\n\r\n";
            if (!writeSocket($socket, $headers)) { $clients[$clientId]['closed'] = true; continue; }
            $clients[$clientId]['handshaken'] = true;
            sendEvent($clients, $clientId, 'connect', ['id' => $clients[$clientId]['id']]);
        }

        while (isset($clients[$clientId]) && strlen($clients[$clientId]['buffer']) >= 2) {
            $buffer = $clients[$clientId]['buffer'];
            $first = ord($buffer[0]); $second = ord($buffer[1]);
            $opcode = $first & 0x0f; $masked = ($second & 0x80) !== 0; $length = $second & 0x7f; $offset = 2;
            if ($length === 126) { if (strlen($buffer) < 4) break; $length = unpack('n', substr($buffer, 2, 2))[1]; $offset = 4; }
            elseif ($length === 127) { if (strlen($buffer) < 10) break; $parts = unpack('Nhigh/Nlow', substr($buffer, 2, 8)); $length = $parts['high'] * 4294967296 + $parts['low']; $offset = 10; }
            if ($length > 5000000) { $clients[$clientId]['closed'] = true; break; }
            if ($masked) $offset += 4;
            if (strlen($buffer) < $offset + $length) break;
            $mask = $masked ? substr($buffer, $offset - 4, 4) : '';
            $payload = substr($buffer, $offset, $length);
            $clients[$clientId]['buffer'] = substr($buffer, $offset + $length);
            if ($masked) for ($i = 0; $i < $length; $i++) $payload[$i] = $payload[$i] ^ $mask[$i % 4];

            if ($opcode === 8) { $clients[$clientId]['closed'] = true; break; }
            if ($opcode === 9) { writeSocket($socket, websocketFrame($payload, 10)); continue; }
            if ($opcode !== 1) continue;
            $message = json_decode($payload, true);
            if (is_array($message) && isset($message['event'])) dispatchEvent($clients, $rooms, $users, $clientId, (string)$message['event'], is_array($message['data'] ?? null) ? $message['data'] : []);
        }
    }

    foreach (array_keys($clients) as $clientId) if ($clients[$clientId]['closed']) removeClient($clients, $rooms, $users, (int)$clientId);
}
