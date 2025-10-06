# US 2.2.11 Register and Manage Operating Staff Members

## 1. Context

- As a Logistics Operator, I want to register and manage operating staff members (create, update, deactivate), so that the system can accurately reflect staff availability and ensure that only qualified personnel are assigned to resources during scheduling.

### 1.1 List of issues
- Analysis: #61 
- Design: #64  
- Implement: #65  
- Test: #75  

---

## 2. Requirements

**US 2.2.11** – As a Logistics Operator, I want to register and manage operating staff members (create, update, deactivate), so that the system can accurately reflect staff availability and ensure that only qualified personnel are assigned to resources during scheduling.

### 2.1 Customer specifications and clarifications

*From the specifications document:*  

**Staff Member Attributes:**
- **Unique mecanographic number (ID)** - primary identifier
- **Short name** - for quick identification
- **Contact details** - email and phone for notifications and communication
- **Qualifications** - certifications required for operating specific resources
- **Operational window** - weekly availability schedule (e.g., "Monday-Friday, 08:00-16:00")
- **Current status** - available, unavailable (leave, training), or temporarily reassigned

**Management Rules:**
- **Deactivation/reactivation** must preserve all historical data for audit and planning purposes
- **Search and filtering** capabilities by ID, name, status, and qualifications
- **Qualification validation** - staff can only be assigned to resources matching their qualifications

### 2.2 Acceptance Criteria

- **US2.2.11.1** Each staff member must have a unique mecanographic number (ID), short name, contact
details (email, phone), qualifications, operational window, and current status (e.g., available,
unavailable).  
- **US2.2.11.2** Deactivation/reactivation must not delete staff data but preserve it for audit and historical
planning purposes.
- **US2.2.11.3** Staff members must be searchable and filterable by id, name, status, and qualifications.   

### 2.3 Dependencies/References

- **US2.2.12** Register and manage physical resources (staff must match qualification requirements).  
- **US2.2.13** Register and manage qualifications (staff require valid qualification references).  

### 2.4 Input and Output Data

**Input/Output data**

*Typed data:*
- Mecanographic ID 
- Name
- Email
- Phone
- Operational Window 
- Status 

*Selected data:*
- Qualifications

**Output Data:**
- Success or failure message of the operation.  
- List of staff filtered/searched by ID, name, status, or qualification.  

### 2.5 System Sequence Diagram (SSD)

[System Sequence Diagram (SSD)](docs/US_2.2.11/svg/SSD.svg)

---

## 3. Analysis

To register and manage staff members, the following must be considered:

- Each staff member must have a unique ID and contact details for communication and scheduling.  
- Qualifications determine which tasks and resources the staff can be assigned to.  
- Operational windows are required for time-based scheduling and workload management.  
- Deactivation must not remove the staff record but mark it as inactive to preserve audit data.  
- Searching and filtering by status or qualifications supports planning and allocation.  
- Referential integrity must be preserved between staff, resources, and qualifications.  

---

## 4. Design

### 4.1 Rationale

| Interaction ID | Responsibility Question                              | Responsible Class        | Justification with SOLID Principles                                                |
|----------------|------------------------------------------------------|--------------------------|------------------------------------------------------------------------------------|
| R1             | Who initiates staff management actions?              | `StaffController`        | Handles incoming HTTP requests. *(SRP: UI/API responsibility)*                     |
| R2             | Who coordinates staff creation/update/deactivation?  | `StaffService`           | Coordinates business logic and persistence. *(SRP: business flow)*                 |
| R3             | Who represents the staff entity?                     | `StaffMember`            | Encapsulates staff attributes and business rules. *(SRP: domain model)*            |
| R4             | Who persists staff in the database?                  | `StaffRepository`        | Handles data storage and retrieval. *(SRP: persistence)*                           |
| R5             | Who defines the staff identity?                      | `StaffId`                | Encapsulates unique mecanographic number logic. *(SRP: identity handling)*         |
| R6             | Who manages staff-qualification relations?           | `StaffQualification`     | Maintains association between staff and qualifications. *(SRP: relationship)*      |
| R7             | Who ensures transactional consistency?               | `UnitOfWork`             | Commits all changes atomically. *(SRP: transaction management)*                    |

### 4.2 Explanation of SOLID Principles Applied

**Single Responsibility Principle (SRP)**  
- `StaffMember` holds only data and rules about staff.  
- `StaffService` manages logic and persistence coordination.  
- `StaffRepository` isolates data access.  

**Open/Closed Principle (OCP)**  
- New staff attributes or states can be added without breaking existing logic.  

**Liskov Substitution Principle (LSP)**  
- Specialized subclasses (e.g., `Operator`, `Technician`) could extend `StaffMember` safely.  

**Interface Segregation Principle (ISP)**  
- Repository and service expose only relevant operations (e.g., `findByStatus`, `findByQualification`).  

**Dependency Inversion Principle (DIP)**  
- High-level logic depends on abstractions (`IStaffRepository`, `IQualificationService`), not implementations.  

### 4.3 Sequence Diagram (SD)

[Sequence Diagram (SD)](docs/US_2.2.11/svg/SD.svg)

### 4.4 Class Diagram (CD)

[Class Diagram (CD)](docs/US_2.2.11/svg/CD.svg)

---

