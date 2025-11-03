# US 2.2.13 Register and Manage Qualifications

## 1. Context

- As a Logistics Operator, I want to register and manage qualifications (create, update), so that staff members and resources can be consistently associated with the correct skills and certifications required for port operations.

### 1.1 List of Issues
- Analysis: #70  
- Design: #71
- Implementation: #79  
- Test: #72

---

## 2. Requirements

**US 2.2.13** – As a Logistics Operator, I want to register and manage qualifications (create, update), so that staff members and resources can be consistently associated with the correct skills and certifications required for port operations.

### 2.1 Customer Specifications and Clarifications

*From the specifications document:*  

> Each qualification has a unique code and a descriptive name (e.g., "STS Crane Operator," "Truck Driver").  
> Qualifications must be searchable and filterable by code or name.  
> A qualification must exist before it can be assigned to staff members or resources.  

### 2.2 Acceptance Criteria

- **US2.2.13.1** The system must allow the Logistics Operator to create new qualifications.  
- **US2.2.13.2** The system must allow the Logistics Operator to update existing qualifications.  
- **US2.2.13.3** Each qualification must have the following attributes:
  - Unique Code  
  - Descriptive Name  
  - (Optional) Description or Notes  
- **US2.2.13.4** The system must ensure that the **code** is unique across all qualifications.  
- **US2.2.13.5** The system must support **searching** and **filtering** by code or name.  
- **US2.2.13.6** Qualifications must exist before they can be assigned to staff members or resources.  
- **US2.2.13.7** The system must indicate the success or failure of qualification creation or updates.  

### 2.3 Dependencies / References

- Staff and Resource Management modules (for assigning qualifications).  
- Database schema for qualifications.  
- Authorization module (only Logistics Operators can manage qualifications).  

### 2.4 Input and Output Data

**Input Data:**  
- Qualification Code (string, unique)  
- Qualification Name (string)  
- Qualification Description (optional string)  

**Output Data:**  
- Confirmation message (success or error)  
- List of qualifications (filtered/searched by code or name)  

---

## 3. Analysis

To manage qualifications properly, the following aspects must be considered:

- The qualification **code must be unique**.  
- Updating a qualification must only affect non-assigned attributes (e.g., name, description) and **cannot change the unique code**.  
- The system must allow **searching and filtering** by code or name for usability.  
- A qualification must exist in the database **before** it can be referenced in staff or resource entities.  
- When deleting or deactivating a qualification, the system should prevent it if the qualification is currently assigned to active staff/resources.  

---

## 4. Design

### 4.1 Rationale

| Interaction ID | Responsibility Question                                 | Responsible Class              | Justification with SOLID Principles                                                                 |
|----------------|----------------------------------------------------------|--------------------------------|-----------------------------------------------------------------------------------------------------|
| R1             | Who initiates qualification creation/update/search?      | `QualificationsController`     | Handles HTTP requests related to qualifications. **(SRP: API responsibility)**                     |
| R2             | Who coordinates business logic for qualifications?       | `QualificationService`         | Contains domain logic and validation for qualification management. **(SRP + DIP)**                 |
| R3             | Who represents the qualification entity?                 | `Qualification`                | Encapsulates attributes, rules, and state. **(SRP: domain model responsibility)**                   |
| R4             | Who ensures uniqueness and persistence of data?          | `QualificationRepository`      | Handles database operations and enforces uniqueness of qualification codes. **(SRP)**              |
| R5             | Who provides unique identifiers?                         | `QualificationId`              | Provides identity abstraction for domain entities. **(SRP: identity management)**                  |

---

### 4.2 Explanation of SOLID Principles Applied

**Single Responsibility Principle (SRP)**  
- `Qualification` encapsulates only data and domain rules.  
- `QualificationService` coordinates creation, update, and validation.  
- `QualificationRepository` manages database access.  

**Open/Closed Principle (OCP)**  
- System can be extended with new search filters or validation logic without changing core code.  

**Liskov Substitution Principle (LSP)**  
- Repository interface can be replaced (mock, in-memory, EF Core) without breaking service behavior.  

**Interface Segregation Principle (ISP)**  
- The repository exposes only relevant methods: `Add`, `Update`, `GetByCode`, `SearchByName`, etc.  

**Dependency Inversion Principle (DIP)**  
- Service depends on repository **interfaces**, not implementations, ensuring modularity and testability.  

---

### 4.3 Sequence Diagram (SD)

