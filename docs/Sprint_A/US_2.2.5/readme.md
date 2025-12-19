# US 2.2.5 Register a new shipping agent organizations

## 1. Context

- As a Port Authority Officer, I want to register new shipping agent
organizations, so that they can operate within the port’s digital system.

### 1.1 List of issues
- Analysis: #42
- Design: #43
- Implement: #44 
- Test: #45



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

## Dependes on:

- **US2.2.1** Create and update vessel types

## Referenced by:

- US 2.2.6 – Register and manage representatives of a shipping agent organization.  

- US 2.2.7 – Review and approve vessel visit notifications.  


### 2.4 Input and Output Data
#### - Input Data

*Typed Data*
| Field | Type | Description |
|-------|------|-------------|
| Legal Name | string | Company’s legal name |
| Alternative Name | string | Trade or short name |
| Address | string | Company’s address |
| Tax Number | string | Unique fiscal identifier |
| Representative Ids | List\<string> | IDs of existing representatives |

*Representative (Referenced)*  
| Field | Type |
|-------|------|
| Citizen ID | string |
| Name | string |
| Nationality | string |
| Email | string |
| Phone Number | int |

#### - Selected Data
- Port Authority Officer (system user initiating the action)

#### - Output Data
- Confirmation of successful registration (HTTP 201 Created)  
- Generated unique organization ID  
- Linked representative(s) retrieved from database  
- Error messages if validation fails  


### 2.5 System Sequence Diagram (SSD)

[System Sequence Diagram (SSD)](docs/Sprint_A/US_2.2.5/C4_Diagrams/SystemSequenceDiagram.puml)

## 3. Analysis

To register a new shipping agent organization, the system must ensure:

- Each organization is **uniquely identified** (by ID or tax number).

- Each has **at least one representative** to ensure communication.

- **Email and phone validation** are mandatory for authentication and notifications.

- The system must **prevent duplicates** (same tax number or name).

- Data must be **stored securely** for future audit and authentication. 



## 4. Design
### 4.1 Rationale

| Interaction ID | Responsibility Question | Responsible Class | Justification |
|----------------|--------------------------|------------------|----------------|
| R1 | Who initiates the registration? | `ShippingAgentController` | Receives HTTP POST requests and handles the DTOs. |
| R2 | Who coordinates business logic? | `ShippingAgentService` | Implements registration workflow and validation. |
| R3 | Who represents the organization? | `ShippingAgent` | Domain aggregate root encapsulating company data. |
| R4 | Who represents the representative? | `ShippingAgentRepresentative` | Entity linked to one or more agents. |
| R5 | Who persists organization data? | `ShippingAgentRepository` | Handles persistence via EF Core. |
| R6 | Who validates representative existence? | `ShippingAgentRepresentativeRepository` | Used by service to fetch representatives from DB. |
| R7 | Who ensures transactional consistency? | `UnitOfWork` | Commits both agent and representative links atomically. |


### 4.2 Explanation of SOLID Principles Applied

**- SRP (Single Responsibility Principle)**  
Each layer/class has one responsibility — Controller handles HTTP, Service orchestrates logic, Repository handles data persistence, Domain enforces business rules.

**- OCP (Open/Closed Principle)**  
The `ShippingAgentService` can be extended for new validations (e.g., duplicate email check) without modifying existing logic.

**- LSP (Liskov Substitution Principle)**  
Interfaces (`IRepository<T>`, `IUnitOfWork`) allow different repository implementations (in-memory, EF Core) to substitute seamlessly.

**- ISP (Interface Segregation Principle)**  
Repositories expose only the methods required (`AddAsync`, `GetByIdAsync`, `GetAllAsync`).

**- DIP (Dependency Inversion Principle)**  
High-level modules (controllers/services) depend on abstractions, not on EF Core implementations, promoting testability (via mocks).


### 4.3 Sequence Diagram (SD)

[Sequence Diagram (SD)](docs/Sprint_A/US_2.2.5/C4_Diagrams/SequenceDiagram.puml)


