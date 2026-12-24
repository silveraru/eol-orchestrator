-- First admin and first user. Credentials come from the environment, never from this file.
-- pgcrypto's 'bf' hashes are bcrypt, readable by both bcryptjs (Node) and Spring (Java).
\getenv admin_email ADMIN_EMAIL
\getenv admin_password ADMIN_PASSWORD
\getenv user_email USER_EMAIL
\getenv user_password USER_PASSWORD

CREATE EXTENSION IF NOT EXISTS pgcrypto;

INSERT INTO users (full_name, email, password_hash) VALUES
    ('Platform Admin', LOWER(:'admin_email'), crypt(:'admin_password', gen_salt('bf', 10))),
    ('Platform User',  LOWER(:'user_email'),  crypt(:'user_password',  gen_salt('bf', 10)));

INSERT INTO user_roles (user_id, role_id)
SELECT u.user_id, r.role_id
FROM users u
JOIN roles r ON (u.email = LOWER(:'admin_email') AND r.role_name = 'ADMIN')
             OR (u.email = LOWER(:'user_email')  AND r.role_name = 'USER');
