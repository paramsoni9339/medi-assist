# Testing Documentation

This project uses a comprehensive testing strategy with multiple testing tools and approaches.

## Testing Stack

### Unit & Component Testing
- **Jest** - JavaScript testing framework
- **React Testing Library** - React component testing utilities
- **@testing-library/jest-dom** - Custom Jest matchers for DOM elements

### End-to-End Testing
- **Playwright** - Modern end-to-end testing framework
- Cross-browser testing (Chrome, Firefox, Safari)
- Mobile device testing
- Visual regression testing capabilities

## Running Tests

### Unit & Component Tests
\`\`\`bash
# Run all unit tests
npm run test

# Run tests in watch mode
npm run test:watch

# Run tests with coverage report
npm run test:coverage
\`\`\`

### End-to-End Tests
\`\`\`bash
# Run all E2E tests
npm run test:e2e

# Run E2E tests with UI mode
npm run test:e2e:ui

# Run E2E tests in headed mode (visible browser)
npm run test:e2e:headed
\`\`\`

### All Tests
\`\`\`bash
# Run both unit and E2E tests
npm run test:all
\`\`\`

## Test Structure

### Unit Tests (`__tests__/`)
- Component tests for React components
- API route tests
- Utility function tests
- Mock implementations for external dependencies

### E2E Tests (`tests/e2e/`)
- Full user journey testing
- Cross-browser compatibility
- Mobile responsiveness
- Integration testing

## Test Coverage

The project maintains a minimum coverage threshold of 70% for:
- Branches
- Functions
- Lines
- Statements

## Mocking Strategy

### External Dependencies
- **Appwrite**: Mocked database operations
- **Google AI**: Mocked AI responses
- **Next.js Router**: Mocked navigation
- **Fetch API**: Mocked HTTP requests

### Component Mocking
- Toast notifications
- Date/time utilities
- Responsive design utilities

## Best Practices

1. **Test Behavior, Not Implementation**
   - Focus on user interactions and outcomes
   - Avoid testing internal component state

2. **Use Descriptive Test Names**
   - Clearly describe what is being tested
   - Include expected behavior

3. **Arrange, Act, Assert Pattern**
   - Set up test data (Arrange)
   - Perform the action (Act)
   - Verify the result (Assert)

4. **Mock External Dependencies**
   - Isolate components under test
   - Ensure predictable test results

5. **Test Edge Cases**
   - Error conditions
   - Loading states
   - Empty states

## Continuous Integration

Tests are configured to run in CI environments with:
- Parallel test execution
- Retry logic for flaky tests
- Artifact collection (screenshots, videos)
- Coverage reporting

## Debugging Tests

### Jest Tests
- Use `--verbose` flag for detailed output
- Add `console.log` statements for debugging
- Use Jest's built-in debugger support

### Playwright Tests
- Use `--debug` flag to step through tests
- Enable `--headed` mode to see browser actions
- Use Playwright Inspector for interactive debugging
