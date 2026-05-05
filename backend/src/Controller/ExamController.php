<?php

declare(strict_types=1);

namespace App\Controller;

use App\DTO\CreateExamDTO;
use App\DTO\UpdateExamDTO;
use App\Entity\Exam;
use App\Exception\ExamNotFoundException;
use App\Service\AttemptService;
use App\Service\ExamService;
use OpenApi\Attributes as OA;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\Routing\Attribute\Route;
use Symfony\Component\Uid\Uuid;

/**
 * Handles exam management endpoints (primarily admin-facing).
 *
 * All routes prefixed with /api/exams.
 */
#[OA\Tag(name: 'Exams')]
#[Route('/api/exams', name: 'exam_')]
class ExamController extends BaseController
{
    public function __construct(
        private readonly ExamService    $examService,
        private readonly AttemptService $attemptService,
    ) {}

    /**
     * GET /api/exams
     * List all exams (admin view).
     */
    #[OA\Get(
        path: '/api/exams',
        summary: 'List all exams',
        responses: [new OA\Response(response: 200, description: 'Exam list')]
    )]
    #[Route('', name: 'list', methods: ['GET'])]
    public function list(): JsonResponse
    {
        $exams = $this->examService->listExams();

        return $this->jsonSuccess(array_map(
            fn(Exam $exam) => $this->serializeExam($exam),
            $exams
        ));
    }

    /**
     * GET /api/exams/{id}
     * Retrieve a single exam.
     */
    #[OA\Get(
        path: '/api/exams/{id}',
        summary: 'Retrieve a single exam',
        parameters: [
            new OA\Parameter(
                name: 'id',
                in: 'path',
                required: true,
                schema: new OA\Schema(type: 'string')
            ),
        ],
        responses: [
            new OA\Response(response: 200, description: 'Exam found'),
            new OA\Response(response: 404, description: 'Exam not found'),
        ]
    )]
    #[Route('/{id}', name: 'get', methods: ['GET'])]
    public function get(string $id): JsonResponse
    {
        try {
            $exam = $this->examService->getExam($id);
            return $this->jsonSuccess($this->serializeExam($exam));
        } catch (ExamNotFoundException $e) {
            return $this->jsonError($e->getMessage(), Response::HTTP_NOT_FOUND);
        }
    }

    /**
     * POST /api/exams
     * Create a new exam.
     *
     * Request body:
     *   id           string (GUID)
     *   title        string (any language/special chars)
     *   maxAttempts  int    (1–1000)
     *   cooldownMinutes int (0–525600)
     */
    #[OA\Post(
        path: '/api/exams',
        summary: 'Create a new exam',
        requestBody: new OA\RequestBody(
            required: true,
            content: new OA\JsonContent(
                type: 'object',
                required: ['id', 'title', 'maxAttempts', 'cooldownMinutes'],
                properties: [
                    new OA\Property(property: 'id', type: 'string', format: 'uuid', example: '550e8400-e29b-41d4-a716-446655440000'),
                    new OA\Property(property: 'title', type: 'string', example: 'Cloud Native'),
                    new OA\Property(property: 'maxAttempts', type: 'integer', example: 5),
                    new OA\Property(property: 'cooldownMinutes', type: 'integer', example: 30),
                ]
            )
        ),
        responses: [
            new OA\Response(response: 201, description: 'Exam created'),
            new OA\Response(response: 422, description: 'Validation error'),
            new OA\Response(response: 409, description: 'Duplicate exam ID'),
        ]
    )]
    #[Route('', name: 'create', methods: ['POST'])]
    public function create(Request $request): JsonResponse
    {
        $body = json_decode($request->getContent(), true) ?? [];

        $validationError = $this->validateExamInput($body, isCreate: true);
        if ($validationError !== null) {
            return $this->jsonError($validationError, Response::HTTP_UNPROCESSABLE_ENTITY);
        }

        // Verify ID is a valid GUID
        if (!Uuid::isValid($body['id'])) {
            return $this->jsonError('Exam ID must be a valid GUID.', Response::HTTP_UNPROCESSABLE_ENTITY);
        }

        try {
            $exam = $this->examService->createExam(new CreateExamDTO(
                id: $body['id'],
                title: trim($body['title']),
                maxAttempts: (int) $body['maxAttempts'],
                cooldownMinutes: (int) $body['cooldownMinutes'],
            ));

            return $this->jsonSuccess($this->serializeExam($exam), Response::HTTP_CREATED);
        } catch (\Exception $e) {
            // Catch duplicate ID (unique constraint violation)
            return $this->jsonError('An exam with this ID already exists.', Response::HTTP_CONFLICT);
        }
    }

    /**
     * PUT /api/exams/{id}
     * Update an existing exam.
     *
     * ⚠️ IMPORTANT: This resets ALL student attempt history for this exam.
     */
    #[OA\Put(
        path: '/api/exams/{id}',
        summary: 'Update an existing exam',
        parameters: [
            new OA\Parameter(
                name: 'id',
                in: 'path',
                required: true,
                schema: new OA\Schema(type: 'string')
            ),
        ],
        requestBody: new OA\RequestBody(
            required: true,
            content: new OA\JsonContent(
                type: 'object',
                required: ['title', 'maxAttempts', 'cooldownMinutes'],
                properties: [
                    new OA\Property(property: 'title', type: 'string', example: 'Cloud Native Updated'),
                    new OA\Property(property: 'maxAttempts', type: 'integer', example: 4),
                    new OA\Property(property: 'cooldownMinutes', type: 'integer', example: 15),
                ]
            )
        ),
        responses: [
            new OA\Response(response: 200, description: 'Exam updated'),
            new OA\Response(response: 404, description: 'Exam not found'),
            new OA\Response(response: 422, description: 'Validation error'),
        ]
    )]
    #[Route('/{id}', name: 'update', methods: ['PUT'])]
    public function update(string $id, Request $request): JsonResponse
    {
        $body = json_decode($request->getContent(), true) ?? [];

        $validationError = $this->validateExamInput($body, isCreate: false);
        if ($validationError !== null) {
            return $this->jsonError($validationError, Response::HTTP_UNPROCESSABLE_ENTITY);
        }

        try {
            $exam = $this->examService->updateExam($id, new UpdateExamDTO(
                title: trim($body['title']),
                maxAttempts: (int) $body['maxAttempts'],
                cooldownMinutes: (int) $body['cooldownMinutes'],
            ));

            return $this->jsonSuccess($this->serializeExam($exam));
        } catch (ExamNotFoundException $e) {
            return $this->jsonError($e->getMessage(), Response::HTTP_NOT_FOUND);
        }
    }

    /**
     * DELETE /api/exams/{id}
     * Delete an existing exam and its attempt history.
     */
    #[OA\Delete(
        path: '/api/exams/{id}',
        summary: 'Delete an exam',
        parameters: [
            new OA\Parameter(
                name: 'id',
                in: 'path',
                required: true,
                schema: new OA\Schema(type: 'string')
            ),
        ],
        responses: [
            new OA\Response(response: 204, description: 'Exam deleted'),
            new OA\Response(response: 404, description: 'Exam not found'),
        ]
    )]
    #[Route('/{id}', name: 'delete', methods: ['DELETE'])]
    public function delete(string $id): JsonResponse
    {
        try {
            $this->examService->deleteExam($id);

            return new JsonResponse(null, Response::HTTP_NO_CONTENT);
        } catch (ExamNotFoundException $e) {
            return $this->jsonError($e->getMessage(), Response::HTTP_NOT_FOUND);
        }
    }

    /**
     * GET /api/exams/{id}/attempts
     * Admin view: all student attempts for a given exam.
     */
    #[OA\Get(
        path: '/api/exams/{id}/attempts',
        summary: 'List all attempts for an exam',
        parameters: [
            new OA\Parameter(
                name: 'id',
                in: 'path',
                required: true,
                schema: new OA\Schema(type: 'string')
            ),
        ],
        responses: [
            new OA\Response(response: 200, description: 'Attempt list'),
            new OA\Response(response: 404, description: 'Exam not found'),
        ]
    )]
    #[Route('/{id}/attempts', name: 'attempts_admin', methods: ['GET'])]
    public function adminAttempts(string $id): JsonResponse
    {
        try {
            $attempts = $this->attemptService->getAllAttempts($id);

            return $this->jsonSuccess(array_map(
                fn($attempt) => [
                    'id'            => $attempt->getId(),
                    'studentId'     => $attempt->getStudentId(),
                    'attemptNumber' => $attempt->getAttemptNumber(),
                    'status'        => $attempt->getStatus()->label(),
                    'startTime'     => $attempt->getStartTime()->format(\DateTimeInterface::ATOM),
                    'endTime'       => $attempt->getEndTime()?->format(\DateTimeInterface::ATOM),
                ],
                $attempts
            ));
        } catch (ExamNotFoundException $e) {
            return $this->jsonError($e->getMessage(), Response::HTTP_NOT_FOUND);
        }
    }

    /**
     * Validates common exam input fields.
     * Returns an error message string, or null if valid.
     */
    private function validateExamInput(array $body, bool $isCreate): ?string
    {
        $required = ['title', 'maxAttempts', 'cooldownMinutes'];

        if ($isCreate) {
            $required[] = 'id';
        }

        foreach ($required as $field) {
            if (!array_key_exists($field, $body) || $body[$field] === null || $body[$field] === '') {
                return sprintf('Field "%s" is required.', $field);
            }
        }

        if (empty(trim((string) $body['title']))) {
            return 'Title cannot be empty.';
        }

        $maxAttempts = filter_var($body['maxAttempts'], FILTER_VALIDATE_INT);
        if ($maxAttempts === false || $maxAttempts < 1 || $maxAttempts > 1000) {
            return 'maxAttempts must be an integer between 1 and 1000.';
        }

        $cooldown = filter_var($body['cooldownMinutes'], FILTER_VALIDATE_INT);
        if ($cooldown === false || $cooldown < 0 || $cooldown > 525600) {
            return 'cooldownMinutes must be an integer between 0 and 525600.';
        }

        return null;
    }

    /**
     * Serializes an Exam entity to a plain array for JSON output.
     *
     * @return array<string, mixed>
     */
    private function serializeExam(Exam $exam): array
    {
        return [
            'id'             => $exam->getId(),
            'title'          => $exam->getTitle(),
            'maxAttempts'    => $exam->getMaxAttempts(),
            'cooldownMinutes'=> $exam->getCooldownMinutes(),
            'createdAt'      => $exam->getCreatedAt()->format(\DateTimeInterface::ATOM),
            'updatedAt'      => $exam->getUpdatedAt()->format(\DateTimeInterface::ATOM),
        ];
    }
}
