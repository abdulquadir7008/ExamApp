<?php

declare(strict_types=1);

namespace App;

use Symfony\Bundle\FrameworkBundle\Kernel\MicroKernelTrait;
use Symfony\Component\HttpKernel\Kernel as BaseKernel;

/**
 * Application kernel - entry point for Symfony framework bootstrap.
 */
class Kernel extends BaseKernel
{
    use MicroKernelTrait;
}
