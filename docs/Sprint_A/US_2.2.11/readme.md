# US 2.2.11 Register and Manage Operating Staff Members

## 1. Context

 - As a Logistics Operator, I want to register and manage operating staff members 
(create, update, deactivate), so that the system can accurately reflect staff 
availability and ensure that only qualified personnel are assigned to resources 
during scheduling.

### 1.1 List of issues
- Analysis: #61
- Design: #64
- Implement: #65
- Test: #75  

---

## 2. Requirements

**US 2.2.11** – As a Logistics Operator, I want to register and manage operating staff members (create, update, deactivate), so that the system can accurately reflect staff availability and ensure that only qualified personnel are assigned to resources during scheduling.

### 2.1 Customer specifications and clarifications

*From the specifications document:*

> Staff members must be uniquely identified by a mecanographic number (ID) and include a short name for quick identification.  
> Each staff member must have contact details (email and phone) for notifications and communication.  
> Staff members must have qualifications (certifications) required for operating specific resources.  
> Staff members must define their operational window (weekly availability schedule, e.g., "Monday-Friday, 08:00-16:00").  
> Staff members have a current status (available, unavailable for leave/training, or temporarily reassigned).  
> Deactivation/reactivation must preserve all historical data for audit and planning purposes.  
> The system must support search and filtering by ID, name, status, and qualifications.  

### 2.2 Acceptance Criteria:

- US2.2.11.1 Each staff member must have a unique mecanographic number (ID), short name, contact details (email, phone), qualifications, operational window, and current status (e.g., available, unavailable).
- US2.2.11.2 Deactivation/reactivation must not delete staff data but preserve it for audit and historical planning purposes.
- US2.2.11.3 Staff members must be searchable and filterable by id, name, status, and qualifications.
- US2.2.11.4 Staff can only be assigned to resources matching their qualifications.
- US2.2.11.5 The system must indicate the success or failure of the operation.

### 2.3 Dependencies/References:

- **US2.2.12** - Register and manage physical resources (staff must match qualification requirements).
- **US2.2.13** - Register and manage qualifications (staff require valid qualification references).

### 2.4 Input and Output Data

**Input/Output data**

*Typed data:*
- Mecanographic Number (string, unique identifier)
- Short Name (string)
- Email (string)
- Phone (string)
- Operational Window (string)
- Status (string: "Available", "Unavailable")

*Selected data:*
- Qualifications (list of qualification IDs/names)

**Output Data:**
- Success or failure message of the operation.
- Created/Updated staff member information including all attributes and active status.
- List of staff filtered/searched by ID, name, status, or qualification.

### 2.5 System Sequence Diagram (SSD)

![System Sequence Diagram](C4_Diagrams/svg/SystemSequenceDiagram.svg)

---

## 3. Analysis

To register and manage operating staff members, the following must be considered:

- A staff member must always contain **mecanographic number, short name, email, phone, qualifications, operational window, and status**.
- Staff members must be **active by default** when created.
- Updating a staff member must only be possible if it is **active**.
- Deactivation must not remove the staff record but mark it as **inactive** to preserve audit data.
- Staff members must be searchable and filterable by **ID, name, status, and qualifications**.
- **Qualifications** determine which tasks and resources the staff can be assigned to.
- **Operational windows** are required for time-based scheduling and workload management.
- The system must ensure **referential integrity** between staff members, resources, and qualifications.
- Status can be **"Available"** or **"Unavailable"** (for leave, training, or temporary reassignment).

---

## 4. Design

### 4.1 Rationale

| Interaction ID | Responsibility Question                              | Responsible Class             | Justification with SOLID Principles                                                                                   |
|----------------|------------------------------------------------------|-------------------------------|-----------------------------------------------------------------------------------------------------------------------|
| R1             | Who initiates staff management actions?              | `OperatingStaffController`    | The API controller handles incoming HTTP requests. **(SRP: UI/API responsibility)**                                   |
| R2             | Who coordinates staff creation/update/deactivation?  | `OperatingStaffService`       | Service layer coordinates domain logic and persistence. **(SRP: business flow responsibility, DIP: uses abstractions)**|
| R3             | Who represents the staff entity?                     | `OperatingStaff`              | Encapsulates attributes and business rules. **(SRP: domain model responsibility; OCP: can evolve without modification)**|
| R4             | Who persists staff in the database?                  | `OperatingStaffRepository`    | Responsible for storing and retrieving entities. **(SRP: persistence responsibility; LSP: interchangeable repos)**     |
| R5             | Who defines the staff identity?                      | `OperatingStaffId`            | Strongly-typed identity for staff members. **(SRP: encapsulates identity logic)**                                       |

---

### 4.2 Explanation of SOLID Principles Applied

**Single Responsibility Principle (SRP)**  
- `OperatingStaff` only holds business rules and state.  
- `OperatingStaffService` only coordinates business logic and calls repositories.  
- `OperatingStaffRepository` only handles persistence.  

**Open/Closed Principle (OCP)**  
- `OperatingStaff` can evolve with new attributes without breaking existing logic.  
- Service can be extended with new queries (e.g., filter by specific qualifications) without modifying core code.  

**Liskov Substitution Principle (LSP)**  
- Repository interfaces (`IOperatingStaffRepository`) can be replaced with other implementations (e.g., mock, in-memory, EF Core).  

**Interface Segregation Principle (ISP)**  
- Repository exposes only the operations needed for staff management, avoiding bloated interfaces.  

**Dependency Inversion Principle (DIP)**  
- `OperatingStaffService` depends on repository **interfaces**, not concrete classes, ensuring flexibility and testability.  

---

### 4.3 Sequence Diagram (SD)

![Sequence Diagram - Create](C4_Diagrams/svg/SequenceDiagram.svg)

### 4.4 Class Diagram (CD)

![Class Diagram](C4_Diagrams/svg/ClassDiagram.svg)

### 4.5 C4 Diagrams

#### 4.5.1 Context Diagram

![C4 Context Diagram](C4_Diagrams/svg/Context.svg)

#### 4.5.2 Container Diagram

![C4 Container Diagram](C4_Diagrams/svg/Container.svg)

#### 4.5.3 Component Diagram

![C4 Component Diagram](C4_Diagrams/svg/Component.svg)

---

