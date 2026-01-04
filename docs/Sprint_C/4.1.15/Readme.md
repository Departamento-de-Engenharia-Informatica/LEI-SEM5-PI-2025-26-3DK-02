# US 4.1.15 – Record and Manage Complementary Tasks

## 1. Context
As a **Logistics Operator**, I want to **record and manage Complementary Tasks** performed during vessel visits, so that **non-cargo activities** (e.g., inspections, cleaning, maintenance) can be **tracked and correlated with operational efficiency**.

### 1.1 List of Issues
- **Analysis:** #156
- **Design:** #156
- **Implement:** #156
- **Test:** #156

---

## 2. Requirements

### 2.1 Acceptance Criteria

- **US4.15.1**  
  A Complementary Task may either:
    - Run in **parallel** with ongoing cargo operations (e.g., inspection), or
    - Temporarily **suspend execution** of ongoing cargo operations until it is concluded (e.g., maintenance, safety procedure).

- **US4.15.2**  
  **CRUD operations** for Complementary Tasks must be provided via the REST API.

- **US4.15.3**  
  The SPA must provide:
    - A simple form to **log or edit** Complementary Tasks
    - **Filtering and listing** Complementary Tasks by vessel, date range, or status
    - **Highlighting ongoing tasks** that are currently impacting operations

- **US4.15.4**  
  Each task record must include:
    - A unique generated ID
    - A reference to its **Category**
    - The responsible **team or service**
    - The **start and end timestamps** (time window)
    - The **completion status** (e.g., ongoing, completed)
    - The **VVE** on which the task is being performed

---

## 2.3 Input and Output Data

### Input Data

**Required data (Create)**
- VVE ID
- Task Category (e.g., "Inspection", "Maintenance", "Cleaning", "Safety Check")
- Responsible Team/Service
- Start Timestamp (ISO 8601 date-time)
- Impact Type ("parallel" | "blocking")
- Operator ID (from header `x-operator-id`)

**Optional data (Create)**
- End Timestamp (if task is already completed)
- Description/Notes

**Required data (Update)**
- Task ID
- Operator ID (from header `x-operator-id`)

**Optional data (Update)**
- End Timestamp (to mark completion)
- Status ("ongoing" | "completed")
- Description/Notes

**Filter/Query parameters**
- VVE ID
- Vessel Identifier
- Date Range (startDate, endDate)
- Status ("ongoing" | "completed")
- Category

### Output Data
- **Complementary Task DTO** with:
    - Task ID
    - VVE ID
    - Category
    - Responsible Team
    - Start Timestamp
    - End Timestamp (if completed)
    - Status
    - Impact Type
    - Description/Notes
    - Created By (Operator ID)
    - Audit Logs
- Success or error messages

---

## 2.4 System Sequence Diagram (SSD)

![sdUS4.1.15_SSD.svg](svg/us4.1.15_SSD.svg)

---

## 3. Analysis

### Task Impact Types
Complementary Tasks can have two distinct impact types on cargo operations:
1. **Parallel**: Task runs alongside cargo operations without interruption (e.g., routine inspections)
2. **Blocking**: Task temporarily suspends cargo operations until completion (e.g., critical maintenance, safety procedures)

### Business Rules
1. **A Complementary Task must reference an existing VVE**
2. **Start timestamp is mandatory**; end timestamp is optional until task completion
3. **Status transitions**:
    - Created → "ongoing"
    - When end timestamp recorded → "completed"
4. **Blocking tasks** should be visually highlighted in the SPA to alert operators
5. **Only authorized operators** can create/update Complementary Tasks
6. **Audit trail** must record all task creation and updates

### Data Integrity
- Task ID is system-generated (UUID or domain ID)
- Category should be from a predefined list (extensible)
- Timestamps must be chronologically valid (end ≥ start)
- VVE must exist and be accessible

### Operational Correlation
The system tracks complementary tasks to:
- Analyze impact on turnaround time
- Correlate delays with non-cargo activities
- Improve resource allocation and scheduling

---

## 4. Design

### 4.1 Rationale

| Interaction ID | Responsibility Question | Responsible Class / Component | Justification (SOLID) |
|---------------|-------------------------|-------------------------------|----------------------|
| R1 | Who initiates task creation workflow? | `VVEDetailsComponent` / `ComplementaryTaskComponent` | Manages UI for task logging and filtering. **(SRP)** |
| R2 | Who validates task data and business rules? | `ComplementaryTask` (Domain Entity) | Encapsulates task business logic and invariants. **(SRP)** |
| R3 | Who coordinates CRUD operations? | `ComplementaryTaskService` (Backend) | Orchestrates domain logic and persistence. **(SRP)** |
| R4 | Who exposes REST endpoints? | `ComplementaryTaskController` | Handles HTTP requests/responses. **(SRP)** |
| R5 | Who persists complementary tasks? | `ComplementaryTaskRepo` | Manages database operations. **(SRP)** |
| R6 | Who transforms between domain and DTO? | `ComplementaryTaskMap` | Handles mapping logic. **(SRP)** |
| R7 | Who prevents unauthorized access? | Controller + Middleware Guards | Validates operator authentication. **(Security)** |

---

### 4.2 Explanation of SOLID Principles Applied

#### Single Responsibility Principle (SRP)
- The `ComplementaryTask` entity is solely responsible for:
    - Validation of task data
    - Business rule enforcement
    - State transitions (ongoing → completed)
- `ComplementaryTaskService` orchestrates workflows without duplicating domain logic
- `ComplementaryTaskController` only handles HTTP concerns

#### Open / Closed Principle (OCP)
- New task categories can be added without modifying core logic
- Impact type behavior is **extensible** for future enhancements (e.g., "delayed start")

#### Dependency Inversion Principle (DIP)
- `ComplementaryTaskService` depends on `IComplementaryTaskRepo` interface
- Allows changing persistence technology without affecting business logic

#### Liskov Substitution Principle (LSP)
- All methods return `Result<T>` for consistent error handling
- Task operations follow the same contract as other VVE-related operations

---

### 4.3 Sequence Diagram

![sdUS4.1.15_SD.svg](svg/us4.1.15_SD.svg)

---
