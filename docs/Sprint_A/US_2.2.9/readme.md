# US 2.2.6 Update a Vessel Visit Notification.

## 1. Context

- As a Shipping Agent Representative, I want to change / complete a Vessel
  Visit Notification while it is still in progress, so that I can correct errors or
  withdraw requests if necessary.

### 1.1 List of issues
- Analysis #53
- Design #54
- Test #55
- Implementation #73

---

## 2. Requirements

**US 2.2.8** – As a Shipping Agent Representative, I want to change / complete a Vessel
Visit Notification while it is still in progress, so that I can correct errors or
withdraw requests if necessary.

### 2.1 Customer specifications and clarifications

*From the specifications document:*

> Shipping Agent Representative: responsible for submitting Vessel Visit notifications and
> associated Cargo Manifests for vessels they are authorized to represent. They can update or
> cancel notifications before approval, provide required documentation, and monitor the status of
> approved visits

### 2.2 Acceptance Criteria

- **US2.2.2.6** Status can be maintained "in progress" or changed to "submitted / approval pending" by the
  representative

### 2.3 Dependencies/References

- **US2.2.5** As a Shipping Agent Representative, I want to create/submit a Vessel Visit
  Notification, so that the vessel berthing and subsequent (un)loading
  operations at the port are scheduled and planned in space and timely
  manner.

### 2.4 Input and Output Data

**Input/Output data**

*Typed data:*
- ETA / ETD (datetime)
- Cargo Manifest (structured list of containers)
- Container ID (string, ISO 6346:2022 format)
- Crew Information (name, citizen ID, nationality)
- Notification Status (enum: in progress, submitted)

*Selected data:*
- Already existing Vessel Notification

**Output Data:**
- Success or failure message of the operation.

### 2.5 System Sequence Diagram (SSD)


---

## 3. Analysis

To update Vessel Visit Notification, the following must be considered:

...

---

## 4. Design

### 4.1 Rationale

| Interaction ID | Responsibility Question                                        | Responsible Class                        | Justification with SOLID Principles                                                |
|----------------|----------------------------------------------------------------|------------------------------------------|------------------------------------------------------------------------------------|
| R1             | Who initiates Vessel Visit Notification update?                | `VesselVisitNotificationController` | Handles incoming HTTP requests. *(SRP: UI/API responsibility)*                     |
| R2             | Who coordinates the update process?                            | `VesselVisitNotificationService`                   | Coordinates domain logic and persistence. *(SRP: business flow)*                   |
| R3             | Who represents the Vessel Visit Notification entity?           | `VesselVisitNotification`                          | Encapsulates attributes and business rules. *(SRP: domain model; OCP: extensible)* |
| R4             | Who persists Vessel Visit Notification in the database? | `VesselVisitNotificationRepository`                | Stores and retrieves dock entities. *(SRP: persistence)*                           |
| R5             | Who defines the Vessel Visit Notification identity?     | `VesselVisitNotificationId`                        | Strongly-typed identity. *(SRP: encapsulates identity logic)*                      |
| R6             | Who ensures transaction consistency?                           | `UnitOfWork`                             | Commits changes atomically. *(SRP: transaction management)*                        |

### 4.2 Explanation of SOLID Principles Applied

**Single Responsibility Principle (SRP)**
- `VesselVisitNotification` holds only business rules and state.
- `VesselVisitNotificationService` coordinates logic and calls repositories.
- `VesselVisitNotification
**Open/Closed Principle (OCP)**
- `Vessel Visit Notification` can evolve with new attributes without breaking logic.

### 4.3 Sequence Diagram (SD)


### 4.4 Class Diagram (CD)


