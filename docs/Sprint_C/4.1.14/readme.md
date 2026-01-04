# US 4.1.14 – Manage Complementary Task Categories

## 1. Context

* As a Port Operations Supervisor, I want to manage the catalog of
Complementary Task Categories so that non-cargo-related activities are
consistently classified and can be properly recorded during vessel visits.

### 1.1 List of issues

* Analysis: #205
* Design: #206
* Implement: #207
* Test: #208

---

## 2. Requirements

### 2.1 Acceptance Criteria

* **US4.1.14.1** The REST API must expose full **CRUD** operations for Complementary Task Categories.
* **US4.1.14.2** The SPA must allow users to list, search, create, and update categories efficiently.
* **US4.1.14.3** Each category must include:

    * A unique **code** (e.g., `CTC001`).
    * A **name** (e.g., *Security Check*, *Hull Maintenance*).
    * A **short description** describing the task type or context.
* **US4.1.14.4** Categories may optionally define:

    * A **default duration**.
    * An **expected impact** (e.g., typical delay of 1 hour).

### 2.3 Input and Output Data

**Input Data**

*Typed data:*

* Code (e.g., `CTC001`)
* Name
* Description
* Default duration (optional)
* Expected impact (optional)

*Filter data:*

* Name (partial search)
* Code (exact search)

**Output Data**

* List of Complementary Task Categories or a single category.
* Success or error messages (e.g., *"Code already exists"*, *"Invalid code format"*).

### 2.4 System Sequence Diagram (SSD)

![sdUS4.1.14.svg](svg/us4.1.14_SSD.svg)

---

## 3. Analysis

To ensure efficient management of the Complementary Task Category catalogue, the following aspects were considered:

* **Hybrid search** allowing partial searches by name (using `$regex`) and direct lookup by unique code.
* **Code immutability** after creation to avoid breaking historical references; the code must be disabled during edit operations.
* Use of an internal `domainId` for persistence, while `code` acts as the unique business identifier.
* **Backend validation** of the category code format using Regex, even when frontend validation exists.

---

## 4. Design

### 4.1 Rationale

| Interaction ID | Responsibility Question                                  | Responsible Class / Component                | Justification with SOLID Principles                                                    |
| -------------- | -------------------------------------------------------- | -------------------------------------------- | -------------------------------------------------------------------------------------- |
| **R1**         | Who initiates the listing and search process?            | `CategoryListComponent`                      | Provides the user interface for listing and filtering categories. *(SRP)*              |
| **R2**         | Who validates business rules and code format?            | `ComplementaryTaskCategoryService` (Backend) | Centralizes validation logic and coordinates domain operations. *(SRP, High Cohesion)* |
| **R3**         | Who represents the category and enforces creation rules? | `ComplementaryTaskCategory` (Domain Entity)  | Encapsulates state and domain invariants. *(SRP)*                                      |
| **R4**         | Who handles partial name searches?                       | `ComplementaryTaskCategoryRepo`              | Implements `$regex` queries specific to the database. *(SRP)*                          |
| **R5**         | Who persists category data (create/update)?              | `ComplementaryTaskCategoryRepo`              | Manages persistence through a repository abstraction. *(DIP)*                          |
| **R6**         | Who transforms data between layers?                      | `ComplementaryTaskCategoryMap`               | Isolates the domain from persistence schemas and DTOs. *(SRP)*                         |
| **R7**         | Who communicates with the API on the frontend?           | `ComplementaryTaskCategoryService` (Angular) | Encapsulates HTTP communication and DTO typing. *(SRP)*                                |

---

### 4.2 Explanation of SOLID Principles Applied

**Single Responsibility Principle (SRP)**

* UI components handle presentation and user interaction only.
* Services orchestrate workflows and validations without persistence concerns.
* Domain entities encapsulate business rules and state integrity.
* Mappers isolate data transformation logic.

**Open/Closed Principle (OCP)**

* The category model can be extended with new attributes without changing existing logic.
* Repository interfaces allow new storage implementations without modifying services.

**Liskov Substitution Principle (LSP)**

* Domain entities conform to a common base entity abstraction, ensuring consistent identity handling.

**Interface Segregation Principle (ISP)**

* Repositories expose only methods required for category management.

**Dependency Inversion Principle (DIP)**

* Backend services depend on repository interfaces rather than concrete implementations.
* Frontend components rely on injected Angular services, enabling easier testing and maintenance.

## 4.3 Sequence Diagram

![sdUS4.1.14.svg](svg/us4.1.14_SD-Sequence_Diagram.svg)
