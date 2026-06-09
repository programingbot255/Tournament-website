<?php
/**
 * User Registration Endpoint
 * 
 * Accepts POST requests (Form data or raw JSON) and registers a new secure user.
 */

// Enable session
if (session_status() === PHP_SESSION_NONE) {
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

$username = isset($input['username']) ? trim($input['username']) : '';
$email    = isset($input['email'])    ? trim($input['email'])    : '';
$password = isset($input['password']) ? $input['password']       : '';

// 2. Validate parameters
if (empty($username) || empty($email) || empty($password)) {
    http_response_code(400);
    echo json_encode([
        'success' => false,
        'message' => 'Please fill in all fields (username, email, and password).'
    ]);
    exit;
}

// Uniqueness/format validations
if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
    http_response_code(400);
    echo json_encode([
        'success' => false,
        'message' => 'Invalid email address format.'
    ]);
    exit;
}

if (strlen($username) < 3 || strlen($username) > 50) {
    http_response_code(400);
    echo json_encode([
        'success' => false,
        'message' => 'Username must be between 3 and 50 characters long.'
    ]);
    exit;
}

if (!preg_match('/^[a-zA-Z0-9_]+$/', $username)) {
    http_response_code(400);
    echo json_encode([
        'success' => false,
        'message' => 'Username can only contain letters, numbers, and underscores.'
    ]);
    exit;
}

if (strlen($password) < 8) {
    http_response_code(400);
    echo json_encode([
        'success' => false,
        'message' => 'Password must be at least 8 characters long.'
    ]);
    exit;
}

try {
    $pdo = getDbConnection();

    // 3. Check if user already exists
    $check_stmt = $pdo->prepare('SELECT id, username, email FROM users WHERE username = :username OR email = :email LIMIT 1');
    $check_stmt->execute([
        ':username' => $username,
        ':email'    => $email
    ]);
    $existing_user = $check_stmt->fetch();

    if ($existing_user) {
        http_response_code(409); // Conflict
        if (strtolower($existing_user['username']) === strtolower($username)) {
            echo json_encode([
                'success' => false,
                'message' => 'Username is already taken.'
            ]);
        } else {
            echo json_encode([
                'success' => false,
                'message' => 'Email address is already registered.'
            ]);
        }
        exit;
    }

    // 4. Securely hash the password
    $password_hash = password_hash($password, PASSWORD_BCRYPT, ['cost' => 12]);

    // 5. Insert new user
    $insert_stmt = $pdo->prepare('INSERT INTO users (username, email, password_hash, status, plan) VALUES (:username, :email, :password_hash, "active", "free")');
    $insert_stmt->execute([
        ':username'      => $username,
        ':email'         => $email,
        ':password_hash' => $password_hash
    ]);

    $new_user_id = $pdo->lastInsertId();

    // 6. Establish Session (Auto-login after registration)
    $_SESSION['user_id'] = $new_user_id;
    $_SESSION['username'] = $username;
    $_SESSION['email'] = $email;
    $_SESSION['plan'] = 'free';

    http_response_code(201); // Created
    echo json_encode([
        'success' => true,
        'message' => 'User registered successfully!',
        'user' => [
            'id' => (int)$new_user_id,
            'username' => $username,
            'email' => $email,
            'plan' => 'free'
        ]
    ]);

} catch (Exception $e) {
    error_log("Registration SQL Error: " . $e->getMessage());
    http_response_code(500);
    echo json_encode([
        'success' => false,
        'message' => 'An error occurred during registration. Please try again.'
    ]);
}
