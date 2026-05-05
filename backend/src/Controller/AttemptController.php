<?php

declare(strict_types=1);

namespace App\Controller;

use App\Exception\AttemptNotFoundException;
use App\Exception\CooldownActiveException;
use App\Exception\ExamNotFoundException;
use App\Exception\InvalidAttemptStateTransitionException;
use App\Exception\NoAttemptsRemainingException;
use App\Service\AttemptService;
use App\Service\ExamService;
use OpenApi\Attributes as OA;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\Routing\Attribute\Route;

/**
 * Handles student-facing attempt operations.
 *
 * Student identity is passed as a query parameter (studentId) for simplicity,
 * as this system does not implement authentication.
 */
#[OA\Tag(name: 'Attempts')]
#[Route('/api', name: 'attempt_')]
class AttemptController extends BaseController
{
    public function __construct(
        private readonly AttemptService $attemptService,
        private readonly ExamService    $examService,
    ) {}

    /**
     * GET /api/exams/{examId}/student-detail?studentId=xxx
     *
     * Returns exam details enriched with student-specific attempt stats,
     * including cooldown information if applicable.
     */
    #[OA\Get(
        path: '/api/exams/{examId}/student-detail',
        summary: 'Get student-specific exam detail',
        parameters: [
            new OA\Parameter(
                name: 'examId',
                in: 'path',
                required: true,
                schema: new OA\Schema(type: 'string')
            ),
            new OA\Parameter(
                name: 'studentId',
                in: 'query',
                required: true,
                schema: new OA\Schema(type: 'string')
            ),
        ],
        responses: [
            new OA\Response(response: 200, description: 'Student exam detail'),
            new OA\Response(response: 400, description: 'Missing studentId'),
            new OA\Response(response: 404, description: 'Exam not found'),
        ]
    )]
    #[Route('/exams/{examId}/student-detail', name: 'student_detail', methods: ['GET'])]
    public function studentDetail(string $examId, Request $request): JsonResponse
    {
        $studentId = $request->query->get('studentId', '');

        if (empty($studentId)) {
            return $this->jsonError('studentId query parameter is required.', Response::HTTP_BAD_REQUEST);
        }

        try {
            $detail = $this->examService->getExamDetailForStudent($examId, $studentId);
            $attempts = $this->attemptService->getStudentAttempts($examId, $studentId);

            // Compute cooldown information for the frontend
            $cooldownInfo = $this->buildCooldownInfo($detail->exam, $studentId, $attempts);

            return $this->jsonSuccess([
                'exam' => [
                    'id'             => $detail->exam->getId(),
                    'title'          => $detail->exam->getTitle(),
                    'maxAttempts'    => $detail->exam->getMaxAttempts(),
                    'cooldownMinutes'=> $detail->exam->getCooldownMinutes(),
                ],
                'attemptsUsed'      => $detail->attemptsUsed,
                'attemptsRemaining' => $detail->attemptsRemaining,
                'cooldown'          => $cooldownInfo,
            ]);
        } catch (ExamNotFoundException $e) {
            return $this->jsonError($e->getMessage(), Response::HTTP_NOT_FOUND);
        }
    }

    /**
     * GET /api/exams/{examId}/my-attempts?studentId=xxx
     *
     * Returns the student's own attempts for a given exam.
     */
    #[OA\Get(
        path: '/api/exams/{examId}/my-attempts',
        summary: 'List a student\'s attempts for an exam',
        parameters: [
            new OA\Parameter(
                name: 'examId',
                in: 'path',
                required: true,
                schema: new OA\Schema(type: 'string')
            ),
            new OA\Parameter(
                name: 'studentId',
                in: 'query',
                required: true,
                schema: new OA\Schema(type: 'string')
            ),
        ],
        responses: [
            new OA\Response(response: 200, description: 'Student attempts'),
            new OA\Response(response: 400, description: 'Missing studentId'),
            new OA\Response(response: 404, description: 'Exam not found'),
        ]
    )]
    #[Route('/exams/{examId}/my-attempts', name: 'my_attempts', methods: ['GET'])]
    public function myAttempts(string $examId, Request $request): JsonResponse
    {
        $studentId = $request->query->get('studentId', '');

        if (empty($studentId)) {
            return $this->jsonError('studentId query parameter is required.', Response::HTTP_BAD_REQUEST);
        }

        try {
            $attempts = $this->attemptService->getStudentAttempts($examId, $studentId);

            return $this->jsonSuccess(array_map(
                fn($a) => [
                    'id'            => $a->getId(),
                    'attemptNumber' => $a->getAttemptNumber(),
                    'status'        => $a->getStatus()->label(),
                    'startTime'     => $a->getStartTime()->format(\DateTimeInterface::ATOM),
                    'endTime'       => $a->getEndTime()?->format(\DateTimeInterface::ATOM),
                ],
                $attempts
            ));
        } catch (ExamNotFoundException $e) {
            return $this->jsonError($e->getMessage(), Response::HTTP_NOT_FOUND);
        }
    }

    /**
     * POST /api/exams/{examId}/attempts
     *
     * Starts a new attempt for a student.
     *
     * Request body: { "studentId": "student_1" }
     */
    #[OA\Post(
        path: '/api/exams/{examId}/attempts',
        summary: 'Start a new attempt',
        parameters: [
            new OA\Parameter(
                name: 'examId',
                in: 'path',
                required: true,
                schema: new OA\Schema(type: 'string')
            ),
        ],
        requestBody: new OA\RequestBody(
            required: true,
            content: new OA\JsonContent(
                type: 'object',
                required: ['studentId'],
                properties: [
                    new OA\Property(property: 'studentId', type: 'string', example: 'student_1'),
                ]
            )
        ),
        responses: [
            new OA\Response(response: 201, description: 'Attempt started'),
            new OA\Response(response: 400, description: 'Missing studentId'),
            new OA\Response(response: 404, description: 'Exam not found'),
            new OA\Response(response: 422, description: 'Attempt cannot be started'),
        ]
    )]
    #[Route('/exams/{examId}/attempts', name: 'start', methods: ['POST'])]
    public function start(string $examId, Request $request): JsonResponse
    {
        $body = json_decode($request->getContent(), true) ?? [];
        $studentId = $body['studentId'] ?? '';

        if (empty($studentId)) {
            return $this->jsonError('studentId is required.', Response::HTTP_BAD_REQUEST);
        }

        try {
            $attempt = $this->attemptService->startAttempt($examId, $studentId);

            return $this->jsonSuccess([
                'id'            => $attempt->getId(),
                'attemptNumber' => $attempt->getAttemptNumber(),
                'status'        => $attempt->getStatus()->label(),
                'startTime'     => $attempt->getStartTime()->format(\DateTimeInterface::ATOM),
                'endTime'       => null,
            ], Response::HTTP_CREATED);
        } catch (ExamNotFoundException $e) {
            return $this->jsonError($e->getMessage(), Response::HTTP_NOT_FOUND);
        } catch (NoAttemptsRemainingException $e) {
            return $this->jsonError($e->getMessage(), Response::HTTP_UNPROCESSABLE_ENTITY);
        } catch (CooldownActiveException $e) {
            return $this->jsonError(
                $e->getMessage(),
                Response::HTTP_UNPROCESSABLE_ENTITY,
                ['availableAt' => $e->getAvailableAt()->format(\DateTimeInterface::ATOM)]
            );
        } catch (InvalidAttemptStateTransitionException $e) {
            return $this->jsonError($e->getMessage(), Response::HTTP_UNPROCESSABLE_ENTITY);
        }
    }

    /**
     * PATCH /api/attempts/{attemptId}/submit
     *
     * Marks an in-progress attempt as completed.
     *
     * Request body: { "studentId": "student_1" }
     */
    #[OA\Patch(
        path: '/api/attempts/{attemptId}/submit',
        summary: 'Submit an attempt',
        parameters: [
            new OA\Parameter(
                name: 'attemptId',
                in: 'path',
                required: true,
                schema: new OA\Schema(type: 'string')
            ),
        ],
        requestBody: new OA\RequestBody(
            required: true,
            content: new OA\JsonContent(
                type: 'object',
                required: ['studentId'],
                properties: [
                    new OA\Property(property: 'studentId', type: 'string', example: 'student_1'),
                ]
            )
        ),
        responses: [
            new OA\Response(response: 200, description: 'Attempt submitted'),
            new OA\Response(response: 400, description: 'Missing studentId'),
            new OA\Response(response: 404, description: 'Attempt not found'),
            new OA\Response(response: 422, description: 'Invalid state transition'),
        ]
    )]
    #[Route('/attempts/{attemptId}/submit', name: 'submit', methods: ['PATCH'])]
    public function submit(string $attemptId, Request $request): JsonResponse
    {
        $body = json_decode($request->getContent(), true) ?? [];
        $studentId = $body['studentId'] ?? '';

        if (empty($studentId)) {
            return $this->jsonError('studentId is required.', Response::HTTP_BAD_REQUEST);
        }

        try {
            $attempt = $this->attemptService->submitAttempt($attemptId, $studentId);

            return $this->jsonSuccess([
                'id'            => $attempt->getId(),
                'attemptNumber' => $attempt->getAttemptNumber(),
                'status'        => $attempt->getStatus()->label(),
                'startTime'     => $attempt->getStartTime()->format(\DateTimeInterface::ATOM),
                'endTime'       => $attempt->getEndTime()?->format(\DateTimeInterface::ATOM),
            ]);
        } catch (AttemptNotFoundException $e) {
            return $this->jsonError($e->getMessage(), Response::HTTP_NOT_FOUND);
        } catch (InvalidAttemptStateTransitionException $e) {
            return $this->jsonError($e->getMessage(), Response::HTTP_UNPROCESSABLE_ENTITY);
        }
    }

    /**
     * Computes cooldown metadata for the student detail endpoint.
     * Determines if the cooldown window is active and when it expires.
     *
     * @param \App\Entity\Exam $exam
     * @param \App\Entity\StudentAttempt[] $attempts
     * @return array{active: bool, availableAt: string|null}
     */
    private function buildCooldownInfo(\App\Entity\Exam $exam, string $studentId, array $attempts): array
    {
        // No cooldown configured
        if ($exam->getCooldownMinutes() === 0 || count($attempts) === 0) {
            return ['active' => false, 'availableAt' => null];
        }

        // Find the latest attempt by start time
        $latest = end($attempts);
        usort($attempts, fn($a, $b) => $b->getStartTime() <=> $a->getStartTime());
        $latest = $attempts[0];

        $cooldownEnd = $latest->getStartTime()->modify(
            sprintf('+%d minutes', $exam->getCooldownMinutes())
        );

        $now = new \DateTimeImmutable();

        if ($now < $cooldownEnd) {
            return [
                'active'      => true,
                'availableAt' => $cooldownEnd->format(\DateTimeInterface::ATOM),
            ];
        }

        return ['active' => false, 'availableAt' => null];
    }
}
