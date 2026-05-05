<?php

declare(strict_types=1);

namespace App\Tests\Unit\Entity;

use App\Entity\Exam;
use PHPUnit\Framework\TestCase;

/**
 * Unit tests for the Exam entity.
 */
class ExamTest extends TestCase
{
    public function test_exam_stores_initial_values(): void
    {
        $exam = new Exam(
            id: '550e8400-e29b-41d4-a716-446655440001',
            title: 'Test Exam',
            maxAttempts: 5,
            cooldownMinutes: 15,
        );

        self::assertSame('550e8400-e29b-41d4-a716-446655440001', $exam->getId());
        self::assertSame('Test Exam', $exam->getTitle());
        self::assertSame(5, $exam->getMaxAttempts());
        self::assertSame(15, $exam->getCooldownMinutes());
    }

    public function test_update_changes_fields_and_bumps_updated_at(): void
    {
        $exam = new Exam(
            id: '550e8400-e29b-41d4-a716-446655440001',
            title: 'Old Title',
            maxAttempts: 3,
            cooldownMinutes: 10,
        );

        $originalUpdatedAt = $exam->getUpdatedAt();

        // Tiny sleep to ensure timestamp changes
        usleep(1000);

        $exam->update(
            title: 'New Title',
            maxAttempts: 10,
            cooldownMinutes: 60,
        );

        self::assertSame('New Title', $exam->getTitle());
        self::assertSame(10, $exam->getMaxAttempts());
        self::assertSame(60, $exam->getCooldownMinutes());
        self::assertGreaterThan($originalUpdatedAt, $exam->getUpdatedAt());
    }

    public function test_exam_supports_unicode_title(): void
    {
        $title = 'Exam — 日本語テスト & Módulo 2 — ñ, ü, ç';

        $exam = new Exam(
            id: '550e8400-e29b-41d4-a716-446655440001',
            title: $title,
            maxAttempts: 1,
            cooldownMinutes: 0,
        );

        self::assertSame($title, $exam->getTitle());
    }

    public function test_exam_created_at_is_immutable_datetime(): void
    {
        $exam = new Exam(
            id: '550e8400-e29b-41d4-a716-446655440001',
            title: 'Test',
            maxAttempts: 1,
            cooldownMinutes: 0,
        );

        self::assertInstanceOf(\DateTimeImmutable::class, $exam->getCreatedAt());
    }
}
