import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import React from 'react';
import MonthPicker from '../MonthPicker';

describe('MonthPicker Component', () => {
    it('renders with placeholder when no value is provided', () => {
        render(<MonthPicker value="" onChange={vi.fn()} placeholder="Select a month" />);
        expect(screen.getByText('Select a month')).toBeInTheDocument();
    });

    it('renders formatted month and year when value is provided', () => {
        render(<MonthPicker value="2026-10" onChange={vi.fn()} />);
        expect(screen.getByText('October 2026')).toBeInTheDocument();
    });

    it('opens popover when clicking the trigger button', () => {
        render(<MonthPicker value="2026-10" onChange={vi.fn()} />);
        const trigger = screen.getByRole('button', { name: /october 2026/i });
        fireEvent.click(trigger);

        expect(screen.getByText('2026')).toBeInTheDocument();
        expect(screen.getByText('Jan')).toBeInTheDocument();
        expect(screen.getByText('Oct')).toBeInTheDocument();
        expect(screen.getByText('Dec')).toBeInTheDocument();
    });

    it('calls onChange when a month is clicked', () => {
        const handleChange = vi.fn();
        render(<MonthPicker value="2026-10" onChange={handleChange} />);
        
        const trigger = screen.getByRole('button', { name: /october 2026/i });
        fireEvent.click(trigger);

        const mayBtn = screen.getByRole('button', { name: /may/i });
        fireEvent.click(mayBtn);

        expect(handleChange).toHaveBeenCalledWith('2026-05');
    });

    it('navigates years with chevron buttons', () => {
        const handleChange = vi.fn();
        render(<MonthPicker value="2026-10" onChange={handleChange} />);

        const trigger = screen.getByRole('button', { name: /october 2026/i });
        fireEvent.click(trigger);

        const nextYearBtn = screen.getByLabelText('Next Year');
        fireEvent.click(nextYearBtn);

        expect(screen.getByText('2027')).toBeInTheDocument();

        const janBtn = screen.getByRole('button', { name: /jan/i });
        fireEvent.click(janBtn);

        expect(handleChange).toHaveBeenCalledWith('2027-01');
    });

    it('clears selection when clear button is clicked', () => {
        const handleChange = vi.fn();
        render(<MonthPicker value="2026-10" onChange={handleChange} />);

        const clearBtn = screen.getByTitle('Clear month filter');
        fireEvent.click(clearBtn);

        expect(handleChange).toHaveBeenCalledWith('');
    });

    it('closes popover on Escape key press', () => {
        render(<MonthPicker value="2026-10" onChange={vi.fn()} />);

        const trigger = screen.getByRole('button', { name: /october 2026/i });
        fireEvent.click(trigger);

        expect(screen.getByText('2026')).toBeInTheDocument();

        fireEvent.keyDown(document, { key: 'Escape' });

        expect(screen.queryByText('Jan')).not.toBeInTheDocument();
    });
});
