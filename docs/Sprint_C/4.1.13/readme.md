# US 4.1.13 – Record and Manage Operational Incidents

## 1. Context
As a **Logistics Operator**, I want to **record and manage incidents** that affect the execution of port operations, so that delays and operational disruptions can be accurately tracked, scoped, and analyzed.

### 1.1 List of Issues
- **Analysis:** #209
- **Design:** #210
- **Implement:** #211
- **Test:** #212

---

## 2. Requirements

### 2.1 Acceptance Criteria

- **US4.1.13.1**  
  The REST API must expose full **CRUD operations** for incidents.

- **US4.1.13.2**  
  The SPA must allow **filtering and listing incidents** by:
    - Vessel
    - Date range
    - Severity
    - Status (active / resolved)

- **US4.1.13.3**  
  The system must allow **quickly associating or detaching affected VVEs** (Vessel Visit Executions).

- **US4.1.13.4**  
  Each incident record must include:
    - Unique ID
    - Incident Type reference
    - Start timestamp
    - End timestamp
    - Severity level (minor, major, critical)
    - Description
    - Responsible user

- **US4.1.13.5**  
  Incident scoping must support:
    1. All ongoing VVEs
    2. Specific manual selection
    3. Upcoming VVEs

- **US4.1.13.6**  
  **Automatic duration calculation**:  
  When the end time is set, the duration must be computed automatically.

---

## 2.3 Input and Output Data

### Input Data

**Typed data**
- Incident Type ID
- Description
- Severity (minor, major, critical)
- Start Time
- End Time (optional, for resolution)
- Affected Scope (all-ongoing, manual, upcoming)
- List of Affected VVE IDs

**Filter data**
- Severity
- Status (active / resolved)
- Vessel Identifier
- Date Range (Start / End)

### Output Data
- List of **Incident DTOs** (including computed duration)
- Success or error messages

---

## 2.4 System Sequence Diagram (SSD)

![sdUS4.1.13.svg](svg/us4.1.13_SSD.svg)

---

## 3. Analysis

### Dynamic Scoping
Implementation of logic to auto-detect VVEs with **"In Progress"** status when the operator selects **"All Ongoing"** scope.

### State Management
Incidents transition from **active** to **resolved**.  
The `endTime` acts as the trigger for resolution business logic.

### Domain Logic
The **duration calculation** is handled within the **Incident domain entity** to ensure consistency regardless of the data source.

### Cross-Module Integration
Dependency on the **VesselVisitExecution module** to:
- Fetch valid VVEs
- Filter VVEs by vessel

---

## 4. Design

### 4.1 Rationale

| Interaction ID | Responsibility Question | Responsible Class / Component | Justification (SOLID) |
|---------------|-------------------------|-------------------------------|----------------------|
| R1 | Who initiates the creation and scope selection? | `IncidentCreateComponent` | Manages UI state for scoping logic (Manual vs Auto). **(SRP)** |
| R2 | Who calculates incident duration? | `Incident` (Domain Entity) | Encapsulates business logic and invariants. **(SRP)** |
| R3 | Who coordinates the resolution workflow? | `IncidentService` (Backend) | Orchestrates domain resolution and persistence. **(SRP)** |
| R4 | Who filters incidents by complex criteria? | `IncidentRepo` | Implements database-specific queries. **(SRP)** |
| R5 | Who handles the association of VVEs? | `Incident` / `IncidentRepo` | Domain manages relations; repository persists them. **(SRP)** |
| R6 | Who transforms entities to DTOs? | `IncidentMap` | Decouples domain from API contract. **(SRP)** |

---

### 4.2 Explanation of SOLID Principles Applied

#### Single Responsibility Principle (SRP)
- The `Incident` entity is solely responsible for:
    - Duration calculation
    - Validation of end time logic
- `IncidentListComponent` only handles:
    - Presentation
    - Filter triggering

#### Open / Closed Principle (OCP)
- The `affectedScope` logic is designed to be **extensible**
- New scopes (e.g., automatic dock-area-based scope) can be added **without modifying core persistence logic**

#### Dependency Inversion Principle (DIP)
- `IncidentService` depends on the `IIncidentRepo` interface
- Allows changing persistence technology (e.g., MongoDB → SQL) without impacting domain logic

---

### 4.3 Sequence Diagram

![sdUS4.1.13.svg](svg/us4.1.13_SD.svg)

