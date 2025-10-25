# US 2.2.3 Register and Update docks

## 1. Context

- As a Port Authority Officer, I want to register and update docks so that the
  system accurately reflects the docking capacity of the port.

### 1.1 List of issues

- Analysis: #34
- Design: #35
- Implement: #36
- Test: #37

---

## 2. Requirements

**US 2.2.3** – As a Port Authority Officer, I want to register and update docks, so that the system accurately reflects the docking capacity of the port.

### 2.1 Customer specifications and clarifications

*From the specifications document:*

> A modern port is organized into distinct areas to facilitate the arrival, (un)loading, storage, and departure of vessels efficiently.  
> The main parts include docks (or quays) where vessels berth for loading and unloading operations.  
> Each dock has its own number of STS cranes (Ship-to-Shore), which are fixed and define the maximum number of cranes available for operations.  
> The Port Authority is responsible for managing these facilities, ensuring that docks are allocated appropriately.  
> Docks must be searchable and filterable by name, vessel type, and location.

*From the client clarifications:*

> Question: Which fields of a dock are allowed to be updated once it is registered?
>
> Answer: All excepting the id.

> Question: Should the system maintain a log of dock updates, recording who made the changes and when?
>
> Answer: Yes, for compliance with the statement "All user interactions must be carefully logged, producing detailed records of every significant action
performed in the system. These logs are not only essential for auditing and traceability but also serve
as an important tool for diagnosing issues and analyzing user behavior." (cf. System Description document, section 3.3)

> Question: Regarding the user story for registering and updating a dock, we are not sure what is meant by "location within the port." Should this be stored as geographic coordinates, or as a relative/semantic position (e.g., area, zone) within the port?
>
> Answer: In this case, you may consider the "location within the port" as a free text.

> Question: Regarding this user story, can you confirm if a dock supports only one vessel type?
>
> Answer: No! That is clearly wrong.
An acceptance criteria states that "The officer must specify the vessel types allowed to berth there.".
On a given dock may berth several vessel types (e.g. Feeder and Panamax).

### 2.2 Acceptance Criteria

- **US2.2.3.1** A dock record must include a unique identifier, name/number, location within the port, and physical characteristics (e.g., length, depth, max draft).
- **US2.2.3.2** The officer must specify the vessel types allowed to berth there.
- **US2.2.3.3** Docks must be searchable and filterable by name, vessel type, and location.

### 2.3 Dependencies/References

- **US2.2.1** As a Port Authority Officer, I want to create and update vessel types, so
  that vessels can be classified consistently and their operational constraints
  are properly defined. .

### 2.4 Input and Output Data

**Input/Output data**

*Typed data:*

- Dock Name/Number (string)
- Location (string)
- Length (float)
- Depth (float)
- Max Draft (float)
- Number of STS Cranes (integer)
*Selected data:*

- Allowed Vessel Types (list of references)

**Output Data:**

- Success or failure message of the operation.
- List of docks filtered/searched by name, vessel type, or location.

### 2.5 System Sequence Diagram (SSD)

![sdUS2.2.3.svg](SystemSequenceDiagram.svg)

---

## 3. Analysis

To create and update docks, the following must be considered:

- Each dock must contain physical characteristics that influence vessel assignment and cargo operations.
- Docks must be linked to allowed vessel types, ensuring compatibility.
- The number of STS cranes defines the operational throughput of the dock.
- Docks must be searchable and filterable to support planning and assignment.
- Updating a dock must preserve referential integrity with existing vessel visits and resource allocations.
- The system must support dynamic reallocation in case of dock unavailability.

---

## 4. Design

## 4.1 Rationale

### Dock System Responsibilities (SOLID)

