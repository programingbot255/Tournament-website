<?php
/**
 * User Login Endpoint
 * 
 * Authenticates users and starts a secure PHP session.
 */

// Enable session with security parameters
if (session_status() === PHP_SESSION_NONE) {
    ini_set('session.cookie_httponly', 1);
    ini_set('session.cookie_secure', 1); // Enable if HTTPS
    ini_set('session.use_only_cookies', 1);
    session_start();
}

// Set JSON headers
header('Content-Type: application/json; charset=utf-8');

// Include DB connection
require_once 'db_connect.php';

// Method validation
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode([
        'success' => false,
        'message' => 'Method Not Allowed. Use POST.'
    ]);
    exit;
}

// 1. Get and decode input data (supports JSON or standard urlencoded POST data)
$input = json_decode(file_get_contents('php://input'), true);

if (!$input) {
    $input = $_POST;
}

$identity = isset($input['identity']) ? trim($input['identity']) : ''; // Can be username or email
$password = isset($input['password']) ? $input['password']       : '';

// 2. Validate parameters
if (empty($identity) || empty($password)) {
    http_response_code(400);
    echo json_encode([
        'success' => false,
        'message' => 'Both email/username and password are required.'
    ]);
    exit;
}

try {
    $pdo = getDbConnection();

    // 3. Fetch user by email or username
    $stmt = $pdo->prepare('SELECT id, username, email, password_hash, status, plan, premium_until FROM users WHERE email = :identity OR username = :identity LIMIT 1');
    $stmt->execute([':identity' => $identity]);
    $user = $stmt->fetch();

    // 4. Verify user & password hash
    if (!$user || !password_verify($password, $user['password_hash'])) {
        http_response_code(401);
        echo json_encode([
            'success' => false,
            'message' => 'Invalid email/username or password.'
        ]);
        exit;
    }

    // 5. Check if user is active
    if ($user['status'] !== 'active') {
        http_response_code(403);
        echo json_encode([
            'success' => false,
            'message' => 'This account has been suspended.'
        ]);
        exit;
    }

    // 6. Regenerate session ID to prevent session fixation attacks
    session_regenerate_id(true);

    // 7. Store user parameters in the Session
    $_SESSION['user_id'] = $user['id'];
    $_SESSION['username'] = $user['username'];
    $_SESSION['email'] = $user['email'];
    $_SESSION['plan'] = $user['plan'];

    // 8. Return successful response with basic user detail (excluding hashes)
    http_response_code(200);
    echo json_encode([
        'success' => true,
        'message' => 'Login successful!',
        'user' => [
            'id' => (int)$user['id'],
            'username' => $user['username'],
            'email' => $user['email'],
            'plan' => $user['plan'],
            'premium_until' => $user['premium_until']
        ]
    ]);

} catch (Exception $e) {
    error_log("Login Query Error: " . $e->getMessage());
    http_response_code(500);
    echo json_encode([
        'success' => false,
        'message' => 'An unexpected server error occurred. Please try again.'
    ]);
}
