<?php

declare(strict_types=1);

namespace App\Exception;

/**
 * Thrown when a student has exhausted all allowed attempts for an exam.
 */
class NoAttemptsRemainingException extends \DomainException {}
