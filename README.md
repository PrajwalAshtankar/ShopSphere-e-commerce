# ShopSphere – Full-Stack E-Commerce Application

ShopSphere is a full-stack e-commerce web application developed using Java and Spring Boot. It provides separate interfaces for customers and administrators, allowing customers to browse products, manage shopping carts, and place orders while administrators manage products, categories, customers, and orders.

## Features

### Customer Module
- Customer registration and login.
- Secure authentication using JWT.
- Browse and search products.
- Filter products by category.
- View product details and stock availability.
- Add products to the shopping cart.
- Update and manage cart items.
- Checkout and place orders.
- View order history and order details.
- Manage customer profile.

### Admin Module
- Admin authentication and dashboard.
- View product and category statistics.
- Dashboard charts and inventory insights.
- Add, update, and delete products.
- Manage product categories.
- Upload and manage product images.
- View and search customers.
- Filter customers by account status.
- Block and unblock customer accounts.
- View customer details and order history.
- Manage customer orders and order statuses.

## 🛠️ Technologies Used

### Backend
![Java](https://img.shields.io/badge/Java-21-orange?logo=openjdk)
![Spring Boot](https://img.shields.io/badge/Spring%20Boot-4.1.2-brightgreen?logo=springboot)
![Spring MVC](https://img.shields.io/badge/Spring-MVC-green?logo=spring)
![Spring Security](https://img.shields.io/badge/Spring-Security-green?logo=spring)
![JWT](https://img.shields.io/badge/JWT-Authentication-purple?logo=jsonwebtokens)

### Database & ORM
![MySQL](https://img.shields.io/badge/MySQL-8.0-blue?logo=mysql)
![Hibernate](https://img.shields.io/badge/Hibernate-ORM-brown?logo=hibernate)
![Spring Data JPA](https://img.shields.io/badge/Spring%20Data-JPA-green?logo=spring)

### Frontend
![HTML5](https://img.shields.io/badge/HTML5-orange?logo=html5)
![CSS3](https://img.shields.io/badge/CSS3-blue?logo=css3)
![JavaScript](https://img.shields.io/badge/JavaScript-yellow?logo=javascript)
![Thymeleaf](https://img.shields.io/badge/Thymeleaf-green?logo=thymeleaf)
![Bootstrap](https://img.shields.io/badge/Bootstrap-5.3.3-purple?logo=bootstrap)

### Tools
![Maven](https://img.shields.io/badge/Maven-Build%20Tool-red?logo=apachemaven)
![Git](https://img.shields.io/badge/Git-Version%20Control-orange?logo=git)
![GitHub](https://img.shields.io/badge/GitHub-Repository-black?logo=github)
![Postman](https://img.shields.io/badge/Postman-API%20Testing-orange?logo=postman)
![STS](https://img.shields.io/badge/Spring%20Tool%20Suite-IDE-green)

## Project Architecture

The application follows a layered architecture:

- **Controller Layer:** Handles HTTP requests and responses.
- **Service Layer:** Implements business logic.
- **Repository Layer:** Communicates with the database using Spring Data JPA.
- **Entity Layer:** Represents database tables.
- **DTO Layer:** Transfers data between application layers and API clients.
- **Security Layer:** Handles authentication and authorization.

## Database

Database name: `shopsphere_db`

The application uses MySQL for storing application data, including users, products, categories, carts, cart items, orders, and order items.

## Getting Started

### Prerequisites

Make sure you have installed:

- Java JDK 21
- MySQL 8.x
- Spring Tool Suite (STS) or another Java IDE
- Git

### 1. Clone the repository

```bash
git clone https://github.com/PrajwalAshtankar/ShopSphere-e-commerce.git
```

### 2. Open the project

Import the cloned project into Spring Tool Suite as an existing Maven project.

### 3. Create the MySQL database

```sql
CREATE DATABASE shopsphere_db;
```

### 4. Configure application properties

Create a local `src/main/resources/application.properties` file.

Add your own database credentials and configuration:

```properties
spring.application.name=ShopSphere

spring.datasource.url=jdbc:mysql://localhost:3306/shopsphere_db
spring.datasource.username=YOUR_MYSQL_USERNAME
spring.datasource.password=YOUR_MYSQL_PASSWORD

spring.jpa.hibernate.ddl-auto=update
spring.jpa.show-sql=true
spring.jpa.properties.hibernate.format_sql=true

server.port=8080

app.jwt.secret=${JWT_SECRET}
app.jwt.expiration=86400000
```

Set the `JWT_SECRET` environment variable before running the application. Use a sufficiently long, secure secret.

**Important:** Never commit your real `application.properties`, database password, JWT secret, or uploaded product images to GitHub.

### 5. Run the application

Using the Maven wrapper:

```bash
./mvnw spring-boot:run
```

On Windows Command Prompt:

```cmd
mvnw.cmd spring-boot:run
```

Alternatively, run `ShopSphereApplication.java` from Spring Tool Suite.

### 6. Access the application

Once the application starts, open:

```text
http://localhost:8080
```

## Future Improvements

- Online payment gateway integration.
- Email notifications for order updates.
- Product reviews and ratings.
- Wishlist functionality.
- Automated testing and deployment.

## Author

**Prajwal Dharmaraj Ashtankar**

GitHub: [PrajwalAshtankar](https://github.com/PrajwalAshtankar)

Project Repository: [ShopSphere-e-commerce](https://github.com/PrajwalAshtankar/ShopSphere-e-commerce)

---

*ShopSphere – A full-stack e-commerce application built to demonstrate Java backend development, REST APIs, database management, authentication, and frontend integration.*
