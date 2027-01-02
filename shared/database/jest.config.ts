/* eslint-disable */
export default {
  displayName: 'database',
  preset: '../../jest.preset.js',
  transform: {
    '^.+\\.[tj]s$': ['ts-jest', { tsconfig: '<rootDir>/tsconfig.spec.json' }],
  },
  moduleFileExtensions: ['ts', 'js', 'html'],
  testPathIgnorePatterns: [
    "/node_modules/",
    ".(integration.spec|integration.test).[tj]s"
  ],
  setupFiles: ['../../scripts/tests/setup-tests.ts'],
  coverageDirectory: '../../coverage/shared/database',
};
