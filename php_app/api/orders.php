<?php
/**
 * Customer Orders History Endpoint
 * Returns orders associated with the authenticated PHP session user.
 */

declare(strict_types=1);

require_once __DIR__ . '/../config/database.php';
require_once __DIR__ . '/../includes/session.php';

startSecureSession();

$currentUser = $_SESSION['user'] ?? null;
if (!$currentUser || empty($currentUser['id'])) {
    sendJsonResponse(401, [
        'success' => false,
        'message' => 'Please sign in to view your order history.',
    ]);
}

try {
    $pdo = getDatabaseConnection();
    $ordersStmt = $pdo->prepare(
        'SELECT id, order_number, customer_name, customer_phone, delivery_address,
                payment_method, subtotal_kes, delivery_fee_kes, total_kes, status, created_at
         FROM orders
         WHERE user_id = :user_id
         ORDER BY created_at DESC
         LIMIT 20'
    );
    $ordersStmt->execute([':user_id' => (int) $currentUser['id']]);
    $orders = $ordersStmt->fetchAll();

    sendJsonResponse(200, [
        'success' => true,
        'orders'  => $orders,
    ]);
} catch (Throwable $exception) {
    sendJsonResponse(500, [
        'success' => false,
        'message' => 'Unable to fetch order history.',
    ]);
}
