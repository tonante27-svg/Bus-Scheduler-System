# 🚌 Tour Bus Operations & Maintenance Management System


A Salesforce application designed to model and manage the operational workflow of a tour bus transportation company.

This project combines Lightning Web Components (LWC), Screen Flows, Scheduled Flows, Apex, Salesforce data modeling, and enterprise Apex design patterns to create an end-to-end transportation management solution.

>Portfolio Project — Original Application Design
>
>This application was independently conceived and designed as a >Salesforce development project. The business processes, application >architecture, and implementation approach were my own and were not >derived from a Salesforce Trailhead project.


## 📋 Project Overview

The application is organized around three primary business processes:

1. **Route Creation** — Administrative process for creating and managing bus routes.
2. **Route Scheduling** — Automated process for generating scheduled trips from existing bus routes.
3. **Passenger Ticketing** — Guided ticketing process used by ticket agents to schedule passengers on available routes.
4. **Bus Maintenance** — Process to determine the availability and outages of buses in the fleet.
   
The application uses Lightning Web Components to provide customized user interfaces within Salesforce Flow, allowing the standard Flow experience to be tailored to the requirements of the transportation business.

---

## 🏗️ Application Architecture

The solution combines several Salesforce technologies rather than relying on a single development approach.
	
| **Salesforce Technology** | **Purpose** |
| :--- | :--- |
| Lightning Web Components | Custom user interfaces embedded within Flow screens |
| Screen Flows | Guided administrative and ticketing workflows |
| Scheduled Flow | Automated creation of route schedule records |
| Apex | Custom business logic and server-side processing |
| Salesforce Data Model | Represents routes, schedules, buses, passengers, and operational records |
| Salesforce Security | Controls access to administrative functionality |

--- 

## 🗺️ 1. Route Creation

The Route Creation process provides an administrative interface for establishing the bus routes that will be used throughout the application.

The process is designed around the concept that routes are the reusable foundation for future scheduled trips.

Once a route has been created, it becomes available to the scheduling process rather than requiring administrators to manually recreate route information for every scheduled trip.

Key Concepts
* Administrative route creation
* Reusable bus route records
* Custom Flow user interface
* Lightning Web Components embedded in Flow
* Separation between route definition and individual scheduled trips

** Route Creation Flow**
Administrator
      │
      ▼
Route Creation Wizard
      │
      ▼
Create Bus Route
      │
      ▼
Route Available for Scheduling

---

## 📅 2. Automated Route Scheduling

The scheduling process was designed to eliminate repetitive manual creation of individual route schedule records.

A Scheduled Flow evaluates existing bus route records and creates scheduled route records for the configured operating days and time slots.

The current scheduling model creates route schedules for:

### Operating Days

* Friday
* Saturday
* Sunday

### Available Time Slots

* 9:00 AM
* 11:00 AM
* 1:00 PM
* 3:00 PM
* 5:00 PM

This means that a single configured bus route can become multiple available scheduled trips without requiring an administrator to manually enter each schedule.

### Scheduling Concept
```
Existing Bus Route
        │
        ▼
Scheduled Flow
        │
        ├── Friday
        │    ├── 9:00 AM
        │    ├── 11:00 AM
        │    ├── 1:00 PM
        │    ├── 3:00 PM
        │    └── 5:00 PM
        │
        ├── Saturday
        │    ├── 9:00 AM
        │    ├── 11:00 AM
        │    ├── 1:00 PM
        │    ├── 3:00 PM
        │    └── 5:00 PM
        │
        └── Sunday
             ├── 9:00 AM
             ├── 11:00 AM
             ├── 1:00 PM
             ├── 3:00 PM
             └── 5:00 PM
```

This automation demonstrates how Salesforce Flow can be used to transform relatively static business configuration into operational records required by downstream processes.

---

## 🎟️ 3. Passenger Ticketing

The Ticketing process provides a guided experience for creating passenger ticket records.

Passengers are represented by Salesforce Contact records, allowing the ticketing process to operate within Salesforce's existing customer/person data model.

The Ticket Agent Wizard guides the user through the ticketing process rather than requiring the agent to manually navigate through multiple Salesforce records.

Ticketing Workflow
```
Ticket Agent
     │
     ▼
Ticket Agent Wizard
     │
     ▼
Select Route
     │
     ▼
Select Available Schedule
     │
     ▼
Select Passenger / Contact
     │
     ▼
Create Ticket
```

The goal is to make the Salesforce interface behave more like a purpose-built transportation application while retaining Salesforce as the underlying platform.

---

## 🧩 Lightning Web Components + Flow

One of the primary design decisions in this project was to use Lightning Web Components as custom screen components within Salesforce Flows.

