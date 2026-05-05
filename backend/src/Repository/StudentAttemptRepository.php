<?php

declare(strict_types=1);

namespace App\Repository;

use App\Entity\AttemptStatus;
use App\Entity\Exam;
use App\Entity\StudentAttempt;
use Doctrine\Bundle\DoctrineBundle\Repository\ServiceEntityRepository;
use Doctrine\Persistence\ManagerRegistry;

/**
 * @extends ServiceEntityRepository<StudentAttempt>
 */
class StudentAttemptRepository extends ServiceEntityRepository
{
    public function __construct(ManagerRegistry $registry)
    {
        parent::__construct($registry, StudentAttempt::class);
    }

    public function save(StudentAttempt $attempt, bool $flush = true): void
    {
        $this->getEntityManager()->persist($attempt);

        if ($flush) {
            $this->getEntityManager()->flush();
        }
    }

    /**
     * Removes all attempts for a given exam (used when exam rules are updated).
     */
    public function deleteAllForExam(Exam $exam): void
    {
        $this->createQueryBuilder('a')
            ->delete()
            ->where('a.exam = :exam')
            ->setParameter('exam', $exam)
            ->getQuery()
            ->execute();
    }

    /**
     * Returns all attempts for a given student on a specific exam,
     * ordered by attempt number ascending.
     *
     * @return StudentAttempt[]
     */
    public function findByStudentAndExam(string $studentId, Exam $exam): array
    {
        return $this->createQueryBuilder('a')
            ->where('a.studentId = :studentId')
            ->andWhere('a.exam = :exam')
            ->setParameter('studentId', $studentId)
            ->setParameter('exam', $exam)
            ->orderBy('a.attemptNumber', 'ASC')
            ->getQuery()
            ->getResult();
    }

    /**
     * Returns all attempts for a specific exam (admin view),
     * ordered by start time descending.
     *
     * @return StudentAttempt[]
     */
    public function findAllForExam(Exam $exam): array
    {
        return $this->createQueryBuilder('a')
            ->where('a.exam = :exam')
            ->setParameter('exam', $exam)
            ->orderBy('a.startTime', 'DESC')
            ->getQuery()
            ->getResult();
    }

    /**
     * Counts completed + in-progress attempts (total) for a student on an exam.
     */
    public function countByStudentAndExam(string $studentId, Exam $exam): int
    {
        return (int) $this->createQueryBuilder('a')
            ->select('COUNT(a.id)')
            ->where('a.studentId = :studentId')
            ->andWhere('a.exam = :exam')
            ->setParameter('studentId', $studentId)
            ->setParameter('exam', $exam)
            ->getQuery()
            ->getSingleScalarResult();
    }

    /**
     * Returns the most recently started attempt for a student on a given exam.
     * Used to compute cooldown eligibility.
     */
    public function findLatestByStudentAndExam(string $studentId, Exam $exam): ?StudentAttempt
    {
        return $this->createQueryBuilder('a')
            ->where('a.studentId = :studentId')
            ->andWhere('a.exam = :exam')
            ->setParameter('studentId', $studentId)
            ->setParameter('exam', $exam)
            ->orderBy('a.startTime', 'DESC')
            ->setMaxResults(1)
            ->getQuery()
            ->getOneOrNullResult();
    }

    /**
     * Returns any in-progress attempt for a student on a given exam.
     */
    public function findInProgressByStudentAndExam(string $studentId, Exam $exam): ?StudentAttempt
    {
        return $this->createQueryBuilder('a')
            ->where('a.studentId = :studentId')
            ->andWhere('a.exam = :exam')
            ->andWhere('a.status = :status')
            ->setParameter('studentId', $studentId)
            ->setParameter('exam', $exam)
            ->setParameter('status', AttemptStatus::IN_PROGRESS)
            ->getQuery()
            ->getOneOrNullResult();
    }
}
