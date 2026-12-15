<?php
/**
 * Checkout & Order Placement Controller (N-Tier Business Logic Layer)
 * Validates customer delivery details and cart items via POST, computes totals
 * server-side from authoritative MySQL prices, and persists orders without
 * online payment gateway integration (Pay on Delivery).
 */

declare(strict_types=1);

require_once __DIR__ . '/../config/database.php';
require_once __DIR__ . '/../includes/session.php';

requirePostMethod();
startSecureSession();

$inputData = readPostInput();

$customerName    = trim((string) ($inputData['customer_name'] ?? ''));
$customerPhone   = trim((string) ($inputData['customer_phone'] ?? ''));
$deliveryAddress = trim((string) ($inputData['delivery_address'] ?? ''));
$deliveryNotes   = trim((string) ($inputData['delivery_notes'] ?? ''));
$cartItems       = $inputData['items'] ?? [];

$errors = [];

if (strlen($customerName) < 2) {
    $errors['customer_name'] = 'Recipient full name is required.';
}
if (!preg_match('/^[0-9+\-\s]{9,20}$/', $customerPhone)) {
    $errors['customer_phone'] = 'Valid delivery phone number is required.';
}
if (strlen($deliveryAddress) < 5) {
    $errors['delivery_address'] = 'Please enter your estate, street, or house number.';
}
if (!is_array($cartItems) || count($cartItems) === 0) {
    $errors['items'] = 'Your produce basket is empty.';
}

if (!empty($errors)) {
    sendJsonResponse(422, [
        'success' => false,
        'message' => 'Please complete all required delivery details.',
        'errors'  => $errors,
    ]);
}

try {
    $pdo = getDatabaseConnection();
    $pdo->beginTransaction();

    $selectProductStmt = $pdo->prepare(
        'SELECT id, name, price_kes, stock_qty FROM products WHERE id = :id FOR UPDATE'
    );
    $updateStockStmt = $pdo->prepare(
        'UPDATE products SET stock_qty = stock_qty - :qty WHERE id = :id'
    );

    $verifiedLineItems = [];
    $subtotalKes       = 0.0;

    foreach ($cartItems as $item) {
        $productId = (int) ($item['product_id'] ?? 0);
        $quantity  = (int) ($item['quantity'] ?? 0);

        if ($productId <= 0 || $quantity <= 0) {
            continue;
        }

        $selectProductStmt->execute([':id' => $productId]);
        $productRow = $selectProductStmt->fetch();

        if (!$productRow) {
            $pdo->rollBack();
            sendJsonResponse(404, [
                'success' => false,
                'message' => 'One of the selected produce items is no longer available.',
            ]);
        }

        $availableStock = (int) $productRow['stock_qty'];
        if ($quantity > $availableStock) {
            $pdo->rollBack();
            sendJsonResponse(409, [
                'success' => false,
                'message' => sprintf(
                    'Only %d unit(s) of %s are currently left in stock.',
                    $availableStock,
                    $productRow['name']
                ),
            ]);
        }

        $unitPriceKes = (float) $productRow['price_kes'];
        $lineTotalKes = round($unitPriceKes * $quantity, 2);
        $subtotalKes += $lineTotalKes;

        $verifiedLineItems[] = [
            'product_id'     => (int) $productRow['id'],
            'product_name'   => (string) $productRow['name'],
            'unit_price_kes' => $unitPriceKes,
            'quantity'       => $quantity,
            'line_total_kes' => $lineTotalKes,
        ];

        $updateStockStmt->execute([
            ':qty' => $quantity,
            ':id'  => $productId,
        ]);
    }

    if (empty($verifiedLineItems)) {
        $pdo->rollBack();
        sendJsonResponse(422, [
            'success' => false,
            'message' => 'No valid basket items were submitted.',
        ]);
    }

    // Free delivery for baskets of KES 1,500 and above; otherwise KES 150 flat rider fee
    $deliveryFeeKes = $subtotalKes >= 1500.00 ? 0.00 : 150.00;
    $totalKes       = round($subtotalKes + $deliveryFeeKes, 2);
    $orderNumber    = 'MM-' . strtoupper(substr(bin2hex(random_bytes(4)), 0, 6));
    $sessionUserId  = isset($_SESSION['user']['id']) ? (int) $_SESSION['user']['id'] : null;

    $insertOrderStmt = $pdo->prepare(
        'INSERT INTO orders (
            order_number, user_id, customer_name, customer_phone,
            delivery_address, delivery_notes, payment_method,
            subtotal_kes, delivery_fee_kes, total_kes, status
        ) VALUES (
            :order_number, :user_id, :customer_name, :customer_phone,
            :delivery_address, :delivery_notes, :payment_method,
            :subtotal_kes, :delivery_fee_kes, :total_kes, :status
        )'
    );

    $paymentMethodLabel = 'Pay on Delivery (Cash / Mobile at Door)';
    $insertOrderStmt->execute([
        ':order_number'     => $orderNumber,
        ':user_id'          => $sessionUserId,
        ':customer_name'    => $customerName,
        ':customer_phone'   => $customerPhone,
        ':delivery_address' => $deliveryAddress,
        ':delivery_notes'   => $deliveryNotes,
        ':payment_method'   => $paymentMethodLabel,
        ':subtotal_kes'     => $subtotalKes,
        ':delivery_fee_kes' => $deliveryFeeKes,
        ':total_kes'        => $totalKes,
        ':status'           => 'Confirmed — Preparing Fresh Basket',
    ]);

    $orderId = (int) $pdo->lastInsertId();

    $insertItemStmt = $pdo->prepare(
        'INSERT INTO order_items (
            order_id, product_id, product_name, unit_price_kes, quantity, line_total_kes
        ) VALUES (
            :order_id, :product_id, :product_name, :unit_price_kes, :quantity, :line_total_kes
        )'
    );

    foreach ($verifiedLineItems as $lineItem) {
        $insertItemStmt->execute([
            ':order_id'       => $orderId,
            ':product_id'     => $lineItem['product_id'],
            ':product_name'   => $lineItem['product_name'],
            ':unit_price_kes' => $lineItem['unit_price_kes'],
            ':quantity'       => $lineItem['quantity'],
            ':line_total_kes' => $lineItem['line_total_kes'],
        ]);
    }

    $pdo->commit();

    sendJsonResponse(201, [
        'success' => true,
        'message' => 'Order confirmed! Pay on delivery when our rider arrives.',
        'order'   => [
            'id'               => $orderId,
            'order_number'     => $orderNumber,
            'customer_name'    => $customerName,
            'customer_phone'   => $customerPhone,
            'delivery_address' => $deliveryAddress,
            'delivery_notes'   => $deliveryNotes,
            'payment_method'   => $paymentMethodLabel,
            'subtotal_kes'     => $subtotalKes,
            'delivery_fee_kes' => $deliveryFeeKes,
            'total_kes'        => $totalKes,
            'status'           => 'Confirmed — Preparing Fresh Basket',
            'items'            => $verifiedLineItems,
            'created_at'       => date('Y-m-d H:i:s'),
        ],
    ]);
} catch (Throwable $exception) {
    if (isset($pdo) && $pdo->inTransaction()) {
        $pdo->rollBack();
    }
    sendJsonResponse(500, [
        'success' => false,
        'message' => 'Could not place your order right now. Please try again.',
    ]);
}
