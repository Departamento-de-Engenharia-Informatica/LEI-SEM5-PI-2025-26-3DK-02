# US 2.2.7 Review and Approve/Reject Vessel Visit Notifications

## 1. Context

As a Port Authority Officer, I want to review pending Vessel Visit Notifications and approve or reject them, so that docking schedules remain under port control.

### 1.1 List of issues

- Analysis: #59
- Design: #60
- Implement: #62
- Test: #63

---

## 2. Requirements

**US 2.2.7** – As a Port Authority Officer, I want to review pending Vessel Visit Notifications and approve or reject them, so that docking schedules remain under port control.

### 2.1 Customer specifications and clarifications

*From the specifications document:*

> A Vessel Visit represents the planned arrival and departure of a vessel at the port, including associated operations such as cargo loading and unloading.  
> The process begins when a shipping agent representative submits a Vessel Visit notification for an authorized vessel, providing key information such as expected arrival (ETA), departure (ETD), cargo type and volume, and any special handling requirements.  
> The Port Authority reviews the notification and decides to approve or reject it. If the visit is rejected, a reason must be provided to the agent, such as missing documentation or dock unavailability.  
> If the visit is approved, a dock is assigned, potentially with support from an intelligent algorithm that considers pending visits, vessel type, dock capacity, and other operational constraints.

### 2.2 Acceptance Criteria

- **US2.2.7.1** When a notification is approved, the officer must assign a (temporary) dock on which the vessel should berth.
- **US2.2.7.2** When a notification is rejected, the officer must provide a reason for rejection (e.g., information is missing).
- **US2.2.7.3** If rejected, the shipping agent representative might review / update the notification for a further new decision.
- **US2.2.7.4** All decisions (approve/reject) must be logged with timestamp, officer ID, and decision outcome for auditing purposes.

### 2.3 Dependencies/References

- **2.2.8.** As a Shipping Agent Representative, I want to create/submit a Vessel Visit
  Notification, so that the vessel berthing and later (un)loading
  operations at the port are scheduled and planned in a space and timely
  manner.
- **2.2.3.** As a Port Authority Officer, I want to register and update docks, so that the
  system accurately reflects the docking capacity of the port.
-

### 2.4 Input and Output Data

**Input/Output data**

*Typed data:*
- Approval Decision (boolean)
- Rejection Reason (string)

*Selected data:*
- Pending Vessel Visit Notifications (reference)
- Dock assigned (reference)
- Vessel Type (reference)

**Output Data:**
- Approval or rejection message sent to Shipping Agent
- Updated visit status (approved/rejected)
- Audit log entry of decision
- Dock assignment record
- Triggered scheduling workflow for Logistics Operator


### 2.5 System Sequence Diagram (SSD)

![sdUS2.2.7.svg](SystemSequenceDiagram.svg)

---

## 3. Analysis

To review and approve/reject Vessel Visit Notifications, the following must be considered:

- Only authorized vessels and agents may submit notifications.
- Notifications must include all required data (ETA, ETD, cargo, crew).
- Approval triggers dock assignment and operational planning.
- Rejection must include a clear reason.
- All decisions must be logged for traceability.
- The system must support dynamic reassignment if conditions change.

---

## 4. Design

### 4.1 Rationale

| Interaction ID | Responsibility Question                 | Responsible Class       | Justification with SOLID Principles                                                |
|----------------|-----------------------------------------|-------------------------|------------------------------------------------------------------------------------|
| R1             | Who initiates the review process?       | `VisitReviewController` | Handles incoming HTTP requests. *(SRP: UI/API responsibility)*                     |
| R2             | Who coordinates the review logic?       | `VisitReviewService`    | Coordinates domain logic and persistence. *(SRP: business flow)*                   |
| R3             | Who represents the Vessel Visit entity? | `VesselVisit`           | Encapsulates attributes and business rules. *(SRP: domain model; OCP: extensible)* |
| R4             | Who persists visit decisions?           | `VesselVisitRepository` | Stores and retrieves visit entities. *(SRP: persistence)*                          |
| R5             | Who assigns docks?                      | `DockAssignmentService` | Applies algorithmic or manual dock assignment. *(SRP: domain logic)*               |
| R6             | Who sends notifications?                | `NotificationService`   | Sends messages to agents. *(SRP: communication)*                                   |
| R7             | Who logs decisions?                     | `DecisionLog`           | Records actions for traceability. *(SRP: logging responsibility)*                  |

### 4.2 Explanation of SOLID Principles Applied

**Single Responsibility Principle (SRP)**
- `VesselVisit` holds only business rules and state.
- `VisitReviewService` coordinates logic and calls other services.
- `VesselVisitRepository` handles persistence.
- `NotificationService` handles communication.
- `DecisionLog` handles logging.

**Open/Closed Principle (OCP)**
- `VesselVisit` can evolve with new attributes.
- `VisitReviewService` can be extended with new decision rules.

## 4.3 Sequence Diagram

(![sdUS2.2.7.svg](SequenceDiagram.svg))