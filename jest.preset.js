const nxPreset = require('@nrwl/jest/preset').default;

// The Nx preset writes only an HTML report; lcov is what the Codecov upload reads.
module.exports = { ...nxPreset, coverageReporters: ['html', 'lcov'] };
