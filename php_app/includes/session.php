<?php
/**
 * Session & HTTP Helper Utilities (N-Tier Business Logic Layer)
 * Project: Digital Mama Mboga E-Commerce Prototype (CIT 3304 / CIT 3301)
 */

declare(strict_types=1);

/**
 * Initializes a secure PHP session for authenticated user tracking.
 */
function startSecureSession(): void
{
    if (session_status() === PHP_SESSION_ACTIVE) {
        return;
    }

    $isHttps = (
        (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off') ||
        (isset($_SERVER['HTTP_X_FORWARDED_PROTO']) && $_SERVER['HTTP_X_FORWARDED_PROTO'] === 'https')
    );

    session_name('MAMA_MBOGA_SESSID');
    session_set_cookie_params([
        'lifetime' => 86400, // 24 hours
        'path'     => '/',
        'httponly' => true,
        'secure'   => $isHttps,
        'samesite' => $isHttps ? 'None' : 'Lax',
    ]);

    session_start();
}

/**
 * Sends a structured JSON HTTP response and terminates execution.
 *
 * @param int   $statusCode HTTP status code
 * @param array $payload    Response body array
 */
function sendJsonResponse(int $statusCode, array $payload): void
{
    http_response_code($statusCode);
    header('Content-Type: application/json; charset=utf-8');
    echo json_encode($payload, JSON_UNESCAPED_UNICODE);
    exit;
}

/**
 * Enforces HTTP POST method on mutation/authentication endpoints.
 */
function requirePostMethod(): void
{
    if (($_SERVER['REQUEST_METHOD'] ?? 'GET') !== 'POST') {
        sendJsonResponse(405, [
            'success' => false,
            'message' => 'Method not allowed. Secure POST request is required.',
        ]);
    }
}

/**
 * Parses either application/json or standard form-encoded POST payloads.
 *
 * @return array<string, mixed>
 */
function readPostInput(): array
{
    $contentType = $_SERVER['CONTENT_TYPE'] ?? '';
    if (stripos($contentType, 'application/json') !== false) {
        $rawBody = file_get_contents('php://input');
        $decoded = json_decode($rawBody ?: '{}', true);
        return is_array($decoded) ? $decoded : [];
    }
    return $_POST;
}
