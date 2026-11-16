import { version } from '../../../../../package.json';

export const APP_VERSION: string = version;

export const versionLabel = (appVersion: string): string => `Versão ${appVersion}`;
