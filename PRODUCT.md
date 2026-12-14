# Product

<!-- impeccable:product-schema 1 -->

## Platform
web

## Stack
Plain HTML/CSS/JavaScript served by the existing Express app.

## Users
Project reviewers and software team members who plan and track assigned work.

## Product Purpose
Demonstrate the TaskFlow task and project management API through a compact browser interface. A reviewer can create tasks, assign team members, set project and priority, update status, search, filter, and delete.

## Positioning
A course project demonstrating Node.js, Express routing, CRUD, and logger middleware.

## Operating Context
Runs locally from the project folder. Task data is stored in a JSON file for single-process demonstration use.

## Capabilities and Constraints
Task CRUD, assignee/project names, status and priority, filtering/search, pagination, validation, logger, OpenAPI, and Postman collection. It is not a production multi-user service and has no authentication or relational database.

## Evidence on Hand
The Express API, browser demo, OpenAPI document, Postman collection, and automated API tests are included. Demo content uses illustrative task names.

## Product Principles
- Keep the reviewer path short and understandable.
- Show real API requests and persisted task changes.
- Preserve the course project's required REST API and middleware focus.

## Accessibility & Inclusion
Use semantic HTML, visible focus states, labels for form controls, and layouts that work on narrow screens.
