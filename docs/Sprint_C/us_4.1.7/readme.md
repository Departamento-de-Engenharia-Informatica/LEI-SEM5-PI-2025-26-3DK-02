# US 4.1.7 Create a Vessel Visit Execution

## 1. Context

- As a Logistics Operator, I want to create a Vessel Visit Execution (VVE)
  record when a vessel arrives at the port, so that the actual start of
  operations can be logged and monitored.

### 1.1 List of issues
- Analysis: #196
- Design: #197
- Implement: #198
- Test: #199

---

## 2. Requirements

### 2.1 Customer specifications and clarifications

*From the specifications document:*

> 

*From the customer's perspective:*

### 2.2 Acceptance Criteria:

- US4.1.7.1 The REST API must allow creating a new VVE referencing an existing VVN.
- US4.1.7.2 The system must allow the Port Authority Officer to update vessel types.
- US4.1.7.3 Recorded fields must include:
    - Vessel identifier
    - Actual arrival time at the port
    - Creator user ID
    - Automatic VVE identifier
- US4.1.7.4 The SPA must easy the VVE creation using available VVN information.
- US4.1.7.5 Once created, the VVE must be marked as “In Progress.”

### 2.3 Dependencies/References:

- **US2.2.8** - Create/submit a Vessel Visit Notification (VVN)
- **US4.1.2** - Automatically generate and store Operation Plans for all Vessel Visit Notifications (VVNs) scheduled for a given day using one of the available scheduling algorithms

### 2.4 Input and Output Data

**Input/Output data**

*Typed data:*
- Actual arrival time at the port
- Creator user ID

*Selected data:*
- Vessel identifier

**Output Data:**
- Success or failure message of the operation.

### 2.5 System Sequence Diagram (SSD)

---

## 3. Analysis

To create and update vessel types, the following must be considered:

- A VVE must always reference an existing Vessel Visit Notice (VVN).
- A VVE must store the vessel identifier, the actual arrival time, and the creator user ID.
- A VVE must be assigned an automatically generated identifier, following the same pattern used for VVN identifiers.
- A VVE must be created with its initial status set to “In Progress”.
- A VVE can only be created if the corresponding VVN exists and is valid.
- The SPA must simplify VVE creation by pre-filling relevant information from the selected VVN.
- The system must ensure data consistency between VVN and VVE, particularly regarding vessel information.

### 2.5 System Sequence Diagram (SSD)

![sdUS4.1.7.svg](svg/us4.1.7_SSD-SSD___VVE_Creation_and_Listing.svg)


---

## 4. Design

### 4.1 Rationale

| Interaction ID | Responsibility Question                                   | Responsible Class / Component                 | Justification with SOLID Principles                                                                                          |
|----------------|-----------------------------------------------------------|-----------------------------------------------|------------------------------------------------------------------------------------------------------------------------------|
| **R1** | Who initiates the VVE registration/update process?        | `VesselVisitExecutionController`              | Receives HTTP requests (POST/PATCH) and performs basic input validation. *(SRP: UI/API responsibility)* |
| **R2** | Who coordinates the Berthing/Dock update workflow?        | `VesselVisitExecutionService`                 | Orchestrates entity retrieval, domain logic execution, and persistence. *(SRP: Workflow coordination)* |
| **R3** | Who represents the visit execution and its rules?         | `VesselVisitExecution` (Domain Entity)        | Encapsulates the execution state, operations, and business logic. *(SRP: Pure domain logic)* |
| **R4** | Who is responsible for detecting dock mismatches?         | `VesselVisitExecution` (Domain Entity)        | Compares `actualDockId` with `plannedDockId` and generates automatic notes. *(SRP: Domain self-validation)* |
| **R5** | Who ensures change traceability (Auditing)?               | `VesselVisitExecution` (Domain Entity)        | Manages the `auditLogs` list internally whenever a sensitive field changes. *(SRP: State history management)* |
| **R6** | Who persists the execution data?                          | `IVVERepo` (Interface) / `VVERepo` (Impl)     | Abstracts database access (Mongoose). *(DIP: Dependency on abstractions; SRP: Persistence)* |
| **R7** | Who transforms data between DB, Domain, and UI?           | `VesselVisitExecutionMap`                     | Ensures the domain does not depend on infrastructure details or DTOs. *(SRP: Data mapping)* |
| **R8** | Who allows the operator to select an approved VVN?        | `VveCreateComponent` (Angular)                | Interacts with `VvnService` to list and filter valid notifications. *(SRP: Presentation/UI logic)* |
| **R9** | Who communicates with the execution API in the Frontend?  | `VveService` (Angular)                        | Encapsulates HTTP calls and headers (e.g., `x-operator-id`). *(SRP: External service communication)* |
| **R10** | Who ensures only "In Progress" VVEs are edited?           | `VesselVisitExecutionService`                 | Validates the entity state before allowing critical updates. *(SRP: Application flow rule)* |



---

### 4.2 Explanation of SOLID Principles Applied

**Single Responsibility Principle (SRP)**
* **Controllers**: Focused solely on parsing HTTP requests and returning responses.
* **Services**: Act as orchestrators without containing complex business rules, merely coordinating repositories and the domain.
* **Domain Entities (`VesselVisitExecution`)**: Hold the unique responsibility of validating business state, such as dock mismatches and audit log management.
* **Mappers**: Isolate conversion logic, preventing the domain from depending on persistence schemas or DTOs.

**Open/Closed Principle (OCP)**
* The domain entity is designed to be extensible (e.g., adding new audit fields or operation statuses) without needing to change the core persistence structure.
* The use of interfaces for repositories allows extending how data is stored without modifying the service code.

**Liskov Substitution Principle (LSP)**
* The `VesselVisitExecution` class extends the `Entity<VVEProps>` base class, ensuring that the identity system (`UniqueEntityID`) works consistently for any domain object.

**Interface Segregation Principle (ISP)**
* The `IVVERepo` repository exposes only the methods necessary for managing visit executions, preventing services from depending on irrelevant persistence methods.

**Dependency Inversion Principle (DIP)**
* `VesselVisitExecutionService` depends on the `IVVERepo` interface rather than a concrete Mongoose implementation, allowing for infrastructure swaps without impacting business logic.
* In the frontend, components depend on services injected via Angular's `Dependency Injection`, facilitating maintenance and the creation of mocks for testing.

## 4.3 Sequence Diagram

(![sdUS4.1.7.svg](svg/us4.1.7_SD-Sequence_Diagram.svg)