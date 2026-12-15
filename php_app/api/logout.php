<?php
/**
 * User Logout Controller
 * Terminates the active PHP session securely via POST.
 */

declare(strict_types=1);

require_once __DIR__ . '/../includes/session.php';

requirePostMethod();
startSecureSession();

$_SESSION = [];

if (ini_get('session.use_cookies')) {
    $cookieParams = session_get_cookie_params();
    setcookie(
        session_name(),
        '',
        time() - 42000,
        $cookieParams['path'] ?? '/',
        $cookieParams['domain'] ?? '',
        (bool) ($cookieParams['secure'] ?? false),
        (bool) ($cookieParams['httponly'] ?? true)
    );
}

session_destroy();

sendJsonResponse(200, [
    'success' => true,
    'message' => 'You have been signed out.',
]);
