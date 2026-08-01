Employee Management Web-App

i will add description once it's deployed




https://employees-api-kxz.duckdns.org/login

it's deployed check it out. I will make it simple and let AI do the readme because I don't have time now:

# Employee Management App

A full-stack employee management application built to practice authentication, authorization, JWT access tokens, refresh tokens, and role-based permissions.

## Live Demo

https://employees-api-kxz.duckdns.org

### Demo Accounts

| Role | Username | Password |
|---|---|---|
| Employee | `sales_emp3` | `hello123` |
| Manager | `sales_manager` | `hello123` |
| Admin | `admin` | `hello123` |

All employee information in the demo is fictional.

## Main Features

### Employee

- View personal dashboard
- View own profile
- View colleagues in the same department
- View own shifts
- Submit and view vacation requests
- View own payroll records

### Manager

Includes employee permissions, plus:

- View employees in their department
- View department shifts
- Create shifts for department employees
- Review vacation requests
- Approve or decline vacation requests
- View department payroll information

### Admin

- View all employees
- Create employees and user accounts
- Create and manage departments
- Assign department managers
- View and create shifts across the organization
- View and manage all vacation requests
- View organization-wide payroll information
- Access the complete admin dashboard

## Security

The main purpose of this project was to practice secure login and authorization flows.

Implemented security features include:

- JWT access tokens
- Refresh tokens
- HTTP-only refresh-token cookies
- BCrypt password hashing
- Role-based authorization
- Protected backend endpoints
- Protected frontend routes
- CSRF protection
- CORS configuration
- Secure logout and token refresh flow

## Technologies

### Backend

- Java
- Spring Boot
- Spring Security
- Spring Data JPA
- Hibernate
- Maven

### Frontend

- React
- Vite
- React Router
- TanStack Query

### Database

- PostgreSQL

### Deployment

- Hetzner Cloud
- Ubuntu
- Nginx
- systemd
- DuckDNS
- Certbot
- Let’s Encrypt

### Development Tools

- Git
- GitHub
- IntelliJ IDEA

## Project Purpose

This project was created to improve my full-stack development skills, with a primary focus on authentication, authorization, JWT access tokens, refresh tokens, application security, and role-based access control.

It also gave me practical experience with deploying a full-stack application, configuring a Linux server, setting up PostgreSQL, using Nginx as a reverse proxy, managing environment variables, configuring HTTPS, and running a Spring Boot application as a system service.

## Disclaimer

This is a portfolio demonstration project. It uses fictional employee information and is not intended for managing real company or employee data.


not bad ai.
