<?php

declare(strict_types=1);

namespace App\Tests\Unit\Entity;

use App\Entity\AttemptStatus;
use App\Entity\Exam;
use App\Entity\StudentAttempt;
use App\Exception\InvalidAttemptStateTransitionException;
use PHPUnit\Framework\TestCase;

/**
 * Unit tests for StudentAttempt entity state transitions.
 */
class StudentAttemptTest extends TestCase
{
    private Exam $exam;

    protected function setUp(): void
    {
        $this->exam = new Exam(
            id: '550e8400-e29b-41d4-a716-446655440001',
            title: 'Test Exam',
            maxAttempts: 3,
            cooldownMinutes: 30,
        );
    }

    public function test_new_attempt_is_in_progress(): void
    {
        $attempt = $this->makeAttempt();

        self::assertSame(AttemptStatus::IN_PROGRESS, $attempt->getStatus());
        self::assertTrue($attempt->isInProgress());
        self::assertFalse($attempt->isCompleted());
        self::assertNull($attempt->getEndTime());
    }

    public function test_complete_sets_status_and_end_time(): void
    {
        $attempt = $this->makeAttempt();

        $before = new \DateTimeImmutable();
        $attempt->complete();
        $after = new \DateTimeImmutable();

        self::assertSame(AttemptStatus::COMPLETED, $attempt->getStatus());
        self::assertTrue($attempt->isCompleted());
        self::assertFalse($attempt->isInProgress());
        self::assertNotNull($attempt->getEndTime());
        self::assertGreaterThanOrEqual($before, $attempt->getEndTime());
        self::assertLessThanOrEqual($after, $attempt->getEndTime());
    }

    public function test_completing_already_completed_attempt_throws(): void
    {
        $attempt = $this->makeAttempt();
        $attempt->complete();

        $this->expectException(InvalidAttemptStateTransitionException::class);
        $attempt->complete();
    }

    public function test_attempt_stores_correct_metadata(): void
    {
        $attempt = new StudentAttempt(
            id: 'test-id-123',
            exam: $this->exam,
            studentId: 'student_42',
            attemptNumber: 2,
        );

        self::assertSame('test-id-123', $attempt->getId());
        self::assertSame('student_42', $attempt->getStudentId());
        self::assertSame(2, $attempt->getAttemptNumber());
        self::assertSame($this->exam, $attempt->getExam());
    }

    private function makeAttempt(): StudentAttempt
    {
        return new StudentAttempt(
            id: 'test-id-001',
            exam: $this->exam,
            studentId: 'student_1',
            attemptNumber: 1,
        );
    }
}
