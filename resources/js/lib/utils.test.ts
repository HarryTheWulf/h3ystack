import { describe, expect, it } from 'vitest';
import { cn } from './utils';

describe('cn', () => {
    it('keeps independent classes and lets later utilities override earlier ones', () => {
        expect(cn('p-2 rounded-md', 'p-4')).toBe('rounded-md p-4');
    });

    it('returns an empty class when every entry is absent', () => {
        expect(cn(undefined, false, null)).toBe('');
    });
});
