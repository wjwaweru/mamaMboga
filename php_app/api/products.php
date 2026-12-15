<?php
/**
 * Dynamic Product Catalogue Controller (N-Tier Business Logic Layer)
 * Selects and serves fresh produce items dynamically from the MySQL products table.
 */

declare(strict_types=1);

require_once __DIR__ . '/../config/database.php';
require_once __DIR__ . '/../includes/session.php';

try {
    $pdo = getDatabaseConnection();

    // Check if a single product detail was requested via ?id= or ?slug=
    $productId   = isset($_GET['id']) ? (int) $_GET['id'] : 0;
    $productSlug = isset($_GET['slug']) ? trim((string) $_GET['slug']) : '';

    if ($productId > 0 || $productSlug !== '') {
        if ($productId > 0) {
            $detailStmt = $pdo->prepare('SELECT * FROM products WHERE id = :id LIMIT 1');
            $detailStmt->execute([':id' => $productId]);
        } else {
            $detailStmt = $pdo->prepare('SELECT * FROM products WHERE slug = :slug LIMIT 1');
            $detailStmt->execute([':slug' => $productSlug]);
        }

        $product = $detailStmt->fetch();
        if (!$product) {
            sendJsonResponse(404, [
                'success' => false,
                'message' => 'Produce item not found.',
            ]);
        }

        $product['id']          = (int) $product['id'];
        $product['price_kes']   = (float) $product['price_kes'];
        $product['stock_qty']   = (int) $product['stock_qty'];
        $product['is_featured'] = (bool) $product['is_featured'];

        sendJsonResponse(200, [
            'success' => true,
            'product' => $product,
        ]);
    }

    // Dynamic catalogue query with optional category, search, and featured filters
    $categoryFilter = isset($_GET['category']) ? trim((string) $_GET['category']) : '';
    $searchQuery    = isset($_GET['search']) ? trim((string) $_GET['search']) : '';
    $featuredOnly   = isset($_GET['featured']) && $_GET['featured'] === '1';

    $sqlConditions = [];
    $queryParams   = [];

    if ($categoryFilter !== '' && strtolower($categoryFilter) !== 'all') {
        $sqlConditions[]           = 'category = :category';
        $queryParams[':category']  = $categoryFilter;
    }

    if ($featuredOnly) {
        $sqlConditions[] = 'is_featured = 1';
    }

    if ($searchQuery !== '') {
        $sqlConditions[]         = '(name LIKE :search_name OR category LIKE :search_cat OR origin LIKE :search_org OR description LIKE :search_desc)';
        $wildcardTerm            = '%' . $searchQuery . '%';
        $queryParams[':search_name'] = $wildcardTerm;
        $queryParams[':search_cat']  = $wildcardTerm;
        $queryParams[':search_org']  = $wildcardTerm;
        $queryParams[':search_desc'] = $wildcardTerm;
    }

    $sql = 'SELECT * FROM products';
    if (!empty($sqlConditions)) {
        $sql .= ' WHERE ' . implode(' AND ', $sqlConditions);
    }
    $sql .= ' ORDER BY is_featured DESC, id ASC';

    $listStmt = $pdo->prepare($sql);
    $listStmt->execute($queryParams);
    $rows = $listStmt->fetchAll();

    $products = array_map(static function (array $row): array {
        $row['id']          = (int) $row['id'];
        $row['price_kes']   = (float) $row['price_kes'];
        $row['stock_qty']   = (int) $row['stock_qty'];
        $row['is_featured'] = (bool) $row['is_featured'];
        return $row;
    }, $rows);

    // Fetch distinct categories for filter controls
    $catStmt    = $pdo->query('SELECT DISTINCT category FROM products ORDER BY category ASC');
    $categories = array_map(static fn(array $r): string => (string) $r['category'], $catStmt->fetchAll());

    sendJsonResponse(200, [
        'success'    => true,
        'products'   => $products,
        'categories' => $categories,
    ]);
} catch (Throwable $exception) {
    sendJsonResponse(500, [
        'success' => false,
        'message' => 'Failed to load produce catalogue from database.',
    ]);
}
