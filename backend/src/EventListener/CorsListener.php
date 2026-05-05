<?php

declare(strict_types=1);

namespace App\EventListener;

use Symfony\Component\EventDispatcher\Attribute\AsEventListener;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\HttpKernel\Event\RequestEvent;
use Symfony\Component\HttpKernel\Event\ResponseEvent;
use Symfony\Component\HttpKernel\KernelEvents;

/**
 * Adds CORS headers to all API responses, enabling the React frontend
 * (running on a different port) to communicate with the API.
 */
#[AsEventListener(event: KernelEvents::REQUEST, priority: 250)]
#[AsEventListener(event: KernelEvents::RESPONSE, priority: 250)]
class CorsListener
{
    private const ALLOWED_ORIGINS = ['http://localhost:3000', 'http://localhost:5173'];

    public function onKernelRequest(RequestEvent $event): void
    {
        $request = $event->getRequest();

        // Handle preflight OPTIONS requests immediately
        if ($request->getMethod() === 'OPTIONS') {
            $response = new Response('', Response::HTTP_OK);
            $this->addCorsHeaders($request, $response);
            $event->setResponse($response);
        }
    }

    public function onKernelResponse(ResponseEvent $event): void
    {
        $this->addCorsHeaders($event->getRequest(), $event->getResponse());
    }

    private function addCorsHeaders(\Symfony\Component\HttpFoundation\Request $request, Response $response): void
    {
        $origin = $request->headers->get('Origin', '');

        // Allow configured origins; fall back to wildcard in dev
        $allowedOrigin = in_array($origin, self::ALLOWED_ORIGINS, true) ? $origin : '*';

        $response->headers->set('Access-Control-Allow-Origin', $allowedOrigin);
        $response->headers->set('Access-Control-Allow-Methods', 'GET, POST, PUT, PATCH, DELETE, OPTIONS');
        $response->headers->set('Access-Control-Allow-Headers', 'Content-Type, Accept, Authorization');
        $response->headers->set('Access-Control-Max-Age', '3600');
    }
}
