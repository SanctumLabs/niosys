import { getJestProjects } from '@nrwl/jest';

export default {
  projects: getJestProjects(),
  setupFiles: ['./scripts/tests/setup-tests.ts'],
  testEnvironment: 'node',
};
