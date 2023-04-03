/* eslint-disable */
export default {
  displayName: 'database-integration',
  preset: '../jest.preset.js',
  transform: {
    '^.+\\.[tj]s$': ['ts-jest', { tsconfig: '<rootDir>/tsconfig.spec.json' }],
  },
  moduleFileExtensions: ['ts', 'js', 'html'],
  testMatch: [
    "([A-Za-z]*.)+.integration.(spec|test).[tj]s$",
    "**/?(*.)+.integration.(spec|test).[tj]s$"
  ],
  setupFiles: ['../scripts/tests/setup-tests.ts'],
};
