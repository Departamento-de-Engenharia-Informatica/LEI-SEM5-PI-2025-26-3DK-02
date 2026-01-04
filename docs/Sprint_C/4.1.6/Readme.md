# US 4.1.6 – Query Resource Allocation Summary

## 1. Context
As a **Logistics Operator**, I want to **query the total allocation time of a specific resource** (e.g., crane, dock, or staff) for a given period, so that I can **assess resource utilization and workload distribution**.

### 1.1 List of Issues
- **Analysis:** #147
- **Design:** #147
- **Implement:** #147
- **Test:** #147

---

## 2. Requirements

### 2.1 Acceptance Criteria

- **US4.1.6.1**  
  The REST API must provide endpoints **aggregating Operation Plan data** by resource and period.

- **US4.1.6.2**  
  Returned data must include:
    - Total allocated time (in minutes)
    - Number of operations

- **US4.1.6.3**  
  The SPA must display results in a **summary table**.

- **US4.1.6.4**  
  Data must **only include saved Operation Plans** (status: 'SAVED').

---

## 2.3 Input and Output Data

### Input Data

**Query parameters**
- Resource Type (DOCK, CRANE, STAFF)
- Resource ID
- Start Date (ISO 8601 format: YYYY-MM-DD)
- End Date (ISO 8601 format: YYYY-MM-DD)

### Output Data
- **ResourceSummary DTO** containing:
    - Resource Type
    - Resource ID
    - Total Allocated Time (minutes)
    - Number of Operations
    - Start Date
    - End Date

---

## 2.4 System Sequence Diagram (SSD)

![sdUS4.1.6.svg](svg/us4.1.6_SSD.svg)

---

## 3. Analysis

### Aggregation Logic
Implementation of MongoDB aggregation pipeline to:
- Filter Operation Plans by date range and status ('SAVED')
- Unwind resources array
- Match specific resource type and ID
- Calculate total allocated time and count operations

### Read-Only Query
This US is a **read-only operation** with no state changes.  
The summary is calculated **on-demand** from existing Operation Plans.

### Domain Logic
The **duration calculation** and **aggregation** are handled by the **Repository layer** using MongoDB aggregation framework to ensure performance with large datasets.

### Data Consistency
Only Operation Plans with status **'SAVED'** are included in the calculation to ensure accurate reporting of confirmed allocations.

---

## 4. Design

### 4.1 Rationale

| Interaction ID | Responsibility Question | Responsible Class / Component | Justification (SOLID) |
|---------------|-------------------------|-------------------------------|----------------------|
| R1 | Who initiates the resource query? | `ResourceSummaryComponent` | Manages UI form state and user interactions. **(SRP)** |
| R2 | Who validates query parameters? | `ResourceSummaryService` (Backend) | Ensures data integrity before processing. **(SRP)** |
| R3 | Who performs the aggregation? | `ResourceSummaryRepo` | Implements database-specific aggregation queries. **(SRP)** |
| R4 | Who calculates the summary? | MongoDB Aggregation Pipeline | Delegates complex calculations to the database layer. **(Performance)** |
| R5 | Who transforms aggregation results to domain? | `ResourceSummary` (Domain Entity) | Encapsulates business rules and validation. **(SRP)** |
| R6 | Who transforms domain to DTO? | `ResourceSummaryMap` | Decouples domain from API contract. **(SRP)** |

---

### 4.2 Explanation of SOLID Principles Applied

#### Single Responsibility Principle (SRP)
- The `ResourceSummary` domain entity is solely responsible for:
    - Validation of resource summary data
    - Business logic (e.g., average time per operation)
- `ResourceSummaryComponent` only handles:
    - User input collection
    - Display of results

#### Open / Closed Principle (OCP)
- The aggregation logic is **extensible**
- New resource types or calculation methods can be added **without modifying existing code**

#### Dependency Inversion Principle (DIP)
- `ResourceSummaryService` depends on the `IResourceSummaryRepo` interface
- Allows changing aggregation strategy (e.g., MongoDB → SQL → in-memory cache) without impacting service logic

#### Interface Segregation Principle (ISP)
- `IResourceSummaryRepo` exposes only the `getSummary()` method
- No unnecessary CRUD operations for a read-only query

---

### 4.3 Sequence Diagram

![sdUS4.1.6.svg](svg/us4.1.6_SD.svg)