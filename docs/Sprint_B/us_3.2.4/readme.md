# US 3.2.4 Role-Based Access Control (RBAC)

## 1. Context

- As a System User, I want the system to restrict access to actions and features based on my role, so that I cannot perform unauthorized operations.

### 1.1 List of issues
US3.2.4 Analysis: #99

---

## 2. Requirements

**US 3.2.4** – As a System User, I want the system to restrict access to actions and features based on my role, so that I cannot perform unauthorized operations.

### 2.1 Customer specifications and clarifications

*From the specifications document:*

> Each REST API route must enforce role-based access control (RBAC) and/or attribute-based access control (ABAC) as needed to enforce the applicable business rules.
> Unauthorized requests must return proper HTTP status codes (e.g., 403 Forbidden).
> Logs must record unauthorized attempts for security auditing and compliance.
> Front-end routes must check for the user's authorization before rendering pages.
> Direct URL access to unauthorized pages must be prevented at the route level.
> A default "Access Denied" or "Not Authorized" page must be shown when access is denied.
> The system must support different user roles: Admin, Port Officer, Shipping Representative, and Logistics Operator.
> JWT tokens must contain role information for stateless authorization.

### 2.2 Acceptance Criteria:

**Backend Requirements:**
- US3.2.4.1 Each REST API route must enforce RBAC/ABAC to enforce business rules.
- US3.2.4.2 Unauthorized requests must return HTTP 403 (Forbidden) with clear error messages.
- US3.2.4.3 All unauthorized access attempts must be logged with timestamp, user, role, and requested resource.

**Frontend Requirements:**
- US3.2.4.4 Front-end routes must check user authorization before rendering pages.
- US3.2.4.5 Direct URL access to unauthorized pages must be prevented using route guards.
- US3.2.4.6 A default "Access Denied" page must be displayed when access is denied.

### 2.3 Dependencies/References:

- **US3.2.1** - User authentication system (JWT tokens required for RBAC).
- **US2.2.x** - All feature endpoints that require role-based protection.

### 2.4 Input and Output Data

**Input data:**

*From JWT Token:*
- User ID (claim: "sub")
- User Email (claim: "email")
- User Role (claim: "role")
- Token Expiration (claim: "exp")

*From HTTP Request:*
- Authorization Header: "Bearer {token}"
- Request URL (endpoint being accessed)
- HTTP Method (GET, POST, PUT, DELETE)

**Output Data:**

*Success Response:*
- HTTP 200: Authorized access, normal endpoint response
- Logged access with user info and timestamp

*Error Responses:*
- HTTP 401: Missing or invalid JWT token
  - Error message: "Unauthorized: Authentication required"
- HTTP 403: Valid token but insufficient permissions
  - Error message: "Forbidden: Insufficient permissions for role {role}"
  - Logged unauthorized attempt with user details

### 2.5 System Sequence Diagram (SSD)

![System Sequence Diagram](svg/SSD.svg)

---

## 3. Analysis

To implement role-based access control, the following must be considered:

### 3.1 Backend Authorization
- **JWT Token Validation**: Middleware must extract and validate JWT tokens from the Authorization header.
- **Role Extraction**: Extract role claims from validated tokens.
- **Authorization Attributes**: Custom attributes (e.g., `[RoleRequirement(Roles.Admin)]`) must be applied to controllers/actions.
- **Authorization Filters**: Action filters must check user roles against required roles before allowing access.
- **HTTP Status Codes**:
  - 401 (Unauthorized): No token or invalid/expired token
  - 403 (Forbidden): Valid token but insufficient role permissions
- **Security Logging**: Log all unauthorized access attempts including user ID, role, timestamp, requested resource, and IP address.

### 3.2 Frontend Authorization
- **Route Guards**: `RoleGuard` must check user roles before allowing route activation.
- **HTTP Interceptors**: 
  - `AuthHeaderInterceptor`: Inject JWT token into all outgoing requests
  - `ErrorInterceptor`: Handle 401/403 responses with appropriate redirects
- **Access Denied Page**: Display user-friendly message when access is denied.
- **Role-Based Menus**: Control Panel and navigation menus must only show features available to the user's role.
- **Token Storage**: JWT tokens stored in localStorage with secure access patterns.

### 3.3 Role Definitions
- **Admin (Role = 1)**: Full system access including user management, system configuration.
- **Port Officer (Role = 2)**: Port operations, vessel management, dock assignments.
- **Shipping Representative (Role = 3)**: Vessel notifications, shipping agent operations.
- **Logistics Operator (Role = 4)**: Staff management, resource allocation, scheduling.
- **Unknown (Role = 0)**: No special permissions, public access only.

### 3.4 Security Considerations
- **Token Expiration**: JWT tokens must have expiration times to limit unauthorized access window.
- **Role Immutability**: Roles in JWT cannot be changed without issuing new token.
- **Defense in Depth**: Authorization enforced at both frontend (UX) and backend (security) layers.
- **Audit Trail**: Comprehensive logging of all authorization events for compliance and security monitoring.
- **Least Privilege Principle**: Users granted minimum permissions necessary for their role.

---

## 4. Design

### 4.1 Rationale

| Interaction ID | Responsibility Question                              | Responsible Class                  | Justification with SOLID Principles                                                                                   |
|----------------|------------------------------------------------------|------------------------------------|-----------------------------------------------------------------------------------------------------------------------|
| R1             | Who handles incoming HTTP requests?                  | `Controller` (various)             | Controllers receive requests and delegate to services. **(SRP: HTTP request/response responsibility)**                |
| R2             | Who validates JWT tokens?                            | `AuthorizationMiddleware`          | Middleware extracts and validates tokens before reaching controllers. **(SRP: authentication responsibility)**        |
| R3             | Who enforces role-based authorization?               | `RoleRequirementAttribute`         | Custom authorization filter checks role claims against required roles. **(SRP: authorization logic)**                 |
| R4             | Who represents user roles?                           | `Roles` enum                       | Strongly-typed enumeration for role values. **(SRP: domain model; ISP: single concern)**                              |
| R5             | Who logs unauthorized access attempts?               | `RoleRequirementAttribute`         | Filter logs failed authorization before returning 403. **(SRP: combines authorization and audit logging)**            |
| R6             | Who prevents unauthorized frontend navigation?       | `RoleGuard`                        | Angular guard checks user roles before route activation. **(SRP: route authorization responsibility)**                |
| R7             | Who injects JWT tokens into requests?                | `AuthHeaderInterceptor`            | HTTP interceptor adds Authorization header to outgoing requests. **(SRP: token injection responsibility)**            |
| R8             | Who handles authentication/authorization errors?     | `ErrorInterceptor`                 | HTTP interceptor catches 401/403 and redirects appropriately. **(SRP: error handling responsibility)**                |
| R9             | Who manages user authentication state?               | `AuthService`                      | Service manages login, logout, token storage, and role state. **(SRP: authentication state management)**              |

---

### 4.2 Explanation of SOLID Principles Applied

**Single Responsibility Principle (SRP)**
- `AuthorizationMiddleware` only validates JWT tokens and extracts user context.
- `RoleRequirementAttribute` only enforces role-based authorization rules.
- `RoleGuard` only prevents unauthorized route navigation.
- `AuthHeaderInterceptor` only adds authentication headers to requests.
- `ErrorInterceptor` only handles HTTP error responses.

**Open/Closed Principle (OCP)**
- `RoleRequirementAttribute` can be extended to support additional authorization rules (e.g., resource-based) without modifying existing code.
- New roles can be added to `Roles` enum without changing authorization logic.
- Additional interceptors can be added to handle new cross-cutting concerns.

**Liskov Substitution Principle (LSP)**
- `RoleRequirementAttribute` implements `IAuthorizationFilter`, allowing substitution with other authorization filters.
- `ILogger` abstraction allows different logging implementations without breaking authorization logic.

**Interface Segregation Principle (ISP)**
- `IAuthorizationFilter` provides focused interface for authorization filters.
- Angular guards implement `CanActivate` interface with single responsibility.

**Dependency Inversion Principle (DIP)**
- `RoleRequirementAttribute` depends on `ILogger` abstraction, not concrete logging implementation.
- Controllers depend on service abstractions, not concrete authorization implementations.
- Frontend services use dependency injection for loose coupling.

---

### 4.3 Sequence Diagram (SD)

![Sequence Diagram](svg/SD.svg)
---
