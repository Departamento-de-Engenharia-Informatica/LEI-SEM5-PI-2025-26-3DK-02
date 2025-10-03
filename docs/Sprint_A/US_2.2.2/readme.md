# US 2.2.2 Register and Update Vessel Records

## 1. Context

- As a Port Authority Officer, I want to register and update vessel records, so that valid vessels can be referenced in visit notifications.

### 1.1 List of issues
- Analysis: #30  
- Design: #31  
- Implement: #32 
- Test: #33 

---

## 2. Requirements

**US 2.2.2** – As a Port Authority Officer, I want to register and update vessel records, so that valid vessels can be referenced in visit notifications.  

### 2.1 Customer specifications and clarifications

*From the specifications document:*  

> Each vessel record must include key attributes such as IMO number, vessel name, vessel type and operator/owner.  
> The system must validate that the IMO number follows the official format (seven digits with a check digit), otherwise reject it.  
> Vessel records must be searchable by IMO number, name, or operator.  

### 2.2 Acceptance Criteria:

- **US2.2.2.1** The system must allow the Port Authority Officer to create vessel records.  
- **US2.2.2.2** The system must allow the Port Authority Officer to update vessel records.  
- **US2.2.2.3** Vessel records must include the following attributes:  
  - IMO Number (validated, 7 digits + check digit)  
  - Vessel Name  
  - Vessel Type (reference to existing VesselType)  
  - Operator/Owner  
- **US2.2.2.4** The system must validate the IMO number format and reject invalid entries.  
- **US2.2.2.5** Vessel records must be searchable by IMO number, vessel name, or operator.  
- **US2.2.2.6** The system must indicate the success or failure of the operation.  

### 2.3 Dependencies/References:

- Vessel Types module (US 2.2.1) → vessel record must reference a valid vessel type.  
- Database schema for vessel records.  

### 2.4 Input and Output Data

**Input/Output data**

*Typed data:*  
- IMO Number (string, validated)  
- Vessel Name (string)  
- Vessel Type (id reference)  
- Operator/Owner (string)  

**Output Data:**  
- Success or failure message of the operation.  
- List of vessel records searchable by IMO, name, or operator.  

### 2.5 System Sequence Diagram (SSD)

---

## 3. Analysis

To register and update vessel records, the following must be considered:

- A vessel record must always contain **IMO number, name, type, and operator**.  
- The **IMO number validation** is mandatory (7 digits + check digit).  
- Vessel records must be **active by default** when created.  
- Updating is only possible for active vessels.  
- Vessel records must be **searchable** by IMO number, vessel name, or operator.  
- Vessel records must be retrievable for **visit notifications**.  

---

## 4. Design

### 4.1 Rationale

| Interaction ID | Responsibility Question                     | Responsible Class          | Justification with SOLID Principles                                                                 |
|----------------|---------------------------------------------|----------------------------|-----------------------------------------------------------------------------------------------------|
| R1             | Who initiates vessel record creation/update?| `VesselsController`        | The API controller handles incoming HTTP requests. **(SRP: UI/API responsibility)**                 |
| R2             | Who coordinates the creation/update process?| `VesselService`            | Service layer coordinates validation, domain logic, and persistence. **(SRP + DIP)**                |
| R3             | Who represents the vessel entity?           | `VesselRecord`             | Encapsulates vessel attributes and business rules. **(SRP: domain model responsibility)**           |
| R4             | Who persists vessel records in DB?          | `VesselRepository`         | Stores and retrieves entities. **(SRP: persistence responsibility, LSP: interchangeable repos)**    |
| R5             | Who validates IMO numbers?                  | `ImoNumber` (Value Object) | Encapsulates IMO number format and check digit validation. **(SRP, reusability, consistency)**      |
| R6             | Who ensures transaction consistency?        | `UnitOfWork`               | Commits changes atomically. **(SRP: transaction management responsibility)**                        |

---

### 4.2 Explanation of SOLID Principles Applied

**Single Responsibility Principle (SRP)**  
- `VesselRecord` holds only business rules and state.  
- `VesselService` coordinates business logic and validation.  
- `VesselRepository` handles persistence.  
- `ImoNumber` encapsulates validation.  

**Open/Closed Principle (OCP)**  
- `VesselRecord` can evolve with new attributes without breaking existing code.  
- Service can be extended with new queries (e.g., filter by operator) without modifying base logic.  

**Liskov Substitution Principle (LSP)**  
- `IVesselRepository` can be replaced with another implementation (in-memory, EF Core, mock).  

**Interface Segregation Principle (ISP)**  
- Repository exposes only needed methods (`AddAsync`, `UpdateAsync`, `SearchAsync`).  

**Dependency Inversion Principle (DIP)**  
- `VesselService` depends on repository **interfaces**, not concrete classes, ensuring flexibility and testability.  

---

### 4.3 Sequence Diagram (SD)

---

### 4.4 Class Diagram (CD)

