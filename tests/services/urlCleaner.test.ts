import { describe, it, expect } from 'vitest';
import { cleanUrl } from '../../services/urlCleaner';

describe('cleanUrl', () => {
  it('removes UTM parameters', async () => {
    const res = await cleanUrl('https://example.com/?utm_source=test&utm_medium=email');
    expect(res.cleanedUrl).toBe('https://example.com/');
    expect(res.parametersRemoved).toEqual(expect.arrayContaining(['utm_source','utm_medium']));
  });

  it('extracts destination from common redirect params', async () => {
    const res = await cleanUrl('https://redirect.test/?url=https%3A%2F%2Fexample.com%2Fpage%3Fq%3D1');
    // support either with or without trailing slash in host
    expect(res.cleanedUrl.includes('https://example.com/page')).toBeTruthy();
    expect(res.redirectBypassed).toBe(true);
  });
});