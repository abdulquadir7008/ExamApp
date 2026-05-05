import { APIRequestContext, expect, test } from '@playwright/test';
import { randomUUID } from 'crypto';

const API_BASE_URL = process.env.PLAYWRIGHT_API_BASE_URL ?? 'http://127.0.0.1:8080';

async function createExam(request: APIRequestContext, title: string) {
  const examId = randomUUID();

  const response = await request.post(`${API_BASE_URL}/api/exams`, {
    data: {
      id: examId,
      title,
      maxAttempts: 2,
      cooldownMinutes: 0,
    },
  });

  expect(response.status(), 'exam seed request should succeed').toBe(201);
  return examId;
}

async function deleteExam(request: APIRequestContext, examId: string) {
  const response = await request.delete(`${API_BASE_URL}/api/exams/${examId}`);

  if (response.status() !== 204 && response.status() !== 404) {
    throw new Error(`Unexpected delete status for ${examId}: ${response.status()}`);
  }
}

test('admin can open an exam and see attempt history', async ({ page, request }) => {
  let examId: string | null = null;

  try {
    examId = await createExam(request, `Playwright Admin Exam ${Date.now()}`);

    await page.goto('/');

    await expect(page.getByText('Exam Management')).toBeVisible();
    const accordion = page.getByTestId(`admin-exam-accordion-${examId}`);
    await accordion.getByTestId(`admin-exam-summary-${examId}`).click();

    await expect(accordion.getByText('Student Attempt History')).toBeVisible();
    await expect(page.getByText(examId)).toBeVisible();
  } finally {
    if (examId) {
      await deleteExam(request, examId);
    }
  }
});

test('student can start and submit an attempt', async ({ page, request }) => {
  const examTitle = `Playwright Student Exam ${Date.now()}`;
  let examId: string | null = null;

  try {
    examId = await createExam(request, examTitle);

    await page.goto('/');
    await page.getByTestId('role-switch-student').click();

    await expect(page.getByText('Available Exams')).toBeVisible();
    await page.getByTestId('student-preset-student_2').click();
    await expect(page.getByTestId('student-id-input')).toHaveValue('student_2');

    await page.getByTestId(`student-exam-card-action-${examId}`).click();

    await expect(page.getByText(examTitle)).toBeVisible();
    await Promise.all([
      page.waitForResponse(response =>
        response.request().method() === 'POST'
        && response.url().includes(`/api/exams/${examId}/attempts`)
        && response.status() === 201
      ),
      page.getByTestId('start-attempt-button').click(),
    ]);

    await expect(page.getByTestId('submit-attempt-button')).toBeVisible({ timeout: 15000 });

    const attemptsResponse = await request.get(`${API_BASE_URL}/api/exams/${examId}/my-attempts?studentId=student_2`);
    expect(attemptsResponse.status(), 'attempt lookup should succeed').toBe(200);
    const attempts = await attemptsResponse.json();
    const inProgressAttempt = attempts.data.find((attempt: { status: string }) => attempt.status === 'In Progress');
    expect(inProgressAttempt, 'an in-progress attempt should exist after starting').toBeTruthy();

    const submitResponse = await request.patch(`${API_BASE_URL}/api/attempts/${inProgressAttempt.id}/submit`, {
      data: { studentId: 'student_2' },
    });
    expect(submitResponse.status(), 'submit request should succeed').toBe(200);

    await page.goto('/');
    await page.getByTestId('role-switch-student').click();
    await page.getByTestId('student-preset-student_2').click();
    await page.getByTestId(`student-exam-card-action-${examId}`).click();
    await expect(page.getByText('Completed').first()).toBeVisible();
  } finally {
    if (examId) {
      await deleteExam(request, examId);
    }
  }
});
