<?php
/**
 * Database Configuration & Connection Layer (N-Tier Data Access)
 * Project: Digital Mama Mboga E-Commerce Prototype (CIT 3304 / CIT 3301)
 *
 * Connects PHP to MySQL cleanly using PDO with prepared statement emulation
 * disabled and strict exception error handling.
 */

declare(strict_types=1);

/**
 * Establishes and returns a singleton PDO connection to the MySQL database.
 *
 * @return PDO Active MySQL PDO connection instance
 * @throws PDOException When connection fails
 */
function getDatabaseConnection(): PDO
{
    static $pdoInstance = null;

    if ($pdoInstance instanceof PDO) {
        return $pdoInstance;
    }

    // Read connection settings from environment variables or fall back to standard local XAMPP/MySQL defaults
    $dbHost = getenv('DB_HOST') ?: '127.0.0.1';
    $dbPort = getenv('DB_PORT') ?: '3306';
    $dbName = getenv('DB_NAME') ?: 'mama_mboga_db';
    $dbUser = getenv('DB_USER') ?: 'root';
    $dbPass = getenv('DB_PASS') !== false ? getenv('DB_PASS') : '';

    $dsn = sprintf(
        'mysql:host=%s;port=%s;dbname=%s;charset=utf8mb4',
        $dbHost,
        $dbPort,
        $dbName
    );

    $pdoOptions = [
        PDO::ATTR_ERRMODE            => PDO::ERRMODE_EXCEPTION,
        PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
        PDO::ATTR_EMULATE_PREPARES   => false,
    ];

    $pdoInstance = new PDO($dsn, $dbUser, $dbPass, $pdoOptions);
    return $pdoInstance;
}
