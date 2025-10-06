# US 2.2.12 Register and Manage Physical Resources

## 1. Context

- As a Logistics Operator, I want to register and manage physical resources (create, update, deactivate), so that they can be accurately considered during planning and scheduling operations.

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

**Resource Types & Categories:**
- **Cranes:** Ship-to-shore (STS) cranes (fixed at docks), yard gantry cranes (mobile)
- **Trucks:** Terminal tractors for container transport between docks, yards, and warehouses
- **Other equipment:** Equipment directly involved in vessel and yard operations

**Core Resource Attributes:**
- **Unique alpha-numeric code** - primary identifier
- **Description** - clear identification of the resource
- **Operational capacity** - type-dependent measurement:
  - Cranes: containers per hour
  - Trucks: containers per trip + average speed
- **Assigned area** - optional association with specific docks or storage areas

**Operational Properties:**
- **Current availability status:** active, inactive, under maintenance
- **Setup time** - preparation time in minutes before operations
- **Qualification requirements** - staff certifications needed to operate the resource
- **Operational window** - weekly availability periods (shifts, maintenance windows)

**Management Rules:**
- **Deactivation/reactivation** preserves all historical data for audit and planning
- **Search and filtering** by code, description, resource type, status, and location

### 2.2 Acceptance Criteria

- **US2.2.12.1** Resources include cranes (fixed and mobile), trucks, and other equipment directly involved in
vessel and yard operations..  
- **US2.2.12.2** Each resource must have a unique alpha-numeric code and a description.   
- **US2.2.12.3** Each resource must store its operational capacity, which varies according to the kind of
resource, and, if any, the assigned area (e.g., Dock A, Yard B).  
- **US2.2.12.4** Additional properties must include:
  - Current availability status (active, inactive, under maintenance).
  - Setup time (in minutes), if relevant, before starting operations.
  - (Staff) Qualification requirements, ensuring only properly certified staff can be
scheduled with the resource  
- **US2.2.12.5** Deactivation/reactivation must not delete resource data but preserve it for audit and
historical planning purposes.  
- **US2.2.12.6** Resources must be searchable and filterable by code, description, kind of resource, status.  

### 2.3 Dependencies/References

- **US2.2.11** Register and manage operating staff members (staff must match qualification requirements).  
- **US2.2.13** Register and manage qualifications (resources require qualification references).  
- **US2.2.4** Register and update storage areas (resources may be assigned to these areas).  

### 2.4 Input and Output Data

**Input/Output data**

*Typed data:*
- Resource Code 
- Description 
- Kind of Resource 
- Operational Capacity 
- Status 
- Setup Time 
- Assigned Area 

*Selected data:*
- Qualification Requirements 

**Output Data:**
- Success or failure message of the operation.  
- List of resources filtered/searched by code, kind, or status.  

### 2.5 System Sequence Diagram (SSD)

[System Sequence Diagram (SSD)](docs/US_2.2.12/svg/SSD.svg)

---

## 3. Analysis

To register and manage resources, the following must be considered:

- Every resource must have a unique code for identification and tracking.  
- Operational capacity varies depending on the resource type and determines workload limits.  
- Resources are optionally associated with physical areas (e.g., docks or yards).  
- Setup time impacts scheduling and must be recorded.  
- Qualification requirements ensure only authorized staff can operate each resource.  
- Deactivation does not remove data but marks the resource as inactive to maintain historical integrity.  
- The system must allow filtering and searching resources for planning and allocation.  

---

## 4. Design

### 4.1 Rationale

| Interaction ID | Responsibility Question                            | Responsible Class           | Justification with SOLID Principles                                                |
|----------------|----------------------------------------------------|-----------------------------|------------------------------------------------------------------------------------|
| R1             | Who initiates resource management actions?         | `ResourceController`        | Handles incoming HTTP requests. *(SRP: UI/API responsibility)*                     |
| R2             | Who coordinates the create/update/deactivate flow? | `ResourceService`           | Coordinates business logic and persistence. *(SRP: business flow)*                 |
| R3             | Who represents the resource entity?                | `Resource`                  | Encapsulates resource attributes and business rules. *(SRP: domain model)*         |
| R4             | Who persists resources in the database?            | `ResourceRepository`        | Manages storage and retrieval. *(SRP: persistence)*                                |
| R5             | Who defines the resource identity?                 | `ResourceCode`              | Encapsulates code uniqueness logic. *(SRP: identity management)*                   |
| R6             | Who manages resource-qualification associations?   | `ResourceQualification`     | Links resources to qualification requirements. *(SRP: relationship entity)*        |
| R7             | Who ensures atomic transactions?                   | `UnitOfWork`                | Commits all changes atomically. *(SRP: transaction management)*                    |

### 4.2 Explanation of SOLID Principles Applied

**Single Responsibility Principle (SRP)**  
- `Resource` encapsulates state and rules for physical resources.  
- `ResourceService` handles orchestration and validation.  
- `ResourceRepository` isolates persistence logic.  

**Open/Closed Principle (OCP)**  
- New resource types or properties can be added without altering existing code.  

**Liskov Substitution Principle (LSP)**  
- Specialized resources (e.g., `FixedCrane`, `MobileCrane`) can extend `Resource` safely.  

**Interface Segregation Principle (ISP)**  
- Repositories and services expose specific interfaces for resource management and searching.  

**Dependency Inversion Principle (DIP)**  
- Higher-level components depend on abstractions (`IResourceRepository`, `IQualificationService`).  

### 4.3 Sequence Diagram (SD)

[Sequence Diagram (SD)](docs/US_2.2.12/svg/SD.svg)

### 4.4 Class Diagram (CD)

[Class Diagram (CD)](docs/US_2.2.12/svg/CD.svg) 

---

