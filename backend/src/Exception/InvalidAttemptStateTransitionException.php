<?php

declare(strict_types=1);

namespace App\Exception;

/**
 * Thrown when an attempt is transitioned to an invalid state.
 * E.g. trying to complete an already-completed attempt.
 */
class InvalidAttemptStateTransitionException extends \DomainException {}
