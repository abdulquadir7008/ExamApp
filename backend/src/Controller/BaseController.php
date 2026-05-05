<?php

declare(strict_types=1);

namespace App\Controller;

use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\HttpFoundation\Response;

/**
 * Provides shared helpers for JSON response construction and input validation.
 */
abstract class BaseController extends AbstractController
{
    /**
     * Returns a standardized JSON success response.
     */
    protected function jsonSuccess(mixed $data, int $status = Response::HTTP_OK): JsonResponse
    {
        return new JsonResponse(['data' => $data, 'success' => true], $status);
    }

    /**
     * Returns a standardized JSON error response.
     */
    protected function jsonError(string $message, int $status = Response::HTTP_BAD_REQUEST, array $extra = []): JsonResponse
    {
        return new JsonResponse(
            array_merge(['error' => $message, 'success' => false], $extra),
            $status
        );
    }

    /**
     * Validates that required fields are present in the decoded request body.
     *
     * @param array<string, mixed> $body
     * @param string[] $required
     * @return string[] list of missing field names
     */
    protected function getMissingFields(array $body, array $required): array
    {
        return array_filter($required, fn(string $field) => !isset($body[$field]) && $body[$field] !== 0);
    }
}
