# Connect Backend

A Spring Boot REST API for a real-time chat application where users can search for others, send connection requests, and chat with accepted connections.

## Technology Stack

- **Java 21**
- **Spring Boot 3.2.1**
- **Spring Security** (JWT Authentication)
- **Spring Data JPA** (MySQL)
- **Lombok**
- **JJWT** (JSON Web Tokens)

## Prerequisites

- Java 21 or higher
- Maven 3.6+
- MySQL 8.0+ running locally

## Database Setup

1. Install and start MySQL server
2. Create the database and user:

```sql
CREATE DATABASE random_chat_db;
CREATE USER 'randomchat'@'localhost' IDENTIFIED BY 'Randomchat@1';
GRANT ALL PRIVILEGES ON random_chat_db.* TO 'randomchat'@'localhost';
FLUSH PRIVILEGES;
```

## Configuration

The application is configured in `src/main/resources/application.properties`:

- **Server Port**: 8080
- **Database**: MySQL on localhost:3306
- **JWT Expiration**: 24 hours

## Running the Application

### Using Maven Wrapper

```bash
./mvnw spring-boot:run
```

### Or on Windows

```bash
mvnw.cmd spring-boot:run
```

### Building JAR

```bash
./mvnw clean package
java -jar target/backend-0.0.1-SNAPSHOT.jar
```

## API Endpoints

### Authentication (Public)

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/signup` | Register new user |
| POST | `/api/auth/login` | Login and get JWT token |

### Users (Protected)

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/users/search?query=` | Search users by username |

### Connections (Protected)

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/connections/request` | Send connection request |
| GET | `/api/connections/requests` | Get incoming requests |
| POST | `/api/connections/respond` | Accept/Reject request |
| GET | `/api/connections/accepted` | Get accepted connections |

### Messages (Protected)

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/messages/send` | Send a message |
| GET | `/api/messages/chat/{username}` | Get chat history (paginated) |

## Authentication

All protected endpoints require a JWT token in the Authorization header:

```
Authorization: Bearer <token>
```

## Project Structure

```
src/main/java/com/randomchat/backend/
├── config/          # Security configuration
├── controller/      # REST controllers
├── dto/             # Data Transfer Objects
├── exception/       # Custom exceptions & global handler
├── model/           # JPA entities
├── repository/      # Database interfaces
├── security/        # JWT utilities & filters
└── service/         # Business logic
```

## Environment Variables (Production)

For production deployment, use environment variables:

- `DATABASE_URL` - MySQL connection URL
- `DATABASE_USERNAME` - Database username
- `DATABASE_PASSWORD` - Database password
- `JWT_SECRET` - Strong secret key (min 256 bits)
- `ALLOWED_ORIGIN` - Frontend URL for CORS

## Troubleshooting

### Database Connection Issues
- Ensure MySQL is running on port 3306
- Verify user credentials
- Check if database exists

### JWT Token Issues
- Tokens expire after 24 hours
- Ensure proper `Bearer ` prefix in Authorization header
- Check server logs for validation errors

## License

MIT License
