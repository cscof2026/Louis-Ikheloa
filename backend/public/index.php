<?php
declare(strict_types=1);

// Small JSON API built on PHP's standard library and PDO; no framework required.
date_default_timezone_set('UTC');

function loadEnv(string $file): void
{
    if (!is_file($file)) return;
    foreach (file($file, FILE_IGNORE_NEW_LINES | FILE_SKIP_EMPTY_LINES) ?: [] as $line) {
        $line = trim($line);
        if ($line === '' || str_starts_with($line, '#') || !str_contains($line, '=')) continue;
        [$key, $value] = explode('=', $line, 2);
        $key = trim($key);
        $value = trim($value);
        if (strlen($value) >= 2 && (($value[0] === '"' && str_ends_with($value, '"')) || ($value[0] === "'" && str_ends_with($value, "'")))) {
            $value = substr($value, 1, -1);
        }
        if ($key !== '' && getenv($key) === false) putenv("$key=$value");
    }
}

loadEnv(dirname(__DIR__) . '/.env');

function respond(mixed $data, int $status = 200): never
{
    http_response_code($status);
    echo json_encode($data, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE);
    exit;
}

function body(): array
{
    $data = json_decode(file_get_contents('php://input') ?: '', true);
    return is_array($data) ? $data : [];
}

function uuid(): string
{
    $bytes = random_bytes(16);
    $bytes[6] = chr((ord($bytes[6]) & 0x0f) | 0x40);
    $bytes[8] = chr((ord($bytes[8]) & 0x3f) | 0x80);
    $hex = bin2hex($bytes);
    return sprintf('%s-%s-%s-%s-%s', substr($hex, 0, 8), substr($hex, 8, 4), substr($hex, 12, 4), substr($hex, 16, 4), substr($hex, 20));
}

function db(): PDO
{
    static $pdo = null;
    if ($pdo instanceof PDO) return $pdo;
    $host = getenv('DB_HOST') ?: '127.0.0.1';
    $port = getenv('DB_PORT') ?: '3306';
    $name = getenv('DB_NAME') ?: 'project_supervision';
    $pdo = new PDO("mysql:host=$host;port=$port;dbname=$name;charset=utf8mb4", getenv('DB_USER') ?: 'root', getenv('DB_PASSWORD') ?: '', [
        PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
        PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
        PDO::ATTR_EMULATE_PREPARES => false,
    ]);
    return $pdo;
}

function query(string $sql, array $params = []): PDOStatement
{
    $statement = db()->prepare($sql);
    $statement->execute($params);
    return $statement;
}

function all(string $sql, array $params = []): array { return query($sql, $params)->fetchAll(); }
function one(string $sql, array $params = []): ?array { $row = query($sql, $params)->fetch(); return $row === false ? null : $row; }
function required(array $data, array $fields): bool { foreach ($fields as $field) if (!isset($data[$field]) || trim((string)$data[$field]) === '') return false; return true; }
function sendMail(string $to, string $subject, string $html): void
{
    $from = getenv('SMTP_FROM') ?: 'no-reply@example.com';
    $headers = "MIME-Version: 1.0\r\nContent-type: text/html; charset=UTF-8\r\nFrom: $from\r\n";
    // Uses the host's configured mail transport. Set up mail/sendmail on the server.
    @mail($to, $subject, $html, $headers);
}
function sendOtp(string $to, string $code, string $subject): void
{
    sendMail($to, $subject, '<h2>' . htmlspecialchars($subject, ENT_QUOTES, 'UTF-8') . '</h2><p>Your verification code is:</p><p style="font-size:24px"><b>' . htmlspecialchars($code, ENT_QUOTES, 'UTF-8') . '</b></p><p>This code expires in 10 minutes.</p>');
}
function pathId(string $path, string $pattern): ?string { return preg_match($pattern, $path, $m) ? rawurldecode($m[1]) : null; }

header('Content-Type: application/json; charset=utf-8');
header('Access-Control-Allow-Origin: ' . (getenv('CORS_ORIGIN') ?: '*'));
header('Access-Control-Allow-Headers: Content-Type, Authorization');
header('Access-Control-Allow-Methods: GET, POST, PUT, PATCH, DELETE, OPTIONS');
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') { http_response_code(204); exit; }

