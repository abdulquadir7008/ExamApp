<?php

declare(strict_types=1);

namespace App\DataFixtures;

use App\Entity\Exam;
use App\Entity\StudentAttempt;
use Doctrine\Bundle\FixturesBundle\Fixture;
use Doctrine\Persistence\ObjectManager;
use Symfony\Component\Uid\Uuid;

/**
 * Seeds the database with sample exams and student attempts for development/demo.
 *
 * Sample data includes:
 * - Three exams with varied configurations (including unicode titles)
 * - One completed attempt and one in-progress attempt for student_1
 */
class AppFixtures extends Fixture
{
    public function load(ObjectManager $manager): void
    {
        $exam1 = new Exam(
            id: '550e8400-e29b-41d4-a716-446655440001',
            title: 'PHP Fundamentals Assessment',
            maxAttempts: 3,
            cooldownMinutes: 30,
        );

        $exam2 = new Exam(
            id: '550e8400-e29b-41d4-a716-446655440002',
            title: 'Symfony Advanced Patterns — Módulo 2',
            maxAttempts: 5,
            cooldownMinutes: 0,
        );

        $exam3 = new Exam(
            id: '550e8400-e29b-41d4-a716-446655440003',
            title: 'React & TypeScript: 日本語テスト',
            maxAttempts: 2,
            cooldownMinutes: 60,
        );

        $manager->persist($exam1);
        $manager->persist($exam2);
        $manager->persist($exam3);
        $manager->flush();

        // Completed attempt for student_1 on exam1
        $attempt1 = new StudentAttempt(
            id: Uuid::v4()->toRfc4122(),
            exam: $exam1,
            studentId: 'student_1',
            attemptNumber: 1,
        );
        $attempt1->complete();
        $manager->persist($attempt1);

        // In-progress attempt for student_1 on exam2
        $attempt2 = new StudentAttempt(
            id: Uuid::v4()->toRfc4122(),
            exam: $exam2,
            studentId: 'student_1',
            attemptNumber: 1,
        );
        $manager->persist($attempt2);

        $manager->flush();
    }
}
