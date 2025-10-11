# US 2.2.5 Register a new shipping agent organizations

## 1. Context

- As a Port Authority Officer, I want to register new shipping agent
organizations, so that they can operate within the port’s digital system.

### 1.1 List of issues
- Analysis: #42
- Design: #43
- Implement: #44 
- Test: #45

---

## 2. Requirements

**US 2.2.5** – As a Port Authority Officer, I want to register new shipping agent
organizations, so that they can operate within the port’s digital system.

### 2.1 Customer specifications and clarifications

*From the specifications document:*  

- A Shipping Agent Organization represents a company authorized to act on behalf of vessels and manage their port-related activities.

- Each organization must be uniquely identified and must have at least one representative responsible for submitting and managing vessel visit notifications.
Representatives serve as the interface between the organization and the Port Authority, receiving notifications about approvals, rejections, and system updates.

- All contact data (email and phone number) must be valid and used for authentication and communication.

### 2.2 Acceptance Criteria

- **US2.2.5.1** Each organization must have at least an identifier, legal and alternative names, an address, and its tax number.

- **US2.2.5.2** Each organization must include at least one representative at the time of registration.

- **US2.2.5.3** Representatives must be registered with name, citizen ID, nationality, email, and phone number.

- **US2.2.5.4** Email and phone number are used for system notifications, including approval decisions and the authentication process 

### 2.3 Dependencies/References

# Dependes on:
- **US2.2.1** Create and update vessel types

# Referenced by:
- **US2.2.6** – Register and manage representatives of a shipping agent organization (requires an existing organization).

- **US2.2.8** - 

- **US2.2.9** - 

- **US2.2.10** - 


### 2.4 Input and Output Data

**Input/Output data**

*Typed data:*
- Organization Identifier (String)
- Legal Name (String)
- Alternative Name (String)
- Adress (String)
- Task Number (int)
- Name (String)
- Citizen ID (int)
- Nationality (String)
- Email (String)
- Phone Number (int)

*Selected Data*
- Organization Type (String)
- Post Authority Officer (String)

**Output Data:**
- Confirmation of successful or failure registration

- Generated unique organization ID

- Created representative account(s)

- Notification sent to representative (email/SMS)

### 2.5 System Sequence Diagram (SSD)

[System Sequence Diagram (SSD)](docs/US_2.2.4/svg/SSD.svg)

## 3. Analysis

To register a new shipping agent organization, the system must ensure:

- Each organization is **uniquely identified** (by ID or tax number).

- Each has **at least one representative** to ensure communication.

- **Email and phone validation** are mandatory for authentication and notifications.

- The system must **prevent duplicates** (same tax number or name).

- Data must be **stored securely** for future audit and authentication. 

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
