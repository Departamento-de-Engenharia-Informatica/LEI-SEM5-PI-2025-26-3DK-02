# US 2.2.4 Register and Update Storage Areas

## 1. Context

 - As a Port Authority Officer, I want to register and update storage areas, so 
that (un)loading and storage operations can be assigned to the correct locations.

### 1.1 List of issues
- Analysis: #38
- Design: #39
- Implement: #40
- Test: #41  

## 2. Requirements

**US 2.2.4** – As a Port Authority Officer, I want to register and update storage areas, so that (un)loading and storage operations can be assigned to the correct locations.

### 2.1 Customer specifications and clarifications

*From the specifications document:*

> Storage areas must be uniquely identified and characterized by a unique identifier, type (e.g., yard, warehouse), and location within the port.  
> Storage areas must define their maximum capacity and current occupancy, both measured in TEUs (Twenty-foot Equivalent Units).  
> By default, a storage area serves all docks in the port. However, some storage areas (particularly yards) may be restricted to serve only a subset of docks, typically those geographically closer.  
> Complementary information, such as the distance between docks and storage areas, must be manually recorded to support future logistics planning and optimization.  

### 2.2 Acceptance Criteria:

- US2.2.4.1 Each storage area must have a unique identifier (code), type (e.g., yard, warehouse), and location within the port.
- US2.2.4.2 Storage areas must specify maximum capacity (in TEUs) and current occupancy.
- US2.2.4.3 By default, a storage area serves the entire port (i.e., all docks). However, some storage areas (namely yards) may be constrained to serve only a few docks, usually the closest ones.
- US2.2.4.4 Complementary information, such as the distance between docks and storage areas, must be manually recorded to support future logistics planning and optimization.
- US2.2.4.5 Updates to storage areas must not allow the current occupancy to exceed maximum capacity.
- US2.2.4.6 The system must prevent reducing maximum capacity below current occupancy.
- US2.2.4.7 Active storage areas must be marked as inactive before deletion.
- US2.2.4.8 The system must indicate the success or failure of the operation.

### 2.3 Dependencies/References:

- **US2.2.3** - Register and update docks (required for dock-storage area associations).
- **US2.2.1** - Create and update vessel types (for understanding port operations context).

### 2.4 Input and Output Data

**Input/Output data**

*Typed data:*
- Storage Area Code (string, unique identifier)
- Description (string)
- Location (string)
- Type (enum: Yard, Warehouse, Other)
- Max Capacity (integer, in TEUs)
- Current Occupancy (integer, in TEUs)
- Port Scope (boolean - serves all docks or specific docks)
- Distance to associated docks (decimal, in meters)

*Selected data:*
- Associated Docks (list of dock IDs)

**Output Data:**
- Success or failure message of the operation.
- Created/Updated storage area information including all attributes, list of served docks with distances, and active status.
- List of storage areas (for queries).

### 2.5 System Sequence Diagram (SSD)

![System Sequence Diagram](C4_Diagrams/svg/SystemSequenceDiagram.svg)

---

## 3. Analysis

To register and update storage areas, the following must be considered:

- A storage area must always contain **code, type, location, maximum capacity, and current occupancy**.
- Storage areas must be **active by default** when created.
- Updating a storage area must only be possible if it is **active**.
- The system must enforce: **CurrentOccupancy ≤ MaxCapacity** at all times.
- The system must prevent **reducing maximum capacity below current occupancy**.
- By default, a storage area serves **all docks** in the port.
- Some storage areas (particularly **yards**) may be restricted to serve only a **subset of docks**.
- **Distance information** between docks and storage areas must be recorded for future logistics planning.
- Storage areas must be searchable and filterable by type and location.
- The system must ensure **referential integrity** between docks and storage areas.

---

## 4. Design

### 4.1 Rationale

| Interaction ID | Responsibility Question                             | Responsible Class             | Justification with SOLID Principles                                                                                   |
|----------------|-----------------------------------------------------|-------------------------------|-----------------------------------------------------------------------------------------------------------------------|
| R1             | Who initiates storage area creation/update?         | `StorageAreaController`       | The API controller handles incoming HTTP requests. **(SRP: UI/API responsibility)**                                   |
| R2             | Who coordinates the creation/update process?        | `StorageAreaService`          | Service layer coordinates domain logic and persistence. **(SRP: business flow responsibility, DIP: uses abstractions)**|
| R3             | Who represents the storage area entity?             | `StorageArea`                 | Encapsulates attributes and business rules. **(SRP: domain model responsibility; OCP: can evolve without modification)**|
| R4             | Who persists storage areas in the database?         | `StorageAreaRepository`       | Responsible for storing and retrieving entities. **(SRP: persistence responsibility; LSP: interchangeable repos)**     |
| R5             | Who defines the storage area identity?              | `StorageAreaId`               | Strongly-typed identity for storage areas. **(SRP: encapsulates identity logic)**                                       |
| R6             | Who manages dock-storage area relationships?        | `StorageAreaDockRelation`     | Maintains mapping between docks and storage areas with distance. **(SRP: relationship management)**                    |
| R7             | Who ensures transaction consistency?                | `UnitOfWork`                  | Commits changes atomically. **(SRP: transaction management responsibility)**                                           |

---

### 4.2 Explanation of SOLID Principles Applied

**Single Responsibility Principle (SRP)**  
- `StorageArea` only holds business rules and state.  
- `StorageAreaService` only coordinates business logic and calls repositories.  
- `StorageAreaRepository` only handles persistence.  

**Open/Closed Principle (OCP)**  
- `StorageArea` can evolve with new attributes without breaking existing logic.  
- Service can be extended with new queries (e.g., filter by capacity) without modifying core code.  

**Liskov Substitution Principle (LSP)**  
- Repository interfaces (`IStorageAreaRepository`) can be replaced with other implementations (e.g., mock, in-memory, EF Core).  

**Interface Segregation Principle (ISP)**  
- Repository exposes only the operations needed for storage area management, avoiding bloated interfaces.  

**Dependency Inversion Principle (DIP)**  
- `StorageAreaService` depends on repository **interfaces**, not concrete classes, ensuring flexibility and testability.  

---

### 4.3 Sequence Diagram (SD)

![Sequence Diagram](C4_Diagrams/svg/SequenceDiagram.svg)

### 4.4 Class Diagram (CD)

![Class Diagram](C4_Diagrams/svg/CD.svg)

### 4.5 C4 Diagrams

#### 4.5.1 Context Diagram

![C4 Context Diagram](C4_Diagrams/svg/Context.svg)

#### 4.5.2 Container Diagram

![C4 Container Diagram](C4_Diagrams/svg/Container.svg)

#### 4.5.3 Component Diagram

![C4 Component Diagram](C4_Diagrams/svg/Component.svg)

---
