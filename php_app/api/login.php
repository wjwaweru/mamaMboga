<?php
/**
 * User Login Controller (N-Tier Business Logic Layer)
 * Authenticates users via POST, verifies password hashes against MySQL,
 * and initializes an authenticated PHP session.
 */

declare(strict_types=1);

require_once __DIR__ . '/../config/database.php';
require_once __DIR__ . '/../includes/session.php';

requirePostMethod();
startSecureSession();

$inputData = readPostInput();

$email    = strtolower(trim((string) ($inputData['email'] ?? '')));
$password = (string) ($inputData['password'] ?? '');

if (!filter_var($email, FILTER_VALIDATE_EMAIL) || $password === '') {
    sendJsonResponse(422, [
        'success' => false,
        'message' => 'Please enter both a valid email address and your password.',
    ]);
}

try {
    $pdo = getDatabaseConnection();

    $stmt = $pdo->prepare(
        'SELECT id, full_name, email, phone, estate, password_hash
         FROM users
         WHERE email = :email
         LIMIT 1'
    );
    $stmt->execute([':email' => $email]);
    $userRecord = $stmt->fetch();

    if (!$userRecord || !password_verify($password, (string) $userRecord['password_hash'])) {
        sendJsonResponse(401, [
            'success' => false,
            'message' => 'Invalid email or password. Please check your credentials.',
        ]);
    }

    session_regenerate_id(true);
    $_SESSION['user'] = [
        'id'        => (int) $userRecord['id'],
        'full_name' => (string) $userRecord['full_name'],
        'email'     => (string) $userRecord['email'],
        'phone'     => (string) $userRecord['phone'],
        'estate'    => (string) $userRecord['estate'],
    ];

    sendJsonResponse(200, [
        'success' => true,
        'message' => 'Signed in successfully.',
        'user'    => $_SESSION['user'],
    ]);
} catch (Throwable $exception) {
    sendJsonResponse(500, [
        'success' => false,
        'message' => 'Unable to sign in right now. Please try again.',
    ]);
}
