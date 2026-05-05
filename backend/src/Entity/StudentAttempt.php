<?php

declare(strict_types=1);

namespace App\Entity;

use App\Exception\InvalidAttemptStateTransitionException;
use App\Repository\StudentAttemptRepository;
use Doctrine\ORM\Mapping as ORM;

/**
 * Records a single attempt by a student on an exam.
 *
 * Business Rules:
 * - Status can only move forward: IN_PROGRESS → COMPLETED
 * - startTime is set when the attempt begins
 * - endTime is set only when the attempt is completed
 * - studentId is a plain string identifier (not linked to a user table)
 */
#[ORM\Entity(repositoryClass: StudentAttemptRepository::class)]
#[ORM\Table(name: 'student_attempts')]
class StudentAttempt
{
    #[ORM\Id]
    #[ORM\Column(type: 'string', length: 36)]
    private string $id;

    #[ORM\ManyToOne(targetEntity: Exam::class, inversedBy: 'attempts')]
    #[ORM\JoinColumn(nullable: false, onDelete: 'CASCADE')]
    private Exam $exam;

    /**
     * Student identifier (e.g. "student_1"). Not tied to an auth system.
     */
    #[ORM\Column(type: 'string', length: 100)]
    private string $studentId;

    /**
     * 1-based sequential attempt number for this student on this exam.
     */
    #[ORM\Column(type: 'integer')]
    private int $attemptNumber;

    #[ORM\Column(type: 'string', enumType: AttemptStatus::class)]
    private AttemptStatus $status;

    #[ORM\Column(type: 'datetime_immutable')]
    private \DateTimeImmutable $startTime;

    #[ORM\Column(type: 'datetime_immutable', nullable: true)]
    private ?\DateTimeImmutable $endTime = null;

    public function __construct(
        string $id,
        Exam $exam,
        string $studentId,
        int $attemptNumber,
    ) {
        $this->id = $id;
        $this->exam = $exam;
        $this->studentId = $studentId;
        $this->attemptNumber = $attemptNumber;
        $this->status = AttemptStatus::IN_PROGRESS;
        $this->startTime = new \DateTimeImmutable();
    }

    public function getId(): string
    {
        return $this->id;
    }

    public function getExam(): Exam
    {
        return $this->exam;
    }

    public function getStudentId(): string
    {
        return $this->studentId;
    }

    public function getAttemptNumber(): int
    {
        return $this->attemptNumber;
    }

    public function getStatus(): AttemptStatus
    {
        return $this->status;
    }

    public function getStartTime(): \DateTimeImmutable
    {
        return $this->startTime;
    }

    public function getEndTime(): ?\DateTimeImmutable
    {
        return $this->endTime;
    }

    /**
     * Marks this attempt as completed.
     *
     * @throws InvalidAttemptStateTransitionException if already completed
     */
    public function complete(): void
    {
        if ($this->status === AttemptStatus::COMPLETED) {
            throw new InvalidAttemptStateTransitionException(
                'Cannot complete an attempt that is already completed.'
            );
        }

        $this->status = AttemptStatus::COMPLETED;
        $this->endTime = new \DateTimeImmutable();
    }

    public function isInProgress(): bool
    {
        return $this->status === AttemptStatus::IN_PROGRESS;
    }

    public function isCompleted(): bool
    {
        return $this->status === AttemptStatus::COMPLETED;
    }
}
