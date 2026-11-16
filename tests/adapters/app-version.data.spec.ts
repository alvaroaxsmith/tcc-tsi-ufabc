import { describe, expect, it } from 'vitest';
import packageInfo from '../../package.json';
import { APP_VERSION, versionLabel } from '../../src/adapters/driving/web/shared/app-version.data';

describe('app version', () => {
  it('comes from the package version', () => {
    expect(APP_VERSION).toBe(packageInfo.version);
  });

  it('is a semantic version', () => {
    expect(APP_VERSION).toMatch(/^\d+\.\d+\.\d+$/);
  });

  it('reads as a version label in Portuguese', () => {
    expect(versionLabel('1.2.3')).toBe('Versão 1.2.3');
  });
});
