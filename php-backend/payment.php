<?php
/**
 * Payment and Subscription Flow Endpoint
 * 
 * Process payments securely via transaction blocks, logging history and upgrading user plan status.
 */

// Enable session
if (session_status() === PHP_SESSION_NONE) {
    session_start();
}

// Set JSON headers
header('Content-Type: application/json; charset=utf-8');

// Include DB Connection
require_once 'db_connect.php';

// Check if user is authenticated
if (!isset($_SESSION['user_id'])) {
    http_response_code(412); // Precondition Failed / Unauthorized-equivalent client profile error
    echo json_encode([
        'success' => false,
        'message' => 'Authentication required. Please login before making a payment.'
    ]);
    exit;
}

// Method validation
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode([
        'success' => false,
        'message' => 'Method Not Allowed. Use POST.'
    ]);
    exit;
}

// 1. Get input parameters
$input = json_decode(file_get_contents('php://input'), true);
if (!$input) {
    $input = $_POST;
}

$amount         = isset($input['amount']) ? (float)$input['amount'] : 0.00;
$currency       = isset($input['currency']) ? strtoupper(trim($input['currency'])) : 'USD';
$payment_method = isset($input['payment_method']) ? trim($input['payment_method']) : ''; // e.g. stripe_card, paypal
$token          = isset($input['payment_token']) ? trim($input['payment_token']) : ''; // Mock gateway token

// 2. Validate input variables
if ($amount <= 0.01) {
    http_response_code(400);
    echo json_encode([
        'success' => false,
        'message' => 'Invalid payment amount specified.'
    ]);
    exit;
}

if (empty($payment_method)) {
    http_response_code(400);
    echo json_encode([
        'success' => false,
        'message' => 'Please choose a valid payment method.'
    ]);
    exit;
}

// Check for payment auth token or transaction info
if (empty($token)) {
    http_response_code(400);
    echo json_encode([
        'success' => false,
        'message' => 'Payment authorization token/identifier is missing.'
    ]);
    exit;
}

$user_id = (int)$_SESSION['user_id'];

try {
    $pdo = getDbConnection();

    // 3. Start Database Transaction to guarantee atomic operations
    $pdo->beginTransaction();

    // Generate a unique transaction ID or use Stripe/PayPal's unique charge ID
    $transaction_id = 'TXN_' . bin2hex(random_bytes(10));

    // Log the initiation of the transaction inside payments table
    $payment_stmt = $pdo->prepare('
        INSERT INTO payments (user_id, transaction_id, amount, currency, payment_method, status, raw_gateway_response)
        VALUES (:user_id, :transaction_id, :amount, :currency, :payment_method, "pending", :raw_response)
    ');

    $raw_response = json_encode([
        'gateway_token' => $token,
        'simulated_log' => 'Initiated at standard checkout flow',
        'ip_address' => $_SERVER['REMOTE_ADDR'] ?? '127.0.0.1'
    ]);

    $payment_stmt->execute([
        ':user_id' => $user_id,
        ':transaction_id' => $transaction_id,
        ':amount' => $amount,
        ':currency' => $currency,
        ':payment_method' => $payment_method,
        ':raw_response' => $raw_response
    ]);

    $payment_log_id = $pdo->lastInsertId();

    // 4. Simulate External Payment Processing Validation (e.g., Stripe, PayPal, etc.)
    // In actual implementation, we would hook our backend to Stripe charges or subscription APIs here.
    $payment_successful = true; // Simulating valid verification of payment token

    if ($payment_successful) {
        
        // 5. Update transaction record status to "completed"
        $update_payment_stmt = $pdo->prepare('
            UPDATE payments 
            SET status = "completed", raw_gateway_response = :updated_response 
            WHERE id = :id
        ');

        $updated_response = json_encode([
            'gateway_token' => $token,
            'simulated_log' => 'Payment confirmed and verified successfully',
            'authorized_at' => date('Y-m-d H:i:s'),
            'transaction_key' => $transaction_id
        ]);

        $update_payment_stmt->execute([
            ':updated_response' => $updated_response,
            ':id' => $payment_log_id
        ]);

        // 6. Calculate Subscription end date (e.g. extending by 30 days)
        $extend_days = 30;
        $premium_until = date('Y-m-d H:i:s', strtotime("+$extend_days days"));

        // 7. Update user subscription plan to "premium"
        $update_user_stmt = $pdo->prepare('
            UPDATE users 
            SET plan = "premium", premium_until = :premium_until 
            WHERE id = :user_id
        ');

        $update_user_stmt->execute([
            ':premium_until' => $premium_until,
            ':user_id' => $user_id
        ]);

        // 8. Commit structural changes atomically
        $pdo->commit();

        // 9. Synchronize current Session details
        $_SESSION['plan'] = 'premium';

        http_response_code(200);
        echo json_encode([
            'success' => true,
            'message' => 'Payment verified successfully and subscription activated!',
            'transaction' => [
                'transaction_id' => $transaction_id,
                'amount' => $amount,
                'currency' => $currency,
                'payment_method' => $payment_method,
                'status' => 'completed'
            ],
            'subscription' => [
                'plan' => 'premium',
                'active_until' => $premium_until
            ]
        ]);

    } else {
        // Rollback and specify error
        $pdo->rollBack();
        
        http_response_code(402); // Payment Required
        echo json_encode([
            'success' => false,
            'message' => 'The payment processor declined this transaction. Please update billing.'
        ]);
    }

} catch (Exception $e) {
    // Make sure we roll back changes if anything fails during execution
    if ($pdo && $pdo->inTransaction()) {
        $pdo->rollBack();
    }

    error_log("Payment Process Failure: " . $e->getMessage());
    http_response_code(500);
    echo json_encode([
        'success' => false,
        'message' => 'An internal server error occurred while processing your payment. Please contact support.'
    ]);
}
