<?php

declare(strict_types=1);

namespace App\Exception;

/**
 * Thrown when a requested exam cannot be found in the database.
 */
class ExamNotFoundException extends \RuntimeException {}
