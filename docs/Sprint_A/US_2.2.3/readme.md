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

### 4.1 Rationale

# Dock System Responsibilities (SOLID)

| Interaction ID | Responsibility Question                               | Responsible Class     | Justification with SOLID Principles                                                                                       |
|----------------|-------------------------------------------------------|----------------------|----------------------------------------------------------------------------------------------------------------------------|
| R1             | Who initiates dock creation/update?                  | `DockController`     | Handles incoming HTTP requests. *(SRP: UI/API responsibility)*                                                             |
| R2             | Who coordinates the creation/update process?        | `DockService`        | Coordinates domain logic and persistence, **and transforms DTOs to domain objects and vice-versa**. *(SRP: business flow & data mapping; OCP: easy to extend for new DTOs)* |
| R3             | Who represents the dock entity?                     | `Dock`               | Encapsulates attributes and business rules. *(SRP: domain model; OCP: extensible)*                                         |
| R4             | Who persists docks in the database?                 | `IDockRepository`    | Interface defines persistence contract. *(SRP: persistence abstraction; DIP: depends on abstraction, not concrete class)* |
| R5             | Who implements the dock persistence?                | `DockRepository`     | Stores and retrieves dock entities. *(SRP: persistence implementation)*                                                  |
| R6             | Who defines the dock identity?                      | `DockId`             | Strongly-typed identity. *(SRP: encapsulates identity logic)*                                                             |
| R7             | Who ensures transaction consistency?                | `UnitOfWork`         | Commits changes atomically. *(SRP: transaction management)*                                                               |
| R8             | Who defines the data transfer object for docks?     | `DockDTO`            | Represents dock data for communication layers. *(SRP: data transfer; OCP: can extend without modifying domain)*           |
| R9             | Who transforms between DockDTO and Dock entity?     | `DockService`        | Converts `DockDTO` ↔ `Dock` when sending/receiving data. *(SRP: mapping; OCP: easy to extend to new DTOs)*               |

### 4.2 Explanation of SOLID Principles Applied

**Single Responsibility Principle (SRP)**

- `Dock` holds only business rules and state.
- `DockService` coordinates logic and calls repositories, and transforms DTOs.
- `DockRepository` handles persistence.
- `DockController` handles HTTP/API requests.
- `UnitOfWork` manages transaction consistency.
- `DockDTO` encapsulates data for communication between layers.

**Open/Closed Principle (OCP)**

- `Dock` can evolve with new attributes or business rules without modifying existing code.
- `DockService` can be extended to handle new DTO transformations or workflows without changing existing methods.
- `IDockRepository` allows new query methods without affecting service logic.

**Liskov Substitution Principle (LSP)**

- Any implementation of `IDockRepository` can replace another without affecting `DockService` or `UnitOfWork`.

**Interface Segregation Principle (ISP)**

- `IDockRepository` defines only methods relevant to dock persistence (e.g., `GetByNameOrLocationAsync`), not unrelated operations.
- Clients (`DockService`) depend only on the specific repository interface they use, avoiding fat interfaces.

**Dependency Inversion Principle (DIP)**

- `DockService` depends on abstractions (`IDockRepository`), not concrete implementations.
- `DockController` depends on `DockService` abstraction, allowing easy testing and substitution.


### 4.3 Sequence Diagram (SD)

### 4.4 Class Diagram (CD)
