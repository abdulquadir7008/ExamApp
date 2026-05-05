<?php

declare(strict_types=1);

namespace App\Entity;

/**
 * Represents the lifecycle states of a student exam attempt.
 *
 * State transitions are strictly one-directional:
 *   IN_PROGRESS → COMPLETED
 *
 * An attempt cannot revert to IN_PROGRESS once completed.
 */
enum AttemptStatus: string
{
    case IN_PROGRESS = 'in_progress';
    case COMPLETED   = 'completed';

    /**
     * Returns the human-readable label for display in the UI.
     */
    public function label(): string
    {
        return match ($this) {
            self::IN_PROGRESS => 'In Progress',
            self::COMPLETED   => 'Completed',
        };
    }
}
