# US 4.1.11 – Mark VVE as Completed

## 1. Context
As a **Logistics Operator**, I want to **mark a VVE as completed** by recording the vessel's unberth time and port departure time, so that the **visit lifecycle is correctly closed** and **operational statistics can be derived**.

### 1.1 List of Issues
- **Analysis:** #152
- **Design:** #152
- **Implement:** #152
- **Test:** #152

---

## 2. Requirements

### 2.1 Acceptance Criteria

- **US4.11.1**  
  The SPA must provide an option to **mark a VVE as "Completed"**.

- **US4.11.2**  
  To complete a VVE, the following information must be recorded:
    - **Actual unberth time** (when the vessel leaves the dock)
    - **Actual port departure time** (when the vessel exits port limits)

- **US4.11.3**  
  Completion is only allowed if **all associated cargo operations are recorded as finished**.

- **US4.11.4**  
  Once completed, the VVE becomes **read-only**, except for **authorized corrections by admin**.

- **US4.11.5**  
  The system must **automatically calculate operational metrics** upon completion:
    - Total turnaround time
    - Berth occupancy time
    - Waiting for berth time
    - Operations delay time

---

## 2.3 Input and Output Data

### Input Data

**Required data**
- VVE ID
- Actual Unberth Time (ISO 8601 date-time)
- Actual Port Departure Time (ISO 8601 date-time)
- Operator ID (from header `x-operator-id`)

**Optional data**
- Metrics override (if provided by completion dialog)

### Output Data
- **Updated VVE DTO** with:
    - Status: "Completed"
    - Actual Unberth Time
    - Actual Port Departure Time
    - Computed Metrics (or persisted overrides)
    - Audit logs recording the completion
- Success or error messages

---

## 2.4 System Sequence Diagram (SSD)

![sdUS4.1.11.svg](svg/us4.1.11_SSD.svg)

---

## 3. Analysis

### State Transition
The VVE transitions from **"In Progress"** → **"Completed"**.  
Once completed, the VVE becomes **immutable** (read-only), except for admin corrections.

### Business Rules
1. **All cargo operations must be completed** before the VVE can be marked as completed.
2. **Chronological validation**:
    - `actualUnberthTime` must be after `actualBerthTime` (if present)
    - `actualPortDepartureTime` must be after `actualUnberthTime`
    - Both times must be after `actualArrivalTime`

### Metrics Calculation
The system automatically calculates:
- **Total Turnaround Time**: From arrival to port departure
- **Berth Occupancy Time**: From berth to unberth
- **Waiting for Berth Time**: From arrival to berth
- **Operations Delay Time**: Sum of all operation delays

If the completion dialog provides metrics (e.g., manual adjustments), these values are **persisted and take precedence** over automatic calculations.

### Domain Logic
The **VVE domain entity** enforces all validation rules and state transitions to ensure consistency.

---

## 4. Design

### 4.1 Rationale

| Interaction ID | Responsibility Question | Responsible Class / Component | Justification (SOLID) |
|---------------|-------------------------|-------------------------------|----------------------|
| R1 | Who initiates the completion workflow? | `VVEDetailsComponent` | Manages UI for completion dialog and user interactions. **(SRP)** |
| R2 | Who validates completion conditions? | `VesselVisitExecution` (Domain Entity) | Encapsulates business rules and invariants. **(SRP)** |
| R3 | Who coordinates the completion process? | `VVEService` (Backend) | Orchestrates domain logic and persistence. **(SRP)** |
| R4 | Who calculates operational metrics? | `VesselVisitExecutionMap` | Handles DTO transformation with computed metrics. **(SRP)** |
| R5 | Who persists the completed VVE? | `VVERepo` | Manages database operations. **(SRP)** |
| R6 | Who prevents unauthorized edits? | Frontend + Backend Guards | Enforces read-only state on completed VVEs. **(Security)** |

---

### 4.2 Explanation of SOLID Principles Applied

#### Single Responsibility Principle (SRP)
- The `VesselVisitExecution` entity is solely responsible for:
    - Validation of completion conditions
    - State transition to "Completed"
    - Recording audit logs
- `VVEService` orchestrates the workflow without duplicating domain logic

#### Open / Closed Principle (OCP)
- The metrics calculation logic is **extensible**
- New metrics (e.g., carbon emissions, fuel consumption) can be added without modifying core completion logic

#### Dependency Inversion Principle (DIP)
- `VVEService` depends on the `IVVERepo` interface
- Allows changing persistence technology without impacting domain logic

#### Liskov Substitution Principle (LSP)
- The `markAsCompleted()` method returns a `Result<void>` type
- Consistent error handling across all domain operations

---

### 4.3 Sequence Diagram

![sdUS4.1.11.svg](svg/us4.1.11_SD.svg)