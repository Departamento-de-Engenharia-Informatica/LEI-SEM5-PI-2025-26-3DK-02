# US 4.1.7 Create a Vessel Visit Execution

## 1. Context

- As a Logistics Operator, I want to create a Vessel Visit Execution (VVE)
  record when a vessel arrives at the port, so that the actual start of
  operations can be logged and monitored.

### 1.1 List of issues
- Analysis: #196
- Design: #197
- Implement: #198
- Test: #199

---

## 2. Requirements

### 2.1 Customer specifications and clarifications

*From the specifications document:*

> 

*From the customer's perspective:*

### 2.2 Acceptance Criteria:

- US4.1.7.1 The REST API must allow creating a new VVE referencing an existing VVN.
- US4.1.7.2 The system must allow the Port Authority Officer to update vessel types.
- US4.1.7.3 Recorded fields must include:
    - Vessel identifier
    - Actual arrival time at the port
    - Creator user ID
    - Automatic VVE identifier
- US4.1.7.4 The SPA must easy the VVE creation using available VVN information.
- US4.1.7.5 Once created, the VVE must be marked as “In Progress.”

### 2.3 Dependencies/References:

- **US2.2.8** - Create/submit a Vessel Visit Notification (VVN)
- **US4.1.2** - Automatically generate and store Operation Plans for all Vessel Visit Notifications (VVNs) scheduled for a given day using one of the available scheduling algorithms

### 2.4 Input and Output Data

**Input/Output data**

*Typed data:*
- Actual arrival time at the port
- Creator user ID

*Selected data:*
- Vessel identifier

**Output Data:**
- Success or failure message of the operation.

### 2.5 System Sequence Diagram (SSD)

---

## 3. Analysis

To create and update vessel types, the following must be considered:

- A VVE must always reference an existing Vessel Visit Notice (VVN).
- A VVE must store the vessel identifier, the actual arrival time, and the creator user ID.
- A VVE must be assigned an automatically generated identifier, following the same pattern used for VVN identifiers.
- A VVE must be created with its initial status set to “In Progress”.
- A VVE can only be created if the corresponding VVN exists and is valid.
- The SPA must simplify VVE creation by pre-filling relevant information from the selected VVN.
- The system must ensure data consistency between VVN and VVE, particularly regarding vessel information.

---

## 4. Design

### 4.1 Rationale

| Interaction ID | Responsibility Question                           | Responsible Class             | Justification with SOLID Principles                                                                                   |
|----------------|---------------------------------------------------|--------------------------------|-----------------------------------------------------------------------------------------------------------------------|


---

### 4.2 Explanation of SOLID Principles Applied


---

