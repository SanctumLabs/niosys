/* eslint-disable */
export default {
  displayName: 'database-integration',
  preset: '../jest.preset.js',
  transform: {
    '^.+\\.[tj]s$': ['ts-jest', { tsconfig: '<rootDir>/tsconfig.spec.json' }],
  },
  moduleFileExtensions: ['ts', 'js', 'html'],
  testMatch: [
    "<rootDir>/**/?(*.)(integration.spec|integration.test).{ts,js}",
  ],
  setupFiles: ['../scripts/tests/setup-tests.ts'],
};
