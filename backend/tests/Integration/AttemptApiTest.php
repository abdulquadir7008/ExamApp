<?php

declare(strict_types=1);

namespace App\Tests\Integration;

use Symfony\Bundle\FrameworkBundle\Test\WebTestCase;
use Symfony\Component\HttpFoundation\Response;

/**
 * Integration tests for the student attempt lifecycle API.
 */
class AttemptApiTest extends WebTestCase
{
    private const EXAM_ID      = '550e8400-e29b-41d4-a716-111111111111';
    private const STUDENT_ID   = 'student_integration_test';

    protected function setUp(): void
    {
        // Create a fresh exam for each test
        $client = static::createClient();
        $client->request('POST', '/api/exams', content: json_encode([
            'id'             => self::EXAM_ID,
            'title'          => 'Attempt Integration Test Exam',
            'maxAttempts'    => 2,
            'cooldownMinutes'=> 0,
        ]));
    }

    public function test_student_can_start_attempt(): void
    {
        $client = static::createClient();

        $client->request('POST', '/api/exams/' . self::EXAM_ID . '/attempts', content: json_encode([
            'studentId' => self::STUDENT_ID,
        ]));

        self::assertResponseStatusCodeSame(Response::HTTP_CREATED);

        $data = json_decode($client->getResponse()->getContent(), true);
        self::assertTrue($data['success']);
        self::assertSame('In Progress', $data['data']['status']);
        self::assertSame(1, $data['data']['attemptNumber']);
        self::assertNotEmpty($data['data']['id']);
    }

    public function test_student_can_submit_attempt(): void
    {
        $client = static::createClient();

        // Start
        $client->request('POST', '/api/exams/' . self::EXAM_ID . '/attempts', content: json_encode([
            'studentId' => self::STUDENT_ID,
        ]));
        $attempt = json_decode($client->getResponse()->getContent(), true)['data'];

        // Submit
        $client->request('PATCH', '/api/attempts/' . $attempt['id'] . '/submit', content: json_encode([
            'studentId' => self::STUDENT_ID,
        ]));

        self::assertResponseIsSuccessful();
        $submitted = json_decode($client->getResponse()->getContent(), true)['data'];
        self::assertSame('Completed', $submitted['status']);
        self::assertNotNull($submitted['endTime']);
    }

    public function test_student_cannot_exceed_max_attempts(): void
    {
        $client = static::createClient();

        // maxAttempts is 2; start and complete both
        for ($i = 0; $i < 2; $i++) {
            $client->request('POST', '/api/exams/' . self::EXAM_ID . '/attempts', content: json_encode([
                'studentId' => self::STUDENT_ID,
            ]));
            $attempt = json_decode($client->getResponse()->getContent(), true)['data'];

            $client->request('PATCH', '/api/attempts/' . $attempt['id'] . '/submit', content: json_encode([
                'studentId' => self::STUDENT_ID,
            ]));
        }

        // Third attempt should fail
        $client->request('POST', '/api/exams/' . self::EXAM_ID . '/attempts', content: json_encode([
            'studentId' => self::STUDENT_ID,
        ]));

        self::assertResponseStatusCodeSame(Response::HTTP_UNPROCESSABLE_ENTITY);
    }

    public function test_student_detail_shows_remaining_attempts(): void
    {
        $client = static::createClient();

        $client->request('GET', '/api/exams/' . self::EXAM_ID . '/student-detail?studentId=' . self::STUDENT_ID);

        self::assertResponseIsSuccessful();
        $data = json_decode($client->getResponse()->getContent(), true)['data'];
        self::assertSame(0, $data['attemptsUsed']);
        self::assertSame(2, $data['attemptsRemaining']);
    }

    public function test_submit_wrong_student_returns_404(): void
    {
        $client = static::createClient();

        // Start as student A
        $client->request('POST', '/api/exams/' . self::EXAM_ID . '/attempts', content: json_encode([
            'studentId' => self::STUDENT_ID,
        ]));
        $attempt = json_decode($client->getResponse()->getContent(), true)['data'];

        // Try to submit as student B
        $client->request('PATCH', '/api/attempts/' . $attempt['id'] . '/submit', content: json_encode([
            'studentId' => 'student_WRONG',
        ]));

        self::assertResponseStatusCodeSame(Response::HTTP_NOT_FOUND);
    }

    public function test_my_attempts_returns_student_history(): void
    {
        $client = static::createClient();

        // Start and complete one attempt
        $client->request('POST', '/api/exams/' . self::EXAM_ID . '/attempts', content: json_encode([
            'studentId' => self::STUDENT_ID,
        ]));
        $attempt = json_decode($client->getResponse()->getContent(), true)['data'];
        $client->request('PATCH', '/api/attempts/' . $attempt['id'] . '/submit', content: json_encode([
            'studentId' => self::STUDENT_ID,
        ]));

        // Check history
        $client->request('GET', '/api/exams/' . self::EXAM_ID . '/my-attempts?studentId=' . self::STUDENT_ID);

        self::assertResponseIsSuccessful();
        $history = json_decode($client->getResponse()->getContent(), true)['data'];
        self::assertCount(1, $history);
        self::assertSame('Completed', $history[0]['status']);
    }
}
