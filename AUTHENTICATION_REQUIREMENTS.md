# User Authentication Thesis Project Requirements

I am writing a thesis project and need complete, secure, and well-commented source code for user authentication. Please provide the following:

## 1. Login Code

- A login page/form with email (or username) and password fields.
- Server-side login logic that validates the input, verifies the password securely, starts a user session or returns an authentication token, and displays helpful error messages without revealing sensitive account information.
- Logout functionality.

## 2. Sign-Up/Registration Code

- A sign-up page/form with full name, email, password, and confirm-password fields.
- Server-side registration logic that validates all input, prevents duplicate email addresses, hashes passwords securely (never store plain-text passwords), and creates the new user account.
- Basic password-strength validation.

## 3. SQL Database Code

- SQL to create a `users` table with suitable fields, primary key, unique email constraint, password hash field, timestamps, and any necessary indexes.
- Use prepared statements/parameterized queries in all database examples to prevent SQL injection.

## Technology Stack

Before writing the code, state the programming language, framework, database, and required packages you are using. If I do not specify a technology stack, use a simple beginner-friendly stack: HTML, CSS, JavaScript, PHP, and MySQL.

## Organization and Documentation

- Organize the answer by file name.
- For each file, provide complete runnable code in a separate code block.
- Explain briefly where to save the file and how to run it.
- Include concise security notes covering:
  - Password hashing
  - Input validation
  - SQL injection prevention
  - Session protection
  - HTTPS
- Keep the design clean and suitable for a university thesis project.
