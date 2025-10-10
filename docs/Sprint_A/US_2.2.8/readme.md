# US 2.2.8 Creates and Submits Vessel Visit Notification

## 1. Context

As a Shipping Agent Representative, I want to create/submit a Vessel Visit Notification, so that the vessel berthing and later (un)loading operations at the port are scheduled and planned in a space and timely manner.

### 1.1 List of issues

- Analysis: #47
- Design: #48
- Implement: #52
- Test: #66

---

## 2. Requirements

**US 2.2.8** – As a Shipping Agent Representative, I want to create/submit a Vessel Visit Notification, so that the vessel berthing and later (un)loading operations at the port are scheduled and planned in a space and timely manner.

### 2.1 Customer specifications and clarifications

*From the specifications document:*

> A Vessel Visit represents the planned arrival and departure of a vessel at the port, including associated operations such as cargo loading and unloading.  
> The process begins when a Shipping Agent Representative submits a Vessel Visit Notification for an authorized vessel, providing key information such as ETA, ETD, cargo type and volume, and any special handling requirements.  
> Cargo Manifests are submitted together with the notification and include structured information about containers (ID, contents, position).  
> Containers must be identified using the ISO 6346:2022 standard.  
> Crew information (name, citizen ID, nationality) may be required for compliance with security protocols, especially when handling hazardous cargo.  
> Notifications may remain in an “in progress” state if cargo data is incomplete and must be explicitly marked as “submitted” when ready for approval.

### 2.2 Acceptance Criteria

- **US2.2.8.1** The Cargo Manifest data for unloading and/or loading is included.
- **US2.2.8.2** The system must validate that referred containers identifiers comply with the ISO 6346:2022 standard.
- **US2.2.8.3** Information about the crew (name, citizen id, nationality) might be requested, when necessary, for compliance with security protocols.
- **US2.2.8.4** Vessel Visit Notifications might become at an "in progress" status (e.g. cargo information is incomplete) to be further update/completed.
- **US2.2.8.5** When completed / ready for asking approval, the agent is required to change its state to "submitted".

### 2.3 Dependencies/References

- **2.2.1.** As a Port Authority Officer, I want to create and update vessel types, so
  that vessels can be classified consistently and their operational constraints
  are properly defined.
### 2.4 Input and Output Data

**Input/Output data**

*Typed data:*
- Vessel Visit ID (UUID)
- ETA / ETD (datetime)
- Cargo Manifest (structured list of containers)
- Container ID (string, ISO 6346:2022 format)
- Crew Information (name, citizen ID, nationality)
- Notification Status (enum: in progress, submitted)

*Selected data:*
- Vessel (reference)

**Output Data:**
- Success or failure message of the operation
- Validation errors (e.g., invalid container ID)
- Notification status update

### 2.5 System Sequence Diagram (SSD)

---

## 3. Analysis

To create and submit Vessel Visit Notifications, the following must be considered:

- Only authorized Shipping Agent Representatives may submit notifications.
- Notifications must include ETA, ETD, cargo manifest, and vessel identification.
- Container IDs must comply with ISO 6346:2022.
- Crew information may be required depending on a cargo type.
- Notifications may be saved in the "in progress" state and updated later.
- Submission triggers a validation and approval workflow.

---

## 4. Design

### 4.1 Rationale

| Interaction ID | Responsibility Question                           | Responsible Class / Component                 | Justification with SOLID Principles                                                    |
|----------------|---------------------------------------------------|-----------------------------------------------|----------------------------------------------------------------------------------------|
| R1             | Who initiates the notification creation?          | `VesselVisitNotificationsController`         | Receives HTTP requests from the UI/API. *(SRP: UI/API responsibility)*                |
| R2             | Who coordinates the notification creation logic? | `VesselVisitNotificationService`             | Maps DTOs to entities, handles aggregates, calls repository. *(SRP: business flow)*   |
| R3             | Who represents the Vessel Visit entity?          | `VesselVisitNotification`                     | Encapsulates business rules, aggregates CargoManifests and CrewInfo. *(SRP; OCP)*    |
| R4             | Who represents the Cargo Manifest?               | `CargoManifest`                               | Encapsulates manifest type, containers, total count. *(SRP: domain entity)*           |
| R5             | Who represents individual containers?            | `Container`                                   | Maintains container info and location; validates ISO6346. *(SRP: domain entity)*      |
| R6             | Who represents the crew?                         | `CrewInfo` & `PersonInfo`                     | Holds captain, crew members, and security details. *(SRP: domain entity)*             |
| R7             | Who persists notifications?                      | `IVesselVisitNotificationRepository`         | Interface for CRUD operations on VesselVisitNotification. *(SRP: persistence)*        |
| R8             | Who validates business rules (e.g., cargo limit) | `VesselVisitNotification` entity             | Throws `BusinessRuleValidationException` if rules violated. *(SRP: domain logic)*    |
| R9             | Who transforms between entities and DTOs?       | `VesselVisitNotificationService`             | Converts nested DTOs (CrewInfoDto, CargoManifestDto, ContainerDto) ↔ entities.        |
| R10            | Who handles transactions?                        | `IUnitOfWork`                                | Commits changes to the database. *(SRP: persistence transaction management)*          |
| R11            | Who handles exceptions and validation feedback?  | `VesselVisitNotificationsController`         | Catches exceptions and returns HTTP response with meaningful messages. *(SRP: API)*  |
| R12            | Who can extend for future operations?            | Service / Entities                            | Can add new attributes (e.g., hazard handling, special instructions) without breaking existing code. *(OCP)* |

### 4.2 Explanation of SOLID Principles Applied

**Single Responsibility Principle (SRP)**  
- `VesselVisitNotification` handles domain rules and state (aggregates CargoManifests and CrewInfo).  
- `CargoManifest` and `Container` manage their own business logic (limits, ISO validation).  
- `VesselVisitNotificationService` coordinates domain logic and transformations between DTOs and entities.  
- `VesselVisitNotificationsController` handles HTTP requests and exception responses.  
- `IVesselVisitNotificationRepository` and `IUnitOfWork` handle persistence.  

**Open/Closed Principle (OCP)**  
- Entities can evolve with new attributes (e.g., `SpecialInstructions`, hazardous cargo levels) without changing service logic.  
- Service methods can be extended to include new business validations or event triggers.  

**Interface Segregation Principle (ISP)**  
- `IVesselVisitNotificationRepository` exposes only CRUD operations relevant to vessel visit notifications.  
- Each service (e.g., logging, container validation) exposes only operations it needs.  

**Dependency Inversion Principle (DIP)**  
- Services depend on abstractions (`IVesselVisitNotificationRepository`, `IUnitOfWork`) instead of concrete classes.  


### 4.3 Sequence Diagram (SD)

### 4.4 Class Diagram (CD)
