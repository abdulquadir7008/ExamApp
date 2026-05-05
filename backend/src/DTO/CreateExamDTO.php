<?php

declare(strict_types=1);

namespace App\DTO;

use App\Entity\Exam;

/**
 * Input DTO for creating a new exam.
 * Validated before being passed to ExamService.
 */
final readonly class CreateExamDTO
{
    public function __construct(
        public string $id,
        public string $title,
        public int $maxAttempts,
        public int $cooldownMinutes,
    ) {}
}
