<?php

declare(strict_types=1);

namespace App\Exception;

/**
 * Thrown when a student tries to start an attempt while a cooldown is active.
 * Carries the next-available timestamp so it can be surfaced in the API response.
 */
class CooldownActiveException extends \DomainException
{
    public function __construct(
        private readonly \DateTimeImmutable $availableAt,
        string $message = '',
        int $code = 0,
        ?\Throwable $previous = null,
    ) {
        parent::__construct(
            $message ?: sprintf(
                'Cooldown active. Next attempt available at %s.',
                $availableAt->format(\DateTimeInterface::ATOM)
            ),
            $code,
            $previous,
        );
    }

    public function getAvailableAt(): \DateTimeImmutable
    {
        return $this->availableAt;
    }
}
