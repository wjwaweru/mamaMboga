<?php
/**
 * User Registration Controller (N-Tier Business Logic Layer)
 * Handles POST requests, validates customer input, hashes passwords securely,
 * inserts new user records into MySQL, and starts an authenticated PHP session.
 */

declare(strict_types=1);

require_once __DIR__ . '/../config/database.php';
require_once __DIR__ . '/../includes/session.php';

requirePostMethod();
startSecureSession();

$inputData = readPostInput();

$fullName = trim((string) ($inputData['full_name'] ?? ''));
$email    = strtolower(trim((string) ($inputData['email'] ?? '')));
$phone    = trim((string) ($inputData['phone'] ?? ''));
$estate   = trim((string) ($inputData['estate'] ?? ''));
$password = (string) ($inputData['password'] ?? '');

// Server-side input validation
$validationErrors = [];

if (strlen($fullName) < 2) {
    $validationErrors['full_name'] = 'Please enter your full name (at least 2 characters).';
}
if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
    $validationErrors['email'] = 'Please provide a valid email address.';
}
if (!preg_match('/^[0-9+\-\s]{9,20}$/', $phone)) {
    $validationErrors['phone'] = 'Please provide a valid Kenyan phone number (e.g. 0712 345 678).';
}
if (strlen($password) < 6) {
    $validationErrors['password'] = 'Password must be at least 6 characters long.';
}

if (!empty($validationErrors)) {
    sendJsonResponse(422, [
        'success' => false,
        'message' => 'Please review the highlighted registration fields.',
        'errors'  => $validationErrors,
    ]);
}

try {
    $pdo = getDatabaseConnection();

    // Check whether email is already registered using a parameterized SELECT
    $existingStmt = $pdo->prepare('SELECT id FROM users WHERE email = :email LIMIT 1');
    $existingStmt->execute([':email' => $email]);
    if ($existingStmt->fetch()) {
        sendJsonResponse(409, [
            'success' => false,
            'message' => 'An account with this email address already exists.',
            'errors'  => ['email' => 'This email is already registered. Please sign in instead.'],
        ]);
    }

    // Hash password with bcrypt/argon2 via PHP password_hash()
    $passwordHash = password_hash($password, PASSWORD_DEFAULT);

    // Insert new user record into MySQL users table
    $insertStmt = $pdo->prepare(
        'INSERT INTO users (full_name, email, phone, estate, password_hash)
         VALUES (:full_name, :email, :phone, :estate, :password_hash)'
    );
    $insertStmt->execute([
        ':full_name'     => $fullName,
        ':email'         => $email,
        ':phone'         => $phone,
        ':estate'        => $estate,
        ':password_hash' => $passwordHash,
    ]);

    $newUserId = (int) $pdo->lastInsertId();

    // Regenerate session ID to prevent session fixation and store user identity
    session_regenerate_id(true);
    $_SESSION['user'] = [
        'id'        => $newUserId,
        'full_name' => $fullName,
        'email'     => $email,
        'phone'     => $phone,
        'estate'    => $estate,
    ];

    sendJsonResponse(201, [
        'success' => true,
        'message' => 'Account created successfully. Welcome to Mama Mboga Fresh!',
        'user'    => $_SESSION['user'],
    ]);
} catch (Throwable $exception) {
    sendJsonResponse(500, [
        'success' => false,
        'message' => 'Unable to complete registration at the moment.',
    ]);
}
