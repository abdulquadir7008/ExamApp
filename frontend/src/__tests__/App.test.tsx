import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom';
import App from '../App';

// Mock the API module so tests don't make real HTTP requests
jest.mock('../api/exams', () => ({
  fetchExams: jest.fn().mockResolvedValue([
    {
      id: '550e8400-e29b-41d4-a716-446655440001',
      title: 'Test Exam',
      maxAttempts: 3,
      cooldownMinutes: 30,
      createdAt: '2024-01-01T00:00:00Z',
      updatedAt: '2024-01-01T00:00:00Z',
    },
  ]),
  createExam: jest.fn(),
  updateExam: jest.fn(),
  fetchAdminAttempts: jest.fn().mockResolvedValue([]),
  fetchStudentExamDetail: jest.fn().mockResolvedValue({
    exam: {
      id: '550e8400-e29b-41d4-a716-446655440001',
      title: 'Test Exam',
      maxAttempts: 3,
      cooldownMinutes: 30,
    },
    attemptsUsed: 0,
    attemptsRemaining: 3,
    cooldown: { active: false, availableAt: null },
  }),
  fetchMyAttempts: jest.fn().mockResolvedValue([]),
  startAttempt: jest.fn(),
  submitAttempt: jest.fn(),
}));

describe('App', () => {
  it('renders the app bar with correct title', () => {
    render(<App />);
    expect(screen.getByText('Exam Management System')).toBeInTheDocument();
  });

  it('shows Admin and Student view toggle buttons', () => {
    render(<App />);
    expect(screen.getByText('Admin')).toBeInTheDocument();
    expect(screen.getByText('Student')).toBeInTheDocument();
  });

  it('switches to student view when Student button clicked', async () => {
    render(<App />);
    fireEvent.click(screen.getByText('Student'));
    await waitFor(() => {
      expect(screen.getByText('Available Exams')).toBeInTheDocument();
    });
  });

  it('shows admin view by default with "Exam Management" heading', async () => {
    render(<App />);
    await waitFor(() => {
      expect(screen.getByText('Exam Management')).toBeInTheDocument();
    });
  });

  it('opens create exam form when "New Exam" is clicked', async () => {
    render(<App />);
    await waitFor(() => screen.getByText('New Exam'));
    fireEvent.click(screen.getByText('New Exam'));
    expect(screen.getByText('Create New Exam')).toBeInTheDocument();
  });
});
