<?php

declare(strict_types=1);

namespace App\Service;

use App\Entity\StudentAttempt;
use App\Exception\AttemptNotFoundException;
use App\Exception\CooldownActiveException;
use App\Exception\ExamNotFoundException;
use App\Exception\InvalidAttemptStateTransitionException;
use App\Exception\NoAttemptsRemainingException;
use App\Repository\ExamRepository;
use App\Repository\StudentAttemptRepository;
use Doctrine\ORM\EntityManagerInterface;
use Symfony\Component\Uid\Uuid;

/**
 * Handles the attempt lifecycle for students.
 *
 * Business Rules enforced:
 * 1. Student cannot start if they have no attempts remaining.
 * 2. Student cannot start if a cooldown is active (based on last attempt start time).
 * 3. Status transitions are strictly forward: IN_PROGRESS → COMPLETED only.
 * 4. An in-progress attempt must be submitted before starting a new one.
 */
class AttemptService
{
    public function __construct(
        private readonly ExamRepository           $examRepository,
        private readonly StudentAttemptRepository $attemptRepository,
        private readonly EntityManagerInterface   $entityManager,
    ) {}

    /**
     * Starts a new attempt for a student.
     *
     * Validates:
     * - Exam exists
     * - No existing in-progress attempt
     * - Attempts remaining
     * - Cooldown has elapsed
     *
     * @throws ExamNotFoundException
     * @throws NoAttemptsRemainingException
     * @throws CooldownActiveException
     * @throws InvalidAttemptStateTransitionException
     */
    public function startAttempt(string $examId, string $studentId): StudentAttempt
    {
        $exam = $this->examRepository->find($examId);

        if ($exam === null) {
            throw new ExamNotFoundException(
                sprintf('Exam "%s" not found.', $examId)
            );
        }

        // Prevent starting a new attempt if one is already in progress
        $existing = $this->attemptRepository->findInProgressByStudentAndExam($studentId, $exam);
        if ($existing !== null) {
            throw new InvalidAttemptStateTransitionException(
                'You already have an in-progress attempt. Please submit it before starting a new one.'
            );
        }

        $totalAttempts = $this->attemptRepository->countByStudentAndExam($studentId, $exam);

        // Validate attempt count
        if ($totalAttempts >= $exam->getMaxAttempts()) {
            throw new NoAttemptsRemainingException(
                sprintf(
                    'No attempts remaining. Maximum of %d attempt(s) have been used.',
                    $exam->getMaxAttempts()
                )
            );
        }

        // Validate cooldown if configured (cooldownMinutes > 0)
        if ($exam->getCooldownMinutes() > 0 && $totalAttempts > 0) {
            $latestAttempt = $this->attemptRepository->findLatestByStudentAndExam($studentId, $exam);

            if ($latestAttempt !== null) {
                $cooldownEnd = $latestAttempt->getStartTime()->modify(
                    sprintf('+%d minutes', $exam->getCooldownMinutes())
                );

                if (new \DateTimeImmutable() < $cooldownEnd) {
                    throw new CooldownActiveException($cooldownEnd);
                }
            }
        }

        // All checks passed — create the attempt
        $attempt = new StudentAttempt(
            id: Uuid::v4()->toRfc4122(),
            exam: $exam,
            studentId: $studentId,
            attemptNumber: $totalAttempts + 1,
        );

        $this->attemptRepository->save($attempt);

        return $attempt;
    }

    /**
     * Submits (completes) an in-progress attempt.
     *
     * @throws AttemptNotFoundException
     * @throws InvalidAttemptStateTransitionException
     */
    public function submitAttempt(string $attemptId, string $studentId): StudentAttempt
    {
        $attempt = $this->attemptRepository->find($attemptId);

        if ($attempt === null || $attempt->getStudentId() !== $studentId) {
            throw new AttemptNotFoundException(
                sprintf('Attempt "%s" not found for this student.', $attemptId)
            );
        }

        // This will throw InvalidAttemptStateTransitionException if already completed
        $attempt->complete();

        $this->entityManager->flush();

        return $attempt;
    }

    /**
     * Returns all attempts for a student on a given exam.
     *
     * @return StudentAttempt[]
     * @throws ExamNotFoundException
     */
    public function getStudentAttempts(string $examId, string $studentId): array
    {
        $exam = $this->examRepository->find($examId);

        if ($exam === null) {
            throw new ExamNotFoundException(
                sprintf('Exam "%s" not found.', $examId)
            );
        }

        return $this->attemptRepository->findByStudentAndExam($studentId, $exam);
    }

    /**
     * Returns all attempts on an exam (admin view).
     *
     * @return StudentAttempt[]
     * @throws ExamNotFoundException
     */
    public function getAllAttempts(string $examId): array
    {
        $exam = $this->examRepository->find($examId);

        if ($exam === null) {
            throw new ExamNotFoundException(
                sprintf('Exam "%s" not found.', $examId)
            );
        }

        return $this->attemptRepository->findAllForExam($exam);
    }
}