Rather than accepting the default appearance and interaction model of Flow screens, custom components are used to create a more application-specific experience.

The components support the:

Bus Route Creation process
Bus Routing process
Ticket Agent Wizard

This approach demonstrates how Salesforce Flow and LWC can be combined:

                 Salesforce Flow
                       │
          ┌────────────┴────────────┐
          │                         │
    Standard Flow             Custom LWC
      Elements                Screen Components
          │                         │
          └────────────┬────────────┘
                       │
                 Business Process

---

## ⚙️ Apex Development

The application also incorporates Apex for server-side business logic.

The Apex implementation was designed with maintainability and Salesforce platform constraints in mind rather than placing all application behavior directly inside Flow.

Areas explored in the project include:

* Apex classes
* Database operations
* Exception handling
* Unit testing
* Salesforce governor-limit considerations
* CRUD/FLS considerations
* Separation of business logic from database operations

---

## 🔐 Security & Access

Administrative functionality is intended to be available only to designated users with the appropriate Salesforce permissions.

The application separates administrative functionality from operational functionality such as passenger ticketing.

Access considerations include:

Salesforce user permissions
Permission-set-based access
Object permissions
Field-level security
Administrative versus operational functionality

The intent is to make security part of the application architecture rather than treating it as an afterthought.

---

## 🧪 Testing

Apex functionality is supported by automated tests designed to verify application behavior and business requirements.

Testing is an important part of the project because Salesforce development is constrained by platform requirements such as:

* Required Apex code coverage
* Governor limits
* Database transaction behavior
* Security considerations
 * Positive and negative execution paths

The project has also been evaluated using Salesforce's automated code-analysis requirements.

---

## 📸 Application Screenshots

### Bus Mainenance

![Bus Creation](images/Tour_Bus_Creation_Screen.jpg)

> Administrative interface used to add new buses to the bus scheduling roster.

---

### Bus Mainenance

![Bus Maintenance](images/Tour_Bus_Maint_Screen.jpg)

> Administrative interface used to check the repair status of existing buses.

---

### Route Creation

![Bus Route Creation](images/Bus_Route_Creator_Screen.jpg)

> Administrative interface used to create and configure bus routes.

---

### Bus Route Scheduling

![Bus Route Scheduler](images/Bus_Route_Scheduler_Screen.jpg)

> Scheduled automation creates available trip records from existing bus routes.

---

### Ticket Agent Wizard

![Bus Ticket Master Screen](images/Tour_Bus_Ticket_Master_Screen.jpg)

> Guided interface used by ticket agents to select routes, schedules, and passengers.

---

### Salesforce Data Model

![Bus and Route Object Schema](images/Bus_and_Route_Schema_Objects.jpg)

> Data model supporting the relationship between routes, scheduled trips, buses, passengers, and ticketing processes.

---

## 🛠️ Technology Stack
* Salesforce Platform
* Apex
* Lightning Web Components
* Salesforce Flow
* Scheduled Flow
* SOQL
* Salesforce Data Model
* Salesforce Security & Permissions
* Apex Unit Testing
* Git / GitHub

---

## 💡 Engineering Goals

This project was built to explore how a real-world transportation business process could be translated into a Salesforce application.

Rather than focusing solely on individual Salesforce features, the project explores the complete development process:
```
Business Requirements
        ↓
Data Model
        ↓
User Experience
        ↓
Flow + LWC
        ↓
Apex Business Logic
        ↓
Transaction Management
        ↓
Security
        ↓
Automated Testing
        ↓
Git / GitHub Development Workflow
```
---

## 📚 What This Project Demonstrates

This project demonstrates experience with:

Translating a business process into a Salesforce solution
Salesforce data modeling
Lightning Web Component development
Screen Flow development
Scheduled Flow automation
Apex development
Apex testing
Salesforce security concepts
Separation of business logic and data operations
Git feature-branch development
Documentation of a complete Salesforce application

---

## 🚀 Future Enhancements

Potential future development could include:

* Bus maintenance work-order management
* Bus availability and service-status tracking
* Passenger capacity management
* Ticket cancellation and modification workflows
* Additional operational dashboards
* Route utilization reporting
* Maintenance scheduling integration
* Enhanced administrative reporting
* Additional LWC-based user experiences

---

## 👨🏽‍💻 About This Project

This project represents an independently designed Salesforce application created to demonstrate practical Salesforce development skills through a realistic business scenario.

The application is intentionally broader than a single Salesforce feature. It combines Flow, LWC, Apex, data modeling, automation, security, testing, and Git-based development practices into a cohesive business application.

The project is part of my Salesforce development portfolio and reflects my approach to designing maintainable solutions for real-world business requirements.
