-- Create databases for each service
CREATE DATABASE auth;
CREATE DATABASE portal;

-- Grant privileges (optional, postgres user has full access by default)
GRANT ALL PRIVILEGES ON DATABASE auth TO postgres;
GRANT ALL PRIVILEGES ON DATABASE portal TO postgres;
