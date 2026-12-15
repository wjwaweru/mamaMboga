<?php
/**
 * Database Health Check Endpoint
 * Verifies that PHP connects to MySQL and required tables exist without errors.
 */

declare(strict_types=1);

require_once __DIR__ . '/../config/database.php';
require_once __DIR__ . '/../includes/session.php';

try {
    $pdo = getDatabaseConnection();
    $productCountStmt = $pdo->query('SELECT COUNT(*) AS total_products FROM products');
    $productRow = $productCountStmt->fetch();

    sendJsonResponse(200, [
        'success'        => true,
        'engine'         => 'PHP ' . PHP_VERSION . ' + MySQL (PDO)',
        'database'       => 'mama_mboga_db',
        'total_products' => (int) ($productRow['total_products'] ?? 0),
    ]);
} catch (Throwable $exception) {
    sendJsonResponse(500, [
        'success' => false,
        'message' => 'Database connection error.',
    ]);
}
