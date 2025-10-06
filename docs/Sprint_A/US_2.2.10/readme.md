# US 2.2.10 View Status of Vessel Visit Notifications

## 1. Context

- As a Shipping Agent Representative, I want to view the status of all my submitted Vessel Visit Notifications (in progress, pending, approved with current dock assignment, or rejected with reason), so that I am always informed about the decisions of the Port Authority.

### 1.1 List of issues
- Analysis: #56 
- Design: #57
- Implement: #58
- Test #74  

---

## 2. Requirements

**US 2.2.10** – As a Shipping Agent Representative, I want to view the status of all my submitted Vessel Visit Notifications, so that I am always informed about the decisions of the Port Authority.

### 2.1 Customer specifications and clarifications

*From the specifications document:*  

> The Shipping Agent Representative may also view the status of Vessel Visit Notifications submitted by other representatives working for the same shipping agent organization.  
> Vessel Visit Notifications must be searchable and filterable by vessel, status, representative, and time.  

### 2.2 Acceptance Criteria:

- **US2.2.10.1** The system must allow a Shipping Agent Representative to view all Vessel Visit Notifications (VVNs) that they have submitted.  
- **US2.2.10.2** The system must also allow the user to view VVNs submitted by other representatives from the same shipping agent organization.  
- **US2.2.10.3** Each Vessel Visit Notification must display the following information:
  - Vessel name and IMO number  
  - Submission date and time  
  - Current status (`In Progress`, `Pending`, `Approved`, `Rejected`)  
  - Dock assignment (if approved)  
  - Rejection reason (if rejected)  
- **US2.2.10.4** The system must support filtering VVNs by:
  - Vessel name or IMO number  
  - Status  
  - Representative  
  - Submission date or time range  
- **US2.2.10.5** The system must indicate if the list is empty or if no VVNs match the filter criteria.  
- **US2.2.10.6** The system must display a clear success or error message in case of data retrieval issues.  

### 2.3 Dependencies/References:

- Vessel Visit Notification module (existing).  
- Shipping Agent and Representative models.  
- Vessel records and types (US 2.2.1, US 2.2.2).  
- Database with status tracking of visit notifications.  

### 2.4 Input and Output Data

**Input/Output data**

*Typed data:*  
- User (Shipping Agent Representative)  
- Filters: Vessel name, IMO number, status, representative, submission date/time  

**Output Data:**  
- List of Vessel Visit Notifications with attributes:
  - ID  
  - Vessel  
  - Status  
  - Dock assignment  
  - Submission timestamp  
  - Rejection reason (if applicable)  
- Success or error message if retrieval fails.  

---

## 3. Analysis

To view the status of Vessel Visit Notifications, the following must be considered:

- The user must be authenticated as a **Shipping Agent Representative**.  
- The system must return VVNs submitted by the logged-in representative and others from the same organization.  
- Filtering and searching must support multiple fields: vessel name, status, representative, and submission date/time.  
- The UI must display a **summary table or list** of VVNs with relevant details.  
- Approved notifications must include the **assigned dock**.  
- Rejected notifications must include the **reason for rejection**.  
- The system should allow sorting (e.g., by date or status).  

---

## 4. Design

### 4.1 Rationale

| Interaction ID | Responsibility Question                                | Responsible Class                     | Justification with SOLID Principles                                                                 |
|----------------|--------------------------------------------------------|---------------------------------------|-----------------------------------------------------------------------------------------------------|
| R1             | Who initiates the viewing/filtering process?           | `VesselVisitNotificationsController`  | Handles HTTP requests for retrieving and filtering VVNs. **(SRP: API responsibility)**              |
| R2             | Who coordinates retrieval and filtering?               | `VesselVisitNotificationService`      | Orchestrates domain logic and interacts with repositories. **(SRP + DIP)**                         |
| R3             | Who represents each VVN entity?                        | `VesselVisitNotification`             | Encapsulates state and relationships. **(SRP: domain model responsibility)**                        |
| R4             | Who performs data queries and filters?                 | `VesselVisitNotificationRepository`   | Provides persistence and search operations. **(SRP: persistence responsibility)**                   |
| R5             | Who determines access to organization-related VVNs?    | `UserContext` / `OrganizationService` | Handles user permissions and organization boundaries. **(SRP + ISP)**                              |

---

### 4.2 Explanation of SOLID Principles Applied

**Single Responsibility Principle (SRP)**  
- `VesselVisitNotification` only represents visit data.  
- `VesselVisitNotificationService` focuses on retrieval and filtering logic.  
- `VesselVisitNotificationRepository` handles persistence and queries.  

**Open/Closed Principle (OCP)**  
- The service can be extended with new filters or sorting logic without altering core behavior.  

**Liskov Substitution Principle (LSP)**  
- The repository interface can be replaced with another implementation (mock, in-memory, or database-backed).  

**Interface Segregation Principle (ISP)**  
- Repositories and services expose only the methods needed for viewing and filtering VVNs.  

**Dependency Inversion Principle (DIP)**  
- The service depends on repository interfaces, not concrete implementations, improving modularity and testability.  

---

### 4.3 Sequence Diagram (SD)

