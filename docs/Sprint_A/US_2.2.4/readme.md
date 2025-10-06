# US 2.2.4 Register and Update Storage Areas

## 1. Context

- As a Port Authority Officer, I want to register and update storage areas so that (un)loading and storage operations can be assigned to the correct locations.

### 1.1 List of issues
- Analysis: #38  
- Design: #39  
- Implement: #40  
- Test: #41  

---

## 2. Requirements

**US 2.2.4** – As a Port Authority Officer, I want to register and update storage areas, so that (un)loading and storage operations can be assigned to the correct locations.

### 2.1 Customer specifications and clarifications

*From the specifications document:*  



- Each storage area must be uniquely identified and characterized by:
  - A **unique identifier**
  - A **type** (e.g., yard, warehouse)
  - A **location** within the port

- Each storage area must define:
  - Its **maximum capacity**, measured in **TEUs** (Twenty-foot Equivalent Units)
  - Its **current occupancy**, also in TEUs

- By default, a storage area serves **all docks** in the port
- Some storage areas — particularly **yards** — may be restricted to serve only a **subset of docks**, typically those geographically closer

- **Complementary information**, such as the **distance between docks and storage areas**, must be manually recorded to support future logistics planning and optimization

- When updating a storage area, the system must **prevent the current occupancy from exceeding the maximum capacity**

### 2.2 Acceptance Criteria

- **US2.2.4.1** Each storage area must have a unique identifier, type (e.g., yard, warehouse), and location
within the port.
- **US2.2.4.2** Storage areas must specify maximum capacity (in TEUs) and current occupancy. 
- **US2.2.4.3** By default, a storage area serves the entire port (i.e., all docks). However, some storage areas
(namely yards) may be constrained to serve only a few docks, usually the closest ones.  
- **US2.2.4.4** Complementary information, such as the distance between docks and storage areas, must be
manually recorded to support future logistics planning and optimization.  
- **US2.2.4.5** Updates to storage areas must not allow the current occupancy to exceed maximum capacity. 

### 2.3 Dependencies/References

- **US2.2.3** Register and update docks.  
- **US2.2.1** Create and update vessel types

### 2.4 Input and Output Data

**Input/Output data**

*Typed data:*
- Storage Area ID 
- Type 
- Location 
- Max Capacity
- Current Occupancy
- Distance to associated docks

*Selected data:*
- Associated Docks

**Output Data:**
- Success or failure message of the operation.  
- List of storage areas filtered/searched by type, location, or dock association.

### 2.5 System Sequence Diagram (SSD)

[System Sequence Diagram (SSD)](docs/US_2.2.4/svg/SSD.svg)

## 3. Analysis

To create and update storage areas, the following must be considered:

- Each storage area must have unique identification and key attributes defining its physical and operational characteristics.  
- The system must track capacity and occupancy in TEUs for consistency with container logistics.  
- Associations between storage areas and docks are optional but relevant for optimization and resource planning.  
- Updates must not violate physical constraints (e.g., capacity limits).  
- Complementary data (distances) are used for planning algorithms in future sprints.  
- Referential integrity between docks and storage areas must be maintained.  

---

## 4. Design

### 4.1 Rationale

| Interaction ID | Responsibility Question                             | Responsible Class           | Justification with SOLID Principles                                                |
|----------------|-----------------------------------------------------|-----------------------------|------------------------------------------------------------------------------------|
| R1             | Who initiates storage area creation/update?         | `StorageAreaController`     | Handles incoming HTTP requests. *(SRP: UI/API responsibility)*                     |
| R2             | Who coordinates the creation/update process?        | `StorageAreaService`        | Coordinates business logic and persistence. *(SRP: business flow)*                 |
| R3             | Who represents the storage area entity?             | `StorageArea`               | Encapsulates attributes and business rules. *(SRP: domain model; OCP: extensible)* |
| R4             | Who persists storage areas in the database?         | `StorageAreaRepository`     | Handles storage and retrieval. *(SRP: persistence)*                                |
| R5             | Who defines the storage area identity?              | `StorageAreaId`             | Encapsulates identity logic. *(SRP: unique identification)*                         |
| R6             | Who manages relationships between docks and areas?  | `DockStorageAssociation`    | Maintains mapping between docks and storage areas. *(SRP: relationship entity)*    |
| R7             | Who ensures transaction consistency?                | `UnitOfWork`                | Commits changes atomically. *(SRP: transaction management)*                        |

### 4.2 Explanation of SOLID Principles Applied

**Single Responsibility Principle (SRP)**  
- `StorageArea` contains only state and business rules.  
- `StorageAreaService` orchestrates validation and persistence.  
- `StorageAreaRepository` deals only with data storage.  

**Open/Closed Principle (OCP)**  
- New storage types or attributes can be added without modifying core logic.  

**Liskov Substitution Principle (LSP)**  
- `Yard` and `Warehouse` could extend `StorageArea` without breaking behavior.  

**Interface Segregation Principle (ISP)**  
- Repositories and services expose only necessary methods (e.g., `findByType`, `findByDock`).  

**Dependency Inversion Principle (DIP)**  
- High-level modules depend on abstractions (interfaces), not concrete classes.  

### 4.3 Sequence Diagram (SD)

[Sequence Diagram (SSD)](docs/US_2.2.4/svg/SD.svg)

### 4.4 Class Diagram (CD)

[Class Diagram (CD)](docs/US_2.2.4/svg/CD.svg)

---
