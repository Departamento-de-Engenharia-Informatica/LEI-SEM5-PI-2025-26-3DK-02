# US 2.2.12 Register and Manage Physical Resources

## 1. Context

 - As a Logistics Operator, I want to register and manage physical resources 
(create, update, deactivate), so that they can be accurately considered during 
planning and scheduling operations.

### 1.1 List of issues
- Analysis: #67
- Design: #68
- Implement: #69
- Test: #77  

---

## 2. Requirements

**US 2.2.12** – As a Logistics Operator, I want to register and manage physical resources (create, update, deactivate), so that they can be accurately considered during planning and scheduling operations.

### 2.1 Customer specifications and clarifications

*From the specifications document:*

> Physical resources include cranes (ship-to-shore cranes fixed at docks, yard gantry cranes mobile), trucks (terminal tractors for container transport), and other equipment directly involved in vessel and yard operations.  
> Each resource must have a unique alpha-numeric code as primary identifier and a clear description for identification.  
> Operational capacity varies by resource type: cranes measure containers per hour, trucks measure containers per trip and average speed.  
> Resources can be optionally associated with specific docks or storage areas (assigned area).  
> Resources must track current availability status (active, inactive, under maintenance), setup time in minutes before operations, qualification requirements for staff certifications, and operational window for weekly availability periods.  
> Deactivation/reactivation must preserve all historical data for audit and planning purposes.  
> Resources must be searchable and filterable by code, description, resource type, and status.  

### 2.2 Acceptance Criteria:

- US2.2.12.1 Resources include cranes (fixed and mobile), trucks, and other equipment directly involved in vessel and yard operations.
- US2.2.12.2 Each resource must have a unique alpha-numeric code and a description.
- US2.2.12.3 Each resource must store its operational capacity, which varies according to the kind of resource, and, if any, the assigned area (e.g., Dock A, Yard B).
- US2.2.12.4 Additional properties must include: current availability status (active, inactive, under maintenance), setup time (in minutes) if relevant before starting operations, and staff qualification requirements ensuring only properly certified staff can be scheduled with the resource.
- US2.2.12.5 Deactivation/reactivation must not delete resource data but preserve it for audit and historical planning purposes.
- US2.2.12.6 Resources must be searchable and filterable by code, description, kind of resource, status.
- US2.2.12.7 The system must indicate the success or failure of the operation.

### 2.3 Dependencies/References:

- **US2.2.11** - Register and manage operating staff members (staff must match qualification requirements).
- **US2.2.13** - Register and manage qualifications (resources require qualification references).
- **US2.2.4** - Register and update storage areas (resources may be assigned to these areas).

### 2.4 Input and Output Data

**Input/Output data**

*Typed data:*
- Resource Code (string, unique alpha-numeric identifier)
- Description (string)
- Type (enum: Crane, Truck, Equipment, Other)
- Operational Capacity (integer)
- Status (enum: Active, Inactive, UnderMaintenance)
- Setup Time (integer, minutes, optional)
- Assigned Area (Guid, optional)

*Selected data:*
- Required Qualifications (list of qualification names/IDs)

**Output Data:**
- Success or failure message of the operation.
- Created/Updated resource information including all attributes, qualifications, and active status.
- List of resources filtered/searched by code, type, or status.

### 2.5 System Sequence Diagram (SSD)

![System Sequence Diagram](C4_Diagrams/svg/SystemSequenceDiagram.svg)

---

## 3. Analysis

To register and manage physical resources, the following must be considered:

- A physical resource must always contain **code, description, type, operational capacity, and status**.
- Resources must be **active by default** when created with Status = Active.
- Updating a resource must only be possible if it is **active**.
- The system must support different **resource types**: Crane, Truck, Equipment, Other.
- **Operational capacity** varies by resource type and determines workload limits.
- Resources can be **optionally associated with areas** (docks or storage areas).
- **Setup time** impacts scheduling and must be recorded when relevant.
- **Qualification requirements** ensure only authorized staff can operate each resource.
- Deactivation must not remove the resource record but mark it as **inactive** to preserve audit data.
- Resources must be searchable and filterable by **code, description, type, and status**.
- The system must ensure **referential integrity** between resources, areas, and qualifications.  

---

## 4. Design

### 4.1 Rationale

| Interaction ID | Responsibility Question                              | Responsible Class              | Justification with SOLID Principles                                                                                   |
|----------------|------------------------------------------------------|--------------------------------|-----------------------------------------------------------------------------------------------------------------------|
| R1             | Who initiates resource management actions?           | `PhysicalResourceController`   | The API controller handles incoming HTTP requests. **(SRP: UI/API responsibility)**                                   |
| R2             | Who coordinates the create/update/deactivate flow?   | `PhysicalResourceService`      | Service layer coordinates domain logic and persistence. **(SRP: business flow responsibility, DIP: uses abstractions)**|
| R3             | Who represents the resource entity?                  | `PhysicalResource`             | Encapsulates attributes and business rules. **(SRP: domain model responsibility; OCP: can evolve without modification)**|
| R4             | Who persists resources in the database?              | `PhysicalResourceRepository`   | Responsible for storing and retrieving entities. **(SRP: persistence responsibility; LSP: interchangeable repos)**     |
| R5             | Who defines the resource identity?                   | `PhysicalResourceId`           | Strongly-typed identity for physical resources. **(SRP: encapsulates identity logic)**                                 |
| R6             | Who ensures transaction consistency?                 | `UnitOfWork`                   | Commits changes atomically. **(SRP: transaction management responsibility)**                                           |

---

### 4.2 Explanation of SOLID Principles Applied

**Single Responsibility Principle (SRP)**  
- `PhysicalResource` only holds business rules and state.  
- `PhysicalResourceService` only coordinates business logic and calls repositories.  
- `PhysicalResourceRepository` only handles persistence.  

**Open/Closed Principle (OCP)**  
- `PhysicalResource` can evolve with new resource types or attributes without breaking existing logic.  
- Service can be extended with new queries (e.g., filter by assigned area) without modifying core code.  

**Liskov Substitution Principle (LSP)**  
- Repository interfaces (`IPhysicalResourceRepository`) can be replaced with other implementations (e.g., mock, in-memory, EF Core).  

**Interface Segregation Principle (ISP)**  
- Repository exposes only the operations needed for resource management, avoiding bloated interfaces.  

**Dependency Inversion Principle (DIP)**  
- `PhysicalResourceService` depends on repository **interfaces**, not concrete classes, ensuring flexibility and testability.  

---

### 4.3 Sequence Diagrams (SD)

#### 4.3.1 Create Physical Resource

![Sequence Diagram - Create](C4_Diagrams/svg/SequenceDiagram.svg)

#### 4.3.2 Update Physical Resource

![Sequence Diagram - Update](C4_Diagrams/svg/SequenceDiagram_Update.svg)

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

