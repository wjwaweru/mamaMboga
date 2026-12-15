<?php
/**
 * Current Session Status Endpoint
 * Returns the authenticated user stored in PHP $_SESSION if signed in.
 */

declare(strict_types=1);

require_once __DIR__ . '/../includes/session.php';

startSecureSession();

$currentUser = $_SESSION['user'] ?? null;

sendJsonResponse(200, [
    'success'       => true,
    'authenticated' => $currentUser !== null,
    'user'          => $currentUser,
]);
