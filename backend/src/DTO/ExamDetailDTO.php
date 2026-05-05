<?php

declare(strict_types=1);

namespace App\DTO;

use App\Entity\Exam;

/**
 * Read DTO combining exam data with student-specific attempt statistics.
 */
final readonly class ExamDetailDTO
{
    public function __construct(
        public Exam $exam,
        public int $attemptsUsed,
        public int $attemptsRemaining,
    ) {}
}
