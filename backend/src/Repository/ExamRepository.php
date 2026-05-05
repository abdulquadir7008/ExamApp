<?php

declare(strict_types=1);

namespace App\Repository;

use App\Entity\Exam;
use Doctrine\Bundle\DoctrineBundle\Repository\ServiceEntityRepository;
use Doctrine\Persistence\ManagerRegistry;

/**
 * @extends ServiceEntityRepository<Exam>
 */
class ExamRepository extends ServiceEntityRepository
{
    public function __construct(ManagerRegistry $registry)
    {
        parent::__construct($registry, Exam::class);
    }

    /**
     * Persists a new or updated Exam to the database.
     */
    public function save(Exam $exam, bool $flush = true): void
    {
        $this->getEntityManager()->persist($exam);

        if ($flush) {
            $this->getEntityManager()->flush();
        }
    }

    /**
     * Returns all exams ordered by creation date descending.
     *
     * @return Exam[]
     */
    public function findAllOrderedByCreatedAt(): array
    {
        return $this->createQueryBuilder('e')
            ->orderBy('e.createdAt', 'DESC')
            ->getQuery()
            ->getResult();
    }
}
