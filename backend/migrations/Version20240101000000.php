<?php

declare(strict_types=1);

namespace App\Migrations;

use Doctrine\DBAL\Schema\Schema;
use Doctrine\Migrations\AbstractMigration;

/**
 * Initial schema: creates exams and student_attempts tables.
 */
final class Version20240101000000 extends AbstractMigration
{
    public function getDescription(): string
    {
        return 'Create initial exam management schema (exams + student_attempts).';
    }

    public function up(Schema $schema): void
    {
        $this->addSql('
            CREATE TABLE exams (
                id              VARCHAR(36)  NOT NULL,
                title           VARCHAR(500) NOT NULL,
                max_attempts    INT          NOT NULL,
                cooldown_minutes INT         NOT NULL,
                created_at      TIMESTAMP    NOT NULL DEFAULT NOW(),
                updated_at      TIMESTAMP    NOT NULL DEFAULT NOW(),
                PRIMARY KEY (id)
            )
        ');

        $this->addSql('
            CREATE TABLE student_attempts (
                id             VARCHAR(36)  NOT NULL,
                exam_id        VARCHAR(36)  NOT NULL REFERENCES exams(id) ON DELETE CASCADE,
                student_id     VARCHAR(100) NOT NULL,
                attempt_number INT          NOT NULL,
                status         VARCHAR(20)  NOT NULL DEFAULT \'in_progress\',
                start_time     TIMESTAMP    NOT NULL DEFAULT NOW(),
                end_time       TIMESTAMP    NULL,
                PRIMARY KEY (id)
            )
        ');

        $this->addSql('CREATE INDEX idx_attempts_student_exam ON student_attempts (student_id, exam_id)');
        $this->addSql('CREATE INDEX idx_attempts_exam ON student_attempts (exam_id)');
    }

    public function down(Schema $schema): void
    {
        $this->addSql('DROP TABLE IF EXISTS student_attempts');
        $this->addSql('DROP TABLE IF EXISTS exams');
    }
}
