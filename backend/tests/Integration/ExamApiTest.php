<?php

declare(strict_types=1);

namespace App\Tests\Integration;

use Symfony\Bundle\FrameworkBundle\Test\WebTestCase;
use Symfony\Component\HttpFoundation\Response;

/**
 * Integration tests for the Exam management API.
 *
 * These tests spin up the full Symfony kernel and make real HTTP requests
 * against the API with an in-memory/test database.
 */
class ExamApiTest extends WebTestCase
{
    private const VALID_EXAM_ID = '550e8400-e29b-41d4-a716-446655440099';

    public function test_create_exam_returns_201(): void
    {
        $client = static::createClient();

        $client->request('POST', '/api/exams', content: json_encode([
            'id'             => self::VALID_EXAM_ID,
            'title'          => 'Integration Test Exam',
            'maxAttempts'    => 3,
            'cooldownMinutes'=> 15,
        ]));

        self::assertResponseStatusCodeSame(Response::HTTP_CREATED);
        $data = json_decode($client->getResponse()->getContent(), true);
        self::assertTrue($data['success']);
        self::assertSame(self::VALID_EXAM_ID, $data['data']['id']);
        self::assertSame('Integration Test Exam', $data['data']['title']);
    }

    public function test_create_exam_validates_max_attempts(): void
    {
        $client = static::createClient();

        $client->request('POST', '/api/exams', content: json_encode([
            'id'             => '550e8400-e29b-41d4-a716-446655440098',
            'title'          => 'Bad Exam',
            'maxAttempts'    => 9999, // exceeds max of 1000
            'cooldownMinutes'=> 0,
        ]));

        self::assertResponseStatusCodeSame(Response::HTTP_UNPROCESSABLE_ENTITY);
    }

    public function test_create_exam_requires_valid_guid(): void
    {
        $client = static::createClient();

        $client->request('POST', '/api/exams', content: json_encode([
            'id'             => 'not-a-guid',
            'title'          => 'Bad ID Exam',
            'maxAttempts'    => 3,
            'cooldownMinutes'=> 0,
        ]));

        self::assertResponseStatusCodeSame(Response::HTTP_UNPROCESSABLE_ENTITY);
    }

    public function test_get_exam_returns_404_for_unknown(): void
    {
        $client = static::createClient();

        $client->request('GET', '/api/exams/non-existent-id');

        self::assertResponseStatusCodeSame(Response::HTTP_NOT_FOUND);
    }

    public function test_update_exam_resets_attempts(): void
    {
        $client = static::createClient();

        // Create exam
        $client->request('POST', '/api/exams', content: json_encode([
            'id'             => '550e8400-e29b-41d4-a716-446655440097',
            'title'          => 'Original Title',
            'maxAttempts'    => 2,
            'cooldownMinutes'=> 0,
        ]));

        // Start an attempt
        $client->request('POST', '/api/exams/550e8400-e29b-41d4-a716-446655440097/attempts', content: json_encode([
            'studentId' => 'student_test',
        ]));
        self::assertResponseStatusCodeSame(Response::HTTP_CREATED);

        // Update the exam — this should reset the student's attempts
        $client->request('PUT', '/api/exams/550e8400-e29b-41d4-a716-446655440097', content: json_encode([
            'title'          => 'Updated Title',
            'maxAttempts'    => 5,
            'cooldownMinutes'=> 10,
        ]));
        self::assertResponseStatusCodeSame(Response::HTTP_OK);

        // Verify attempts were reset (should be empty now)
        $client->request('GET', '/api/exams/550e8400-e29b-41d4-a716-446655440097/attempts');
        $data = json_decode($client->getResponse()->getContent(), true);
        self::assertCount(0, $data['data']);
    }

    public function test_list_exams_returns_array(): void
    {
        $client = static::createClient();

        $client->request('GET', '/api/exams');

        self::assertResponseIsSuccessful();
        $data = json_decode($client->getResponse()->getContent(), true);
        self::assertTrue($data['success']);
        self::assertIsArray($data['data']);
    }

    public function test_delete_exam_removes_exam_and_attempts(): void
    {
        $client = static::createClient();
        $examId = '550e8400-e29b-41d4-a716-446655440095';

        $client->request('POST', '/api/exams', content: json_encode([
            'id'             => $examId,
            'title'          => 'Delete Me',
            'maxAttempts'    => 2,
            'cooldownMinutes'=> 0,
        ]));

        self::assertResponseStatusCodeSame(Response::HTTP_CREATED);

        $client->request('POST', '/api/exams/' . $examId . '/attempts', content: json_encode([
            'studentId' => 'student_delete',
        ]));
        self::assertResponseStatusCodeSame(Response::HTTP_CREATED);

        $client->request('DELETE', '/api/exams/' . $examId);
        self::assertResponseStatusCodeSame(Response::HTTP_NO_CONTENT);

        $client->request('GET', '/api/exams/' . $examId);
        self::assertResponseStatusCodeSame(Response::HTTP_NOT_FOUND);

        $client->request('GET', '/api/exams/' . $examId . '/attempts');
        self::assertResponseStatusCodeSame(Response::HTTP_NOT_FOUND);
    }

    public function test_create_exam_rejects_empty_title(): void
    {
        $client = static::createClient();

        $client->request('POST', '/api/exams', content: json_encode([
            'id'             => '550e8400-e29b-41d4-a716-446655440096',
            'title'          => '   ',
            'maxAttempts'    => 3,
            'cooldownMinutes'=> 0,
        ]));

        self::assertResponseStatusCodeSame(Response::HTTP_UNPROCESSABLE_ENTITY);
    }
}
