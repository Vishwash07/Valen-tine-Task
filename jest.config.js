module.exports = {
  testEnvironment: 'jsdom',
  testMatch: ['<rootDir>/tests/**/*.test.js'],
  collectCoverageFrom: ['script.js'],
  coverageReporters: ['text', 'lcov']
};
