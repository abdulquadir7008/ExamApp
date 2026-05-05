<?php

declare(strict_types=1);

namespace App\Service;

use App\DTO\CreateExamDTO;
use App\DTO\ExamDetailDTO;
use App\DTO\UpdateExamDTO;
use App\Entity\Exam;
use App\Exception\ExamNotFoundException;
use App\Repository\ExamRepository;
use App\Repository\StudentAttemptRepository;
use Doctrine\ORM\EntityManagerInterface;

/**
 * Handles all business logic related to exam creation and management.
 *
 * Responsibilities:
 * - Create / update exams
 * - Enforce the "reset history on update" rule
 * - Provide exam detail data for both admin and student views
 */
class ExamService
{
    public function __construct(
        private readonly ExamRepository           $examRepository,
        private readonly StudentAttemptRepository $attemptRepository,
        private readonly EntityManagerInterface   $entityManager,
    ) {}

    /**
     * Creates a new exam from validated input data.
     */
    public function createExam(CreateExamDTO $dto): Exam
    {
        $exam = new Exam(
            id: $dto->id,
            title: $dto->title,
            maxAttempts: $dto->maxAttempts,
            cooldownMinutes: $dto->cooldownMinutes,
        );

        $this->examRepository->save($exam);

        return $exam;
    }

    /**
     * Updates an existing exam and resets all student attempt history.
     *
     * This implements the critical business rule:
     * "When an exam is updated by an admin, all student attempt history must be reset."
     *
     * @throws ExamNotFoundException
     */
    public function updateExam(string $examId, UpdateExamDTO $dto): Exam
    {
        $exam = $this->findExamOrFail($examId);

        // Update the exam fields
        $exam->update(
            title: $dto->title,
            maxAttempts: $dto->maxAttempts,
            cooldownMinutes: $dto->cooldownMinutes,
        );

        // CRITICAL RULE: reset all student attempt history when exam rules change
        $this->attemptRepository->deleteAllForExam($exam);

        $this->entityManager->flush();

        return $exam;
    }

    /**
     * Deletes an exam and all of its attempt history.
     *
     * @throws ExamNotFoundException
     */
    public function deleteExam(string $examId): void
    {
        $exam = $this->findExamOrFail($examId);

        $this->entityManager->remove($exam);
        $this->entityManager->flush();
    }

    /**
     * Returns all exams for the admin listing.
     *
     * @return Exam[]
     */
    public function listExams(): array
    {
        return $this->examRepository->findAllOrderedByCreatedAt();
    }

    /**
     * Returns a single exam by ID.
     *
     * @throws ExamNotFoundException
     */
    public function getExam(string $examId): Exam
    {
        return $this->findExamOrFail($examId);
    }

    /**
     * Builds a rich DTO with exam details and student-specific attempt info.
     *
     * @throws ExamNotFoundException
     */
    public function getExamDetailForStudent(string $examId, string $studentId): ExamDetailDTO
    {
        $exam = $this->findExamOrFail($examId);
        $totalAttempts = $this->attemptRepository->countByStudentAndExam($studentId, $exam);
        $attemptsRemaining = max(0, $exam->getMaxAttempts() - $totalAttempts);

        return new ExamDetailDTO(
            exam: $exam,
            attemptsUsed: $totalAttempts,
            attemptsRemaining: $attemptsRemaining,
        );
    }

    /**
     * Finds an exam or throws a typed exception.
     *
     * @throws ExamNotFoundException
     */
    private function findExamOrFail(string $examId): Exam
    {
        $exam = $this->examRepository->find($examId);

        if ($exam === null) {
            throw new ExamNotFoundException(
                sprintf('Exam with ID "%s" not found.', $examId)
            );
        }

        return $exam;
    }
}
