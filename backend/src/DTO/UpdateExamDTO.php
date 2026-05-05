<?php

declare(strict_types=1);

namespace App\DTO;

/**
 * Input DTO for updating an existing exam.
 * Note: ID is not included as it comes from the route parameter.
 */
final readonly class UpdateExamDTO
{
    public function __construct(
        public string $title,
        public int $maxAttempts,
        public int $cooldownMinutes,
    ) {}
}
