<?php

declare(strict_types=1);

namespace App\Tests\Unit\Service;

use App\DTO\CreateExamDTO;
use App\DTO\UpdateExamDTO;
use App\Entity\Exam;
use App\Exception\ExamNotFoundException;
use App\Repository\ExamRepository;
use App\Repository\StudentAttemptRepository;
use App\Service\ExamService;
use Doctrine\ORM\EntityManagerInterface;
use PHPUnit\Framework\MockObject\MockObject;
use PHPUnit\Framework\TestCase;

/**
 * Unit tests for ExamService business logic.
 */
class ExamServiceTest extends TestCase
{
    private ExamService $service;

    /** @var ExamRepository&MockObject */
    private ExamRepository $examRepo;

    /** @var StudentAttemptRepository&MockObject */
    private StudentAttemptRepository $attemptRepo;

    /** @var EntityManagerInterface&MockObject */
    private EntityManagerInterface $em;

    protected function setUp(): void
    {
        $this->examRepo    = $this->createMock(ExamRepository::class);
        $this->attemptRepo = $this->createMock(StudentAttemptRepository::class);
        $this->em          = $this->createMock(EntityManagerInterface::class);

        $this->service = new ExamService(
            $this->examRepo,
            $this->attemptRepo,
            $this->em,
        );
    }

    public function test_create_exam_persists_and_returns_exam(): void
    {
        $dto = new CreateExamDTO(
            id: '550e8400-e29b-41d4-a716-446655440001',
            title: 'PHP Basics',
            maxAttempts: 3,
            cooldownMinutes: 15,
        );

        $this->examRepo->expects(self::once())->method('save');

        $exam = $this->service->createExam($dto);

        self::assertInstanceOf(Exam::class, $exam);
        self::assertSame($dto->id, $exam->getId());
        self::assertSame('PHP Basics', $exam->getTitle());
        self::assertSame(3, $exam->getMaxAttempts());
        self::assertSame(15, $exam->getCooldownMinutes());
    }

    public function test_update_exam_resets_attempt_history(): void
    {
        $exam = new Exam(
            id: '550e8400-e29b-41d4-a716-446655440001',
            title: 'Old Title',
            maxAttempts: 2,
            cooldownMinutes: 10,
        );

        $this->examRepo->method('find')->willReturn($exam);

        // CRITICAL: assert that attempt history is deleted on update
        $this->attemptRepo->expects(self::once())
            ->method('deleteAllForExam')
            ->with($exam);

        $this->em->expects(self::once())->method('flush');

        $dto = new UpdateExamDTO(
            title: 'New Title',
            maxAttempts: 5,
            cooldownMinutes: 60,
        );

        $updated = $this->service->updateExam($exam->getId(), $dto);

        self::assertSame('New Title', $updated->getTitle());
        self::assertSame(5, $updated->getMaxAttempts());
        self::assertSame(60, $updated->getCooldownMinutes());
    }

    public function test_update_exam_throws_when_not_found(): void
    {
        $this->examRepo->method('find')->willReturn(null);

        $this->expectException(ExamNotFoundException::class);

        $this->service->updateExam('non-existent', new UpdateExamDTO(
            title: 'X',
            maxAttempts: 1,
            cooldownMinutes: 0,
        ));
    }

    public function test_get_exam_throws_when_not_found(): void
    {
        $this->examRepo->method('find')->willReturn(null);

        $this->expectException(ExamNotFoundException::class);
        $this->service->getExam('non-existent');
    }

    public function test_get_exam_detail_for_student_computes_remaining(): void
    {
        $exam = new Exam(
            id: '550e8400-e29b-41d4-a716-446655440001',
            title: 'Test',
            maxAttempts: 5,
            cooldownMinutes: 0,
        );

        $this->examRepo->method('find')->willReturn($exam);
        $this->attemptRepo->method('countByStudentAndExam')->willReturn(2);

        $detail = $this->service->getExamDetailForStudent($exam->getId(), 'student_1');

        self::assertSame(2, $detail->attemptsUsed);
        self::assertSame(3, $detail->attemptsRemaining);
    }
}
