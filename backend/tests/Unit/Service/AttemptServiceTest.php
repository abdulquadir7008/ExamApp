<?php

declare(strict_types=1);

namespace App\Tests\Unit\Service;

use App\Entity\AttemptStatus;
use App\Entity\Exam;
use App\Entity\StudentAttempt;
use App\Exception\CooldownActiveException;
use App\Exception\ExamNotFoundException;
use App\Exception\InvalidAttemptStateTransitionException;
use App\Exception\NoAttemptsRemainingException;
use App\Repository\ExamRepository;
use App\Repository\StudentAttemptRepository;
use App\Service\AttemptService;
use Doctrine\ORM\EntityManagerInterface;
use PHPUnit\Framework\MockObject\MockObject;
use PHPUnit\Framework\TestCase;

/**
 * Unit tests for AttemptService business logic.
 *
 * These tests use mock repositories to isolate service logic from the database.
 */
class AttemptServiceTest extends TestCase
{
    private AttemptService $service;

    /** @var ExamRepository&MockObject */
    private ExamRepository $examRepo;

    /** @var StudentAttemptRepository&MockObject */
    private StudentAttemptRepository $attemptRepo;

    /** @var EntityManagerInterface&MockObject */
    private EntityManagerInterface $em;

    private Exam $exam;

    protected function setUp(): void
    {
        $this->examRepo    = $this->createMock(ExamRepository::class);
        $this->attemptRepo = $this->createMock(StudentAttemptRepository::class);
        $this->em          = $this->createMock(EntityManagerInterface::class);

        $this->service = new AttemptService(
            $this->examRepo,
            $this->attemptRepo,
            $this->em,
        );

        $this->exam = new Exam(
            id: '550e8400-e29b-41d4-a716-446655440001',
            title: 'Test Exam',
            maxAttempts: 3,
            cooldownMinutes: 30,
        );
    }

    public function test_start_attempt_throws_when_exam_not_found(): void
    {
        $this->examRepo->method('find')->willReturn(null);

        $this->expectException(ExamNotFoundException::class);
        $this->service->startAttempt('non-existent-id', 'student_1');
    }

    public function test_start_attempt_throws_when_no_attempts_remaining(): void
    {
        $this->examRepo->method('find')->willReturn($this->exam);
        $this->attemptRepo->method('findInProgressByStudentAndExam')->willReturn(null);
        // Max attempts is 3; simulate 3 already used
        $this->attemptRepo->method('countByStudentAndExam')->willReturn(3);

        $this->expectException(NoAttemptsRemainingException::class);
        $this->service->startAttempt($this->exam->getId(), 'student_1');
    }

    public function test_start_attempt_throws_when_cooldown_active(): void
    {
        $this->examRepo->method('find')->willReturn($this->exam);
        $this->attemptRepo->method('findInProgressByStudentAndExam')->willReturn(null);
        $this->attemptRepo->method('countByStudentAndExam')->willReturn(1);

        // Create a "recent" attempt whose cooldown has not expired
        $recentAttempt = new StudentAttempt(
            id: 'attempt-id-1',
            exam: $this->exam,
            studentId: 'student_1',
            attemptNumber: 1,
        );

        $this->attemptRepo->method('findLatestByStudentAndExam')->willReturn($recentAttempt);

        $this->expectException(CooldownActiveException::class);
        $this->service->startAttempt($this->exam->getId(), 'student_1');
    }

    public function test_start_attempt_succeeds_with_no_previous_attempts(): void
    {
        $examNoCooldown = new Exam(
            id: '550e8400-e29b-41d4-a716-446655440002',
            title: 'No Cooldown Exam',
            maxAttempts: 5,
            cooldownMinutes: 0,
        );

        $this->examRepo->method('find')->willReturn($examNoCooldown);
        $this->attemptRepo->method('findInProgressByStudentAndExam')->willReturn(null);
        $this->attemptRepo->method('countByStudentAndExam')->willReturn(0);
        $this->attemptRepo->expects(self::once())->method('save');

        $attempt = $this->service->startAttempt($examNoCooldown->getId(), 'student_1');

        self::assertInstanceOf(StudentAttempt::class, $attempt);
        self::assertSame(AttemptStatus::IN_PROGRESS, $attempt->getStatus());
        self::assertSame(1, $attempt->getAttemptNumber());
    }

    public function test_start_attempt_blocked_if_already_in_progress(): void
    {
        $existingAttempt = new StudentAttempt(
            id: 'existing-attempt',
            exam: $this->exam,
            studentId: 'student_1',
            attemptNumber: 1,
        );

        $this->examRepo->method('find')->willReturn($this->exam);
        $this->attemptRepo->method('findInProgressByStudentAndExam')->willReturn($existingAttempt);

        $this->expectException(InvalidAttemptStateTransitionException::class);
        $this->service->startAttempt($this->exam->getId(), 'student_1');
    }

    public function test_submit_attempt_marks_as_completed(): void
    {
        $attempt = new StudentAttempt(
            id: 'attempt-id-submit',
            exam: $this->exam,
            studentId: 'student_1',
            attemptNumber: 1,
        );

        $this->attemptRepo->method('find')->willReturn($attempt);
        $this->em->expects(self::once())->method('flush');

        $result = $this->service->submitAttempt('attempt-id-submit', 'student_1');

        self::assertSame(AttemptStatus::COMPLETED, $result->getStatus());
        self::assertNotNull($result->getEndTime());
    }

    public function test_submit_attempt_throws_when_wrong_student(): void
    {
        $attempt = new StudentAttempt(
            id: 'attempt-id',
            exam: $this->exam,
            studentId: 'student_1',
            attemptNumber: 1,
        );

        $this->attemptRepo->method('find')->willReturn($attempt);

        $this->expectException(\App\Exception\AttemptNotFoundException::class);
        $this->service->submitAttempt('attempt-id', 'student_WRONG');
    }

    public function test_cooldown_passes_after_window_expires(): void
    {
        // Exam with 1 minute cooldown
        $exam = new Exam(
            id: '550e8400-e29b-41d4-a716-446655440003',
            title: 'Short Cooldown Exam',
            maxAttempts: 5,
            cooldownMinutes: 1,
        );

        // Use reflection to set a startTime 2 minutes in the past
        $oldAttempt = new StudentAttempt(
            id: 'old-attempt',
            exam: $exam,
            studentId: 'student_1',
            attemptNumber: 1,
        );

        $reflection = new \ReflectionClass($oldAttempt);
        $prop = $reflection->getProperty('startTime');
        $prop->setAccessible(true);
        $prop->setValue($oldAttempt, new \DateTimeImmutable('-2 minutes'));

        $this->examRepo->method('find')->willReturn($exam);
        $this->attemptRepo->method('findInProgressByStudentAndExam')->willReturn(null);
        $this->attemptRepo->method('countByStudentAndExam')->willReturn(1);
        $this->attemptRepo->method('findLatestByStudentAndExam')->willReturn($oldAttempt);
        $this->attemptRepo->expects(self::once())->method('save');

        // Should NOT throw — cooldown has passed
        $attempt = $this->service->startAttempt($exam->getId(), 'student_1');
        self::assertInstanceOf(StudentAttempt::class, $attempt);
    }
}
