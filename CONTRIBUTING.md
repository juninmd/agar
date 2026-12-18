# Contributing to NEON-PHAGE

Thank you for your interest in contributing to NEON-PHAGE!

## Development Process

1.  Fork the repository.
2.  Create a new branch for your feature or bugfix.
3.  Install Node dependencies (`pnpm install`) and, optionally, Python with Playwright for browser checks.
4.  Make your changes.
5.  Run the checks: `pnpm test`, `pnpm exec eslint js`, `node check_syntax.js`, and, with `python3 -m http.server 8000` running and Playwright installed, `python3 verification/verify_game.py`.
6.  Submit a Pull Request.

## Code Style

-   **JavaScript**: Use ES6+ features. Keep functions under 100 lines.
-   **Python**: Follow PEP 8.
-   **Commits**: Use clear, descriptive commit messages.

## Testing

-   Ensure all existing verification scripts pass.
-   Add new tests if adding significant logic.
