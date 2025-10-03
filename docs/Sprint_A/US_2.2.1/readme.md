# US 2.2.1 Create and Update Vessel Types

## 1. Context

 - As a Port Authority Officer, I want to create and update vessel types, so 
that vessels can be classified consistently and their operational constraints 
are properly defined.

### 1.1 List of issues
- Analysis: #26
- Design: #27
- Implement: #28
- Test: #29

---

## 2. Requirements

**US 2.2.1** – As a Port Authority Officer, I want to create and update vessel types, so that vessels can be classified consistently and their operational constraints are properly defined.  

### 2.1 Customer specifications and clarifications

*From the specifications document:*

> Vessel types must include attributes such as name, description, capacity, and operational constraints (e.g., maximum number of rows, bays, and tiers).  
> Vessel types must be available for reference when registering vessel records.  
> Vessel types must be searchable and filterable by name and description.  

### 2.2 Acceptance Criteria:

- US2.2.1.1 The system must allow the Port Authority Officer to create vessel types.  
- US2.2.1.2 The system must allow the Port Authority Officer to update vessel types.  
- US2.2.1.3 Vessel types must include the following attributes:  
  - Name  
  - Description  
  - Capacity  
  - Maximum Rows  
  - Maximum Bays  
  - Maximum Tiers  
- US2.2.1.4 Vessel types must be available for selection/reference when registering vessels.  
- US2.2.1.5 The system must allow searching and filtering vessel types by name and description.  
- US2.2.1.6 The system must indicate the success or failure of the operation.  

### 2.3 Dependencies/References:

- Existing vessel registration module (requires vessel types to be referenced).  
- Database schema for vessel classification.  

### 2.4 Input and Output Data

**Input/Output data**

*Typed data:*
- Vessel Type Name (string)  
- Vessel Type Description (string)  
- Capacity (integer)  
- Maximum Rows (integer)  
- Maximum Bays (integer)  
- Maximum Tiers (integer)  

*Selected data:*
- Vessel Type when registering a vessel.  

**Output Data:**
- Success or failure message of the operation.  
- List of vessel types filtered/searched by name or description.  

### 2.5 System Sequence Diagram (SSD)

## 3. Analysis

To create and update vessel types, the following must be considered:

- A vessel type must always contain **name, description, capacity, and constraints (rows, bays, tiers)**.  
- Vessel types must be **active by default** when created.  
- Updating a vessel type must only be possible if it is **active**.  
- Vessel types must be searchable and filterable by name or description.  
- Vessel types must be retrievable when creating vessel records.  
- The system must ensure consistency between vessel records and their assigned vessel type.  

---

## 4. Design

### 4.1 Rationale

| Interaction ID | Responsibility Question                           | Responsible Class             | Justification with SOLID Principles                                                                                   |
|----------------|---------------------------------------------------|--------------------------------|-----------------------------------------------------------------------------------------------------------------------|
| R1             | Who initiates vessel type creation/update?        | `VesselTypesController`        | The API controller handles incoming HTTP requests. **(SRP: UI/API responsibility)**                                   |
| R2             | Who coordinates the creation/update process?      | `VesselTypeService`            | Service layer coordinates domain logic and persistence. **(SRP: business flow responsibility, DIP: uses abstractions)**|
| R3             | Who represents the vessel type entity?            | `VesselType`                   | Encapsulates attributes and business rules. **(SRP: domain model responsibility; OCP: can evolve without modification)**|
| R4             | Who persists vessel types in the database?        | `VesselTypeRepository`         | Responsible for storing and retrieving entities. **(SRP: persistence responsibility; LSP: interchangeable repos)**     |
| R5             | Who defines the vessel type identity?             | `VesselTypeId`                 | Strongly-typed identity for vessel types. **(SRP: encapsulates identity logic)**                                       |
| R6             | Who ensures transaction consistency?              | `UnitOfWork`                   | Commits changes atomically. **(SRP: transaction management responsibility)**                                           |

---

### 4.2 Explanation of SOLID Principles Applied

**Single Responsibility Principle (SRP)**  
- `VesselType` only holds business rules and state.  
- `VesselTypeService` only coordinates business logic and calls repositories.  
- `VesselTypeRepository` only handles persistence.  

**Open/Closed Principle (OCP)**  
- `VesselType` can evolve with new attributes without breaking existing logic.  
- Service can be extended with new queries (e.g., filter by capacity) without modifying core code.  

**Liskov Substitution Principle (LSP)**  
- Repository interfaces (`IVesselTypeRepository`) can be replaced with other implementations (e.g., mock, in-memory, EF Core).  

**Interface Segregation Principle (ISP)**  
- Repository exposes only the operations needed for vessel type management, avoiding bloated interfaces.  

**Dependency Inversion Principle (DIP)**  
- `VesselTypeService` depends on repository **interfaces**, not concrete classes, ensuring flexibility and testability.  

---

### 4.3 Sequence Diagram (SD)


---

### 4.4 Class Diagram (CD)





