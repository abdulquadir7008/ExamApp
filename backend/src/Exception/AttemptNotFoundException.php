<?php

declare(strict_types=1);

namespace App\Exception;

/**
 * Thrown when a requested student attempt cannot be found.
 */
class AttemptNotFoundException extends \RuntimeException {}
