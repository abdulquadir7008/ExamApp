import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom';
import ExamForm from '../components/admin/ExamForm';

const mockSubmit = jest.fn().mockResolvedValue(null);

describe('ExamForm', () => {
  beforeEach(() => mockSubmit.mockClear());

  it('renders create mode with correct title', () => {
    render(<ExamForm open={true} onClose={() => {}} onSubmit={mockSubmit} />);
    expect(screen.getByText('Create New Exam')).toBeInTheDocument();
  });

  it('renders edit mode with warning message', () => {
    const exam = {
      id: '550e8400-e29b-41d4-a716-446655440001',
      title: 'Existing Exam',
      maxAttempts: 3,
      cooldownMinutes: 30,
      createdAt: '',
      updatedAt: '',
    };
    render(<ExamForm open={true} onClose={() => {}} exam={exam} onSubmit={mockSubmit} />);
    expect(screen.getByText('Edit Exam')).toBeInTheDocument();
    expect(screen.getByText(/reset all student attempt history/i)).toBeInTheDocument();
  });

  it('shows validation error when title is empty', async () => {
    render(<ExamForm open={true} onClose={() => {}} onSubmit={mockSubmit} />);
    fireEvent.click(screen.getByText('Create Exam'));
    await waitFor(() => {
      expect(screen.getByText(/Exam ID is required/i)).toBeInTheDocument();
    });
  });

  it('shows validation error for invalid maxAttempts', async () => {
    render(<ExamForm open={true} onClose={() => {}} onSubmit={mockSubmit} />);

    fireEvent.change(screen.getByLabelText(/Exam ID/i), { target: { value: '550e8400-e29b-41d4-a716-446655440099' } });
    fireEvent.change(screen.getByLabelText(/Title/i), { target: { value: 'Valid Title' } });
    fireEvent.change(screen.getByLabelText(/Max Attempts/i), { target: { value: '9999' } });
    fireEvent.change(screen.getByLabelText(/Cooldown/i), { target: { value: '0' } });

    fireEvent.click(screen.getByText('Create Exam'));

    await waitFor(() => {
      expect(screen.getByText(/Max Attempts must be 1–1000/i)).toBeInTheDocument();
    });
  });
});