$method = $_SERVER['REQUEST_METHOD'] ?? 'GET';
$path = parse_url($_SERVER['REQUEST_URI'] ?? '/', PHP_URL_PATH) ?: '/';
if (str_ends_with($path, '/index.php')) $path = substr($path, 0, -10) ?: '/';
$input = body();

try {
    // Authentication
    if ($method === 'POST' && $path === '/api/auth/register') {
        if (!required($input, ['name', 'email', 'password', 'role'])) respond(['message' => 'Missing required fields'], 400);
        if (!in_array($input['role'], ['student', 'other', 'supervisor', 'admin'], true)) respond(['message' => 'Invalid role'], 400);
        if (one('SELECT id FROM users WHERE email = ? OR (student_id IS NOT NULL AND student_id = ?)', [$input['email'], $input['studentId'] ?? null])) respond(['message' => 'User already exists'], 409);
        $id = uuid();
        db()->beginTransaction();
        query('INSERT INTO users (id,name,email,phone,student_id,role,password_hash,department,status) VALUES (?,?,?,?,?,?,?,?,?)', [$id,$input['name'],$input['email'],$input['phone'] ?? null,$input['studentId'] ?? null,$input['role'],password_hash($input['password'], PASSWORD_BCRYPT),$input['department'] ?? null,'active']);
        if ($input['role'] === 'student') query('INSERT INTO students (user_id,student_type,level,project_title) VALUES (?,?,?,?)', [$id,$input['studentType'] ?? 'project',$input['level'] ?? null,$input['projectTitle'] ?? null]);
        $code = (string)random_int(100000, 999999);
        query('INSERT INTO otp_codes (user_id,code_hash,expires_at) VALUES (?,?,DATE_ADD(UTC_TIMESTAMP(), INTERVAL 10 MINUTE)) ON DUPLICATE KEY UPDATE code_hash=VALUES(code_hash),expires_at=VALUES(expires_at)', [$id, password_hash($code, PASSWORD_BCRYPT)]);
        db()->commit();
        sendOtp((string)$input['email'], $code, 'Email Verification');
        respond(['id' => $id, 'email' => $input['email']], 201);
    }
    if ($method === 'POST' && $path === '/api/auth/login') {
        if (!required($input, ['identifier', 'password'])) respond(['message' => 'Missing identifier or password'], 400);
        $role = (string)($input['role'] ?? '');
        if ($role === 'student') $user = one('SELECT id,email,student_id AS studentId,role,password_hash AS passwordHash FROM users WHERE student_id=? AND role=? LIMIT 1', [$input['identifier'],'student']);
        elseif ($role === 'other') $user = one('SELECT id,email,student_id AS studentId,role,password_hash AS passwordHash FROM users WHERE email=? AND role=? LIMIT 1', [$input['identifier'],'other']);
        else $user = one('SELECT id,email,student_id AS studentId,role,password_hash AS passwordHash FROM users WHERE (email=? OR student_id=?) AND role=? LIMIT 1', [$input['identifier'],$input['identifier'],$role]);
        if (!$user || !password_verify((string)$input['password'], $user['passwordHash'])) respond(['message' => 'Invalid credentials'], 401);
        $code = (string)random_int(100000, 999999);
        query('INSERT INTO otp_codes (user_id,code_hash,expires_at) VALUES (?,?,DATE_ADD(UTC_TIMESTAMP(), INTERVAL 10 MINUTE)) ON DUPLICATE KEY UPDATE code_hash=VALUES(code_hash),expires_at=VALUES(expires_at)', [$user['id'],password_hash($code, PASSWORD_BCRYPT)]);
        sendOtp((string)($user['email'] ?: $user['studentId'] ?: $input['identifier']), $code, 'Login Verification');
        respond(['userId'=>$user['id'],'identifier'=>$user['studentId'] ?: $user['email'] ?: $input['identifier'],'role'=>$user['role'],'message'=>'OTP generated']);
    }
    if ($method === 'POST' && $path === '/api/auth/verify') {
        if (!required($input, ['userId','code'])) respond(['message'=>'Missing userId or code'],400);
        $otp = one('SELECT code_hash FROM otp_codes WHERE user_id=? AND expires_at>UTC_TIMESTAMP()', [$input['userId']]);
        if (!$otp || !password_verify((string)$input['code'], $otp['code_hash'])) respond(['message'=>'Invalid or expired OTP'],401);
        query('DELETE FROM otp_codes WHERE user_id=?', [$input['userId']]); respond(['message'=>'Verification successful']);
    }
    if ($method === 'POST' && $path === '/api/auth/resend') {
        if (!required($input,['userId'])) respond(['message'=>'Missing userId'],400);
        $user = one('SELECT id,email,student_id AS studentId FROM users WHERE id=?', [$input['userId']]);
        if (!$user) respond(['message'=>'User not found'],404);
        $code=(string)random_int(100000,999999);
        query('INSERT INTO otp_codes (user_id,code_hash,expires_at) VALUES (?,?,DATE_ADD(UTC_TIMESTAMP(), INTERVAL 10 MINUTE)) ON DUPLICATE KEY UPDATE code_hash=VALUES(code_hash),expires_at=VALUES(expires_at)',[$user['id'],password_hash($code,PASSWORD_BCRYPT)]);
        sendOtp((string)($user['email'] ?: $user['studentId']),$code,'Verification'); respond(['message'=>'OTP resent']);
    }
    if ($method === 'POST' && $path === '/api/auth/forgot-password') {
        $email = strtolower(trim((string)($input['email'] ?? ''))); if ($email==='') respond(['message'=>'Email is required'],400);
        $user=one('SELECT id,email FROM users WHERE email=? AND status=? LIMIT 1',[$email,'active']);
        if ($user) {
            $token=bin2hex(random_bytes(32));
            query('DELETE FROM password_reset_tokens WHERE user_id=?',[$user['id']]);
            query('INSERT INTO password_reset_tokens (id,user_id,token_hash,expires_at) VALUES (?,?,?,DATE_ADD(UTC_TIMESTAMP(), INTERVAL 30 MINUTE))',[uuid(),$user['id'],hash('sha256',$token)]);
            $url=(getenv('APP_URL') ?: 'http://localhost:5173') . '/?resetToken=' . rawurlencode($token);
            sendMail($user['email'],'Reset your password','<p>Reset your password:</p><p><a href="'.htmlspecialchars($url,ENT_QUOTES,'UTF-8').'">Reset password</a></p><p>This link expires in 30 minutes.</p>');
        }
        respond(['message'=>'If an account exists for that email, a password reset link has been sent.']);
    }
    if ($method === 'POST' && $path === '/api/auth/reset-password') {
        $token=(string)($input['token'] ?? ''); $password=(string)($input['password'] ?? '');
        if ($token==='' || strlen($password)<6) respond(['message'=>'A valid token and password of at least 6 characters are required'],400);
        $reset=one('SELECT id,user_id FROM password_reset_tokens WHERE token_hash=? AND expires_at>UTC_TIMESTAMP()', [hash('sha256',$token)]);
        if (!$reset) respond(['message'=>'This password reset link is invalid or expired'],400);
        db()->beginTransaction(); query('UPDATE users SET password_hash=? WHERE id=?',[password_hash($password,PASSWORD_BCRYPT),$reset['user_id']]); query('DELETE FROM password_reset_tokens WHERE id=?',[$reset['id']]); db()->commit(); respond(['message'=>'Password reset successful']);
    }

    // Users
    if ($path === '/api/users' && $method === 'GET') respond(all('SELECT id,name,email,phone,student_id AS studentId,role,status,department,created_at AS createdAt FROM users'));
    if ($path === '/api/users' && $method === 'POST') {
        if (!required($input,['name','email','password','role'])) respond(['message'=>'Missing required fields'],400);
        if (one('SELECT id FROM users WHERE email=? OR (student_id IS NOT NULL AND student_id=?)',[$input['email'],$input['studentId'] ?? null])) respond(['message'=>'User already exists'],409);
        $id=uuid(); db()->beginTransaction(); query('INSERT INTO users (id,name,email,phone,student_id,role,password_hash,department,status) VALUES (?,?,?,?,?,?,?,?,?)',[$id,$input['name'],$input['email'],$input['phone']??null,$input['studentId']??null,$input['role'],password_hash($input['password'],PASSWORD_BCRYPT),$input['department']??null,$input['status']??'active']);
        if (($input['role']??'')==='student') query('INSERT INTO students (user_id,student_type,level,project_title) VALUES (?,?,?,?)',[$id,$input['studentType']??'project',$input['level']??null,$input['projectTitle']??null]); db()->commit(); respond(['id'=>$id,'name'=>$input['name'],'email'=>$input['email'],'role'=>$input['role'],'studentId'=>$input['studentId']??null],201);
    }
    if ($id=pathId($path,'#^/api/users/([^/]+)$#')) {
        if ($method==='GET') { $row=one('SELECT id,name,email,phone,student_id AS studentId,role,status,department,created_at AS createdAt FROM users WHERE id=?',[$id]); if(!$row) respond(['message'=>'User not found'],404); respond($row); }
        if ($method==='PUT') { query('UPDATE users SET name=?,email=?,phone=?,role=?,status=?,department=?,student_id=? WHERE id=?',[$input['name']??null,$input['email']??null,$input['phone']??null,$input['role']??null,$input['status']??null,$input['department']??null,$input['studentId']??null,$id]); respond(['message'=>'User updated']); }
        if ($method==='DELETE') { query('DELETE FROM users WHERE id=?',[$id]); respond(['message'=>'User deleted']); }
    }

    // Students and project topic workflow
    $studentSelect="SELECT u.id,u.name,u.email,u.phone,u.student_id AS studentId,u.role,u.status,u.department,s.student_type AS type,s.level,s.project_title AS projectTitle,s.supervisor_id AS supervisorId,s.project_status AS projectStatus,s.topic_1 AS topic1,s.topic_2 AS topic2,s.topic_3 AS topic3,sup.name AS supervisorName FROM users u LEFT JOIN students s ON u.id=s.user_id LEFT JOIN users sup ON s.supervisor_id=sup.id";
    if ($path==='/api/students' && $method==='GET') respond(all($studentSelect." WHERE u.role='student'"));
    if ($id=pathId($path,'#^/api/students/([^/]+)$#')) if ($method==='GET') { $row=one($studentSelect." WHERE u.id=? AND u.role='student'",[$id]); if(!$row) respond(['message'=>'Student not found'],404); respond($row); }
    if ($id=pathId($path,'#^/api/students/([^/]+)/(assign-supervisor|start-project|submit-topics|review-topics)$#')) {
        preg_match('#^/api/students/[^/]+/([^/]+)$#',$path,$actionMatch); $action=$actionMatch[1]??'';
        if ($method==='PUT' && $action==='assign-supervisor') { query('UPDATE students SET supervisor_id=? WHERE user_id=?',[$input['supervisorId']??null,$id]); respond(['message'=>'Supervisor assigned']); }
        if ($method==='POST' && $action==='start-project') { query("UPDATE students SET project_status='awaiting_topics' WHERE user_id=?",[$id]); respond(['message'=>'Project started; awaiting topics from student']); }
        if ($method==='POST' && $action==='submit-topics') {
            if(!required($input,['topic1','topic2','topic3'])) respond(['message'=>'Three topics are required'],400);
            $r=query("UPDATE students s JOIN users u ON u.id=s.user_id SET s.project_status='topics_submitted',s.topic_1=?,s.topic_2=?,s.topic_3=? WHERE s.user_id=? OR u.student_id=?",[$input['topic1'],$input['topic2'],$input['topic3'],$id,$id]); if(!$r->rowCount()) respond(['message'=>'Student record not found'],404); respond(['message'=>'Topics submitted successfully for supervisor approval']);
        }
        if ($method==='POST' && $action==='review-topics') {
            if(($input['action']??'')==='approve') { $title=trim((string)($input['selectedTopic']??'')); if($title==='') respond(['message'=>'A topic must be selected for approval'],400); $sql="UPDATE students s JOIN users u ON u.id=s.user_id SET s.project_status='approved',s.project_title=? WHERE s.user_id=? OR u.student_id=?"; $params=[$title,$id,$id]; $msg="Approved project topic: $title"; }
            else { $sql="UPDATE students s JOIN users u ON u.id=s.user_id SET s.project_status='awaiting_topics',s.topic_1=NULL,s.topic_2=NULL,s.topic_3=NULL WHERE s.user_id=? OR u.student_id=?"; $params=[$id,$id]; $msg='Topics rejected; requested student to submit new set of 3 topics'; }
            $r=query($sql,$params); if(!$r->rowCount()) respond(['message'=>'Student record not found'],404); respond(['message'=>$msg]);
        }
    }

    // Meetings
    if ($path==='/api/meetings' && $method==='GET') respond(all('SELECT m.id,m.title,m.date,m.time,m.duration,m.location,m.type,m.meet_link AS meetLink,m.status,m.student_id AS studentId,m.supervisor_id AS supervisorId,m.student_type AS studentType,m.level,u.name AS studentName,s.name AS supervisorName FROM meetings m LEFT JOIN users u ON m.student_id=u.id LEFT JOIN users s ON m.supervisor_id=s.id'));
    if ($path==='/api/meetings' && $method==='POST') { $id=uuid(); query('INSERT INTO meetings (id,title,date,time,duration,location,type,meet_link,student_id,supervisor_id,status,student_type,level) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?)',[$id,$input['title']??'', $input['date']??null,$input['time']??'', $input['duration']??null,$input['location']??null,$input['type']??'virtual',$input['meetLink']??null,$input['studentId']??null,$input['supervisorId']??null,$input['status']??'upcoming',$input['studentType']??null,$input['level']??null]); respond(['id'=>$id,'message'=>'Meeting created'],201); }
    if ($id=pathId($path,'#^/api/meetings/([^/]+)$#')) {
        if($method==='PUT') { query('UPDATE meetings SET title=?,date=?,time=?,duration=?,location=?,type=?,meet_link=?,status=? WHERE id=?',[$input['title']??null,$input['date']??null,$input['time']??null,$input['duration']??null,$input['location']??null,$input['type']??null,$input['meetLink']??null,$input['status']??null,$id]); respond(['message'=>'Meeting updated']); }
        if($method==='DELETE') { query('DELETE FROM meetings WHERE id=?',[$id]); respond(['message'=>'Meeting deleted']); }
    }

    // Documents
    $docSelect='SELECT d.id,d.title,d.filename,d.date,d.status,d.feedback,d.student_id AS studentId,u.name AS studentName,d.google_doc_link AS googleDocLink,d.supervisor_doc_link AS supervisorDocLink,d.github_repo AS githubRepo FROM documents d LEFT JOIN users u ON d.student_id=u.id';
    if ($path==='/api/documents' && $method==='GET') respond(all($docSelect));
    if ($path==='/api/documents' && $method==='POST') { $id=uuid(); query("INSERT INTO documents (id,title,filename,date,status,student_id,google_doc_link,github_repo) VALUES (?,?,?,NOW(),'Pending',?,?,?)",[$id,$input['title']??'',$input['filename']??null,$input['studentId']??null,$input['googleDocLink']??null,$input['githubRepo']??null]); respond(['id'=>$id,'message'=>'Document uploaded'],201); }
    if ($id=pathId($path,'#^/api/documents/([^/]+)$#')) if($method==='GET') { $row=one($docSelect.' WHERE d.id=?',[$id]); if(!$row) respond(['message'=>'Document not found'],404); respond($row); }
    if ($id=pathId($path,'#^/api/documents/([^/]+)/review$#')) if($method==='PUT') { query('UPDATE documents SET status=?,feedback=? WHERE id=?',[$input['status']??null,$input['feedback']??null,$id]); respond(['message'=>'Document reviewed']); }

    // Chat messages and conversations
    if ($path==='/api/messages' && $method==='POST') {
        if(!required($input,['senderId','recipientId','senderName','recipientName','text'])) respond(['message'=>'Missing required fields'],400);
        $id=uuid(); $chatId=trim((string)($input['chatId']??'')) ?: 'chat-'.uuid();
        query('INSERT INTO messages (id,chat_id,sender_id,recipient_id,sender_name,recipient_name,sender_role,text,unread) VALUES (?,?,?,?,?,?,?,?,1)',[$id,$chatId,$input['senderId'],$input['recipientId'],$input['senderName'],$input['recipientName'],$input['senderRole']??'Participant',$input['text']]);
        $recipient=one('SELECT email FROM users WHERE id=?',[$input['recipientId']]); if($recipient && $recipient['email']) sendMail($recipient['email'],'New message from '.$input['senderName'],'<p>'.htmlspecialchars(substr((string)$input['text'],0,160),ENT_QUOTES,'UTF-8').'</p>');
        respond(['id'=>$id,'chatId'=>$chatId,'senderId'=>$input['senderId'],'recipientId'=>$input['recipientId'],'senderName'=>$input['senderName'],'recipientName'=>$input['recipientName'],'senderRole'=>$input['senderRole']??'Participant','text'=>$input['text'],'unread'=>1,'createdAt'=>gmdate('c')],201);
    }
    if ($path==='/api/messages' && $method==='GET') {
        $userId=(string)($_GET['userId']??''); if($userId==='') respond(['message'=>'Missing userId'],400);
        $rows=all('SELECT m.chat_id,m.sender_id,m.recipient_id,m.sender_name,m.recipient_name,m.sender_role,m.text,m.created_at FROM messages m JOIN (SELECT chat_id,MAX(created_at) max_created FROM messages WHERE sender_id=? OR recipient_id=? GROUP BY chat_id) latest ON m.chat_id=latest.chat_id AND m.created_at=latest.max_created ORDER BY m.created_at DESC',[$userId,$userId]);
        $unreads=all('SELECT chat_id,COUNT(*) unreadCount FROM messages WHERE recipient_id=? AND unread=1 GROUP BY chat_id',[$userId]); $counts=[]; foreach($unreads as $u) $counts[$u['chat_id']]=(int)$u['unreadCount'];
        $result=[]; foreach($rows as $m) { $sent=$m['sender_id']===$userId; $result[]=['chatId'=>$m['chat_id'],'partnerId'=>$sent?$m['recipient_id']:$m['sender_id'],'partnerName'=>$sent?$m['recipient_name']:$m['sender_name'],'partnerRole'=>$sent?'Participant':($m['sender_role']?:'Participant'),'lastText'=>$m['text'],'lastMessageTime'=>$m['created_at'],'unreadCount'=>$counts[$m['chat_id']]??0]; }
        respond($result);
    }
    if ($path==='/api/messages/chat' && $method==='GET') { $chatId=(string)($_GET['chatId']??''); if($chatId==='') respond(['message'=>'Missing chatId'],400); respond(all('SELECT id,chat_id AS chatId,sender_id AS senderId,recipient_id AS recipientId,sender_name AS senderName,recipient_name AS recipientName,sender_role AS senderRole,text,unread,created_at AS createdAt FROM messages WHERE chat_id=? ORDER BY created_at ASC',[$chatId])); }
    if ($path==='/api/messages/read' && $method==='PUT') { if(!required($input,['chatId','userId'])) respond(['message'=>'Missing chatId or userId'],400); query('UPDATE messages SET unread=0 WHERE chat_id=? AND recipient_id=?',[$input['chatId'],$input['userId']]); respond(['message'=>'Messages marked as read']); }

    respond(['message'=>'Route not found'],404);
} catch (PDOException $error) {
    error_log($error->__toString());
    if ((string)$error->getCode()==='23000') respond(['message'=>'A record with those details already exists'],409);
    respond(['message'=>'Server error'],500);
} catch (Throwable $error) {
    error_log($error->__toString());
    respond(['message'=>'Server error'],500);
}
