# US 2.2.6 Create representatives of shipping agent organizations.

## 1. Context

- As a Port Authority Officer, I want to register and manage representatives
  of a shipping agent organization (create, update, deactivate), so that the
  right individuals are authorized to interact with the system on behalf of their
  organization.

### 1.1 List of issues
- Analysis #46
- Design #49
- Implementation #50
- Test #51

---

## 2. Requirements

**US 2.2.6** – As a Port Authority Officer, I want to register and manage representatives
of a shipping agent organization (create, update, deactivate), so that the
right individuals are authorized to interact with the system on behalf of their
organization.

### 2.1 Customer specifications and clarifications

*From the specifications document:*

> A modern port is organized into distinct areas to facilitate the arrival, (un)loading, storage, and departure of vessels efficiently.  
> The main parts include docks (or quays) where vessels berth for loading and unloading operations.  
> Each dock has its own number of STS cranes (Ship-to-Shore), which are fixed and define the maximum number of cranes available for operations.  
> The Port Authority is responsible for managing these facilities, ensuring that docks are allocated appropriately.  
> Docks must be searchable and filterable by name, vessel type, and location.

### 2.2 Acceptance Criteria

- **US2.2.2.6** Each representative must be associated with exactly one shipping agent organization.
- **US2.2.2.6** Required representative details include name, citizen ID, nationality, email, and phone
  number.
- 
### 2.3 Dependencies/References

- **US2.2.5** As a Port Authority Officer, I want to register new shipping agent
  organizations, so that they can operate within the port’s digital system.

### 2.4 Input and Output Data

**Input/Output data**

*Typed data:*
- Name
- Citizen ID
- Nationality 
- Email
- Phone number
- Shipping Agent

*Selected data:*
- Already existing Shipping Agent

**Output Data:**
- Success or failure message of the operation.

### 2.5 System Sequence Diagram (SSD)


---

## 3. Analysis

To create and update Representative of shipping agent, the following must be considered:

...

---

## 4. Design

### 4.1 Rationale

| Interaction ID | Responsibility Question                                        | Responsible Class                          | Justification with SOLID Principles                                                |
|----------------|----------------------------------------------------------------|--------------------------------------------|------------------------------------------------------------------------------------|
| R1             | Who initiates ship representative organization register?       | `RepresentativeShipOrganizationController` | Handles incoming HTTP requests. *(SRP: UI/API responsibility)*                     |
| R2             | Who coordinates the register process?                          | `RepresentativeShipOrganizationService`                     | Coordinates domain logic and persistence. *(SRP: business flow)*                   |
| R3             | Who represents the Ship Representative Organization entity?    | `RepresentativeShipOrganization`                            | Encapsulates attributes and business rules. *(SRP: domain model; OCP: extensible)* |
| R4             | Who persists Ship Representative Organization in the database? | `RepresentativeShipOrganizationRepository`                  | Stores and retrieves dock entities. *(SRP: persistence)*                           |
| R5             | Who defines the Ship Representative Organization identity?     | `RepresentativeShipOrganizationId`                          | Strongly-typed identity. *(SRP: encapsulates identity logic)*                      |
| R6             | Who ensures transaction consistency?                           | `UnitOfWork`                               | Commits changes atomically. *(SRP: transaction management)*                        |

### 4.2 Explanation of SOLID Principles Applied

**Single Responsibility Principle (SRP)**
- `ShipRepresentativeOrganization` holds only business rules and state.
- `ShipRepresentativeOrganizationService` coordinates logic and calls repositories.
- `ShipRepresentativeOrganizationRepository` handles persistence.

**Open/Closed Principle (OCP)**
- `Ship Representative Organization` can evolve with new attributes without breaking logic.

### 4.3 Sequence Diagram (SD)


### 4.4 Class Diagram (CD)


