/* eslint-disable */
export default {
  displayName: 'database',
  preset: '../../../jest.preset.js',
  transform: {
    '^.+\\.[tj]s$': ['ts-jest', { tsconfig: '<rootDir>/tsconfig.spec.json' }],
  },
  moduleFileExtensions: ['ts', 'js', 'html'],
  coverageDirectory: '../../../coverage/database',
  setupFiles: ['../scripts/tests/setup-tests.ts'],
};
