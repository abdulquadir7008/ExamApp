<?php

declare(strict_types=1);

namespace App\Controller;

use Nelmio\ApiDocBundle\Render\RenderOpenApi;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\DependencyInjection\Attribute\Autowire;
use Symfony\Component\Routing\Attribute\Route;

#[Route('/docs', name: 'api_docs_')]
final class ApiDocController extends BaseController
{
    public function __construct(
        #[Autowire(service: 'nelmio_api_doc.render_docs')]
        private readonly RenderOpenApi $renderOpenApi
    ) {}

    #[Route('', name: 'ui', methods: ['GET'])]
    public function ui(Request $request): Response
    {
        return new Response(
            $this->renderOpenApi->renderFromRequest($request, RenderOpenApi::HTML, 'default'),
            Response::HTTP_OK,
            ['Content-Type' => 'text/html; charset=UTF-8']
        );
    }

    #[Route('/json', name: 'json', methods: ['GET'])]
    public function spec(Request $request): JsonResponse
    {
        return JsonResponse::fromJsonString(
            $this->renderOpenApi->renderFromRequest($request, RenderOpenApi::JSON, 'default')
        );
    }
}
