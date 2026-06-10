# Security Guidelines

## API Key Protection
- The `NVIDIA_NIM_API_KEY` must be stored securely in the `.env` file and never committed to version control.
- Ensure `.gitignore` is properly configured to exclude `.env` files.
- The API key is only utilized on the backend. The frontend NEVER interacts with the NVIDIA API directly, preventing exposure to the client.

## Upload Validation
- The `multer` configuration explicitly checks the MIME type of incoming files (`application/pdf`).
- File sizes are strictly limited to 10MB to prevent Denial of Service (DoS) attacks via massive file uploads.
- Files that fail validation are immediately deleted from the temporary storage to prevent disk exhaustion.

## Input Sanitization & Safety
- **Cross-Site Scripting (XSS)**: Data rendered on the frontend from the LLM or file contents should be treated cautiously. React's default escaping mitigates most standard XSS vectors.
- **Path Traversal**: File processing only relies on internally generated IDs and Multer-generated secure filenames, preventing directory traversal vulnerabilities.

## Rate Limiting
- The `express-rate-limit` middleware is active on all `/api/` routes.
- Limited to 100 requests per 15 minutes per IP address to prevent brute force abuse and API spamming.

## HTTP Security Headers
- The `helmet` library is used to set secure HTTP headers, including Content Security Policy, X-XSS-Protection, and Strict-Transport-Security.

## Secure Deployment Checklist
- [ ] Ensure `NODE_ENV` is set to `production`.
- [ ] Configure a robust reverse proxy (Nginx/Apache) to handle SSL/TLS termination.
- [ ] Rotate API keys if exposed.
- [ ] Review access permissions for the `uploads/` directory on the host machine.
- [ ] Set up continuous monitoring of application logs.
