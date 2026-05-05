<?php

declare(strict_types=1);

namespace App\Entity;

use App\Repository\ExamRepository;
use Doctrine\Common\Collections\ArrayCollection;
use Doctrine\Common\Collections\Collection;
use Doctrine\ORM\Mapping as ORM;
use Symfony\Component\Uid\Uuid;

/**
 * Represents an exam that can be taken by students.
 *
 * Business Rules:
 * - Exam ID must be a valid GUID
 * - Title supports any language / special characters
 * - maxAttempts: 1-1000
 * - cooldownMinutes: 0-525600 (up to 1 year)
 * - Updating an exam resets ALL student attempt history
 */
#[ORM\Entity(repositoryClass: ExamRepository::class)]
#[ORM\Table(name: 'exams')]
class Exam
{
    #[ORM\Id]
    #[ORM\Column(type: 'string', length: 36)]
    private string $id;

    #[ORM\Column(type: 'string', length: 500)]
    private string $title;

    /**
     * Maximum number of attempts a student can make (1–1000).
     */
    #[ORM\Column(type: 'integer')]
    private int $maxAttempts;

    /**
     * Cooldown between attempts in minutes (0–525600).
     * Zero means no cooldown is enforced.
     */
    #[ORM\Column(type: 'integer')]
    private int $cooldownMinutes;

    #[ORM\Column(type: 'datetime_immutable')]
    private \DateTimeImmutable $createdAt;

    #[ORM\Column(type: 'datetime_immutable')]
    private \DateTimeImmutable $updatedAt;

    /** @var Collection<int, StudentAttempt> */
    #[ORM\OneToMany(mappedBy: 'exam', targetEntity: StudentAttempt::class, cascade: ['remove'], orphanRemoval: true)]
    private Collection $attempts;

    public function __construct(
        string $id,
        string $title,
        int $maxAttempts,
        int $cooldownMinutes,
    ) {
        $this->id = $id;
        $this->title = $title;
        $this->maxAttempts = $maxAttempts;
        $this->cooldownMinutes = $cooldownMinutes;
        $this->createdAt = new \DateTimeImmutable();
        $this->updatedAt = new \DateTimeImmutable();
        $this->attempts = new ArrayCollection();
    }

    public function getId(): string
    {
        return $this->id;
    }

    public function getTitle(): string
    {
        return $this->title;
    }

    public function getMaxAttempts(): int
    {
        return $this->maxAttempts;
    }

    public function getCooldownMinutes(): int
    {
        return $this->cooldownMinutes;
    }

    public function getCreatedAt(): \DateTimeImmutable
    {
        return $this->createdAt;
    }

    public function getUpdatedAt(): \DateTimeImmutable
    {
        return $this->updatedAt;
    }

    /** @return Collection<int, StudentAttempt> */
    public function getAttempts(): Collection
    {
        return $this->attempts;
    }

    /**
     * Updates exam details and bumps the updatedAt timestamp.
     * Caller is responsible for resetting attempt history after calling this.
     */
    public function update(string $title, int $maxAttempts, int $cooldownMinutes): void
    {
        $this->title = $title;
        $this->maxAttempts = $maxAttempts;
        $this->cooldownMinutes = $cooldownMinutes;
        $this->updatedAt = new \DateTimeImmutable();
    }
}