| Interaction ID | Responsibility Question                                   | Responsible Class       | Justification with SOLID Principles                                                                                                                                                                                                                                     |
|----------------|-----------------------------------------------------------|--------------------------|------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| R1             | Who initiates dock creation or update requests?           | `DockController`         | Handles HTTP requests for creating/updating docks. Delegates all logic to the service layer. *(SRP: API responsibility only; DIP: depends on abstraction `IDockService`)*                                                                                              |
| R2             | Who coordinates dock creation/update logic and manages history? | `DockService`            | Coordinates domain logic (creation, updates), triggers `DockHistory` recording, and ensures transaction integrity via `UnitOfWork`. *(SRP: business coordination; OCP: extendable for new operations like deactivate/reactivate)*                                        |
| R3             | Who represents a dock and enforces business rules?        | `Dock`                   | Encapsulates all dock attributes, validation, and domain behaviors (`UpdateName`, `UpdateDimensions`, `AddVesselType`, etc.). Automatically adds `DockHistory` entries when state changes. *(SRP: domain logic; OCP: extendable with new rules)*                        |
| R4             | Who maintains the history of changes to a dock?           | `DockHistory`            | Records and stores state changes (string, numeric, float, or vessel type updates). *(SRP: audit responsibility; OCP: supports new change types easily)*                                                                                                                |
| R5             | Who defines the dock identity?                            | `DockId`                 | Strongly-typed identifier for `Dock`. *(SRP: identity encapsulation; LSP: replaceable in domain without side effects)*                                                                                                          |
| R6             | Who persists docks and histories to the database?         | `IDockRepository`        | Defines contract for dock persistence (CRUD, search, and inclusion of related entities). *(SRP: persistence abstraction; DIP: high-level code depends only on interface)*                                                                                              |
| R7             | Who implements dock persistence?                          | `DockRepository`         | Handles Entity Framework data access and mapping for `Dock` and its relations (including `DockHistory` and `VesselTypes`). *(SRP: persistence implementation; OCP: easy to extend with new queries)*                                                                    |
| R8             | Who ensures all changes are committed atomically?         | `UnitOfWork`             | Manages database transactions — ensures dock creation, update, and history insertion happen together. *(SRP: transaction control; DIP: service depends on abstraction)*                                                                                                |
| R9             | Who defines data transfer objects for dock operations?    | `DockDTO`, `CreateDockDTO`, `UpdateDockDTO` | DTOs encapsulate only input/output data. *(SRP: data representation; OCP: easily extendable to new attributes without breaking domain logic)*                                                                                     |
| R10            | Who transforms between DTOs and domain entities?          | `DockService`            | Maps `CreateDockDTO`/`UpdateDockDTO` ↔ `Dock` entity, ensuring proper instantiation and update of domain objects. *(SRP: data mapping; OCP: extendable for new mappings)*                                                                                               |

---

## 4.2 Explanation of SOLID Principles Applied

### **Single Responsibility Principle (SRP)**  

- `DockController` handles only API routing and input/output translation.  
- `DockService` orchestrates domain logic, manages persistence and mapping.  
- `Dock` applies validation and business rules (e.g., `UpdateName`, `AddVesselType`).  
- `DockHistory` records state changes to maintain a full audit trail.  
- `DockRepository` deals exclusively with persistence logic.  
- `UnitOfWork` ensures atomic operations (create + history insertion).  

---

### **Open/Closed Principle (OCP)**  

- Adding new change types to `DockHistory` (e.g., “DeactivateDock”) doesn’t break existing logic.  
- `DockService` can be extended to support additional operations (e.g., batch update) without modifying current methods.  

---

### **Liskov Substitution Principle (LSP)**  

- Any implementation of `IDockRepository` (e.g., SQL, in-memory) can replace another without changing the service or controller.  

---

### **Interface Segregation Principle (ISP)**  

- Each repository exposes only the operations it needs (no generic “fat” interfaces).  
- `IDockRepository` focuses on `Dock` persistence, not unrelated entities.  

---

### **Dependency Inversion Principle (DIP)**  

- `DockService` and `DockController` depend on abstractions (`IDockRepository`, `IUnitOfWork`), not concrete classes.  
- `DockController` depends on the `IDockService` abstraction, enabling mocking in tests and easy replacement of service implementations.

## 4.3 Sequence Diagram

(![sdUS2.2.3.svg](SequenceDiagram.svg))