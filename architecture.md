# HRMS Architecture Diagrams

This document visualizes the architecture of the IT4T Solutions HRMS project using detailed diagrams.

## 1. System Context Diagram
This diagram shows the high-level flow of data between the user, the frontend, the backend, and the database.

```mermaid
graph TD
    User([User])
    
    subgraph Frontend [React Frontend - Vite + SPA]
        UI[React Components]
        Axios[Axios HTTP Client]
        UI -->|Triggers API Calls| Axios
    end
    
    subgraph Backend [ASP.NET Core Web API]
        Auth[AuthController - JWT]
        Perms[Permission Handler]
        Controllers[API Controllers]
    end
    
    subgraph Database [SQL Server Express]
        DB[(HRMS Database)]
    end

    User -->|Interacts with| UI
    Axios -->|HTTP Requests with JWT| Auth
    Axios -->|HTTP Requests| Controllers
    Controllers -->|Validates via| Perms
    Controllers -->|EF Core LINQ| DB
    Auth -->|Queries Credentials| DB
```

---

## 2. Backend Component Architecture
This diagram illustrates the N-Tier architecture pattern used within the ASP.NET Core backend.

```mermaid
graph TD
    subgraph Presentation Layer
        C[Controllers <br/> e.g., UsersController]
    end

    subgraph Business Logic Layer
        S[Services <br/> e.g., UserService]
        I[Interfaces <br/> e.g., IUserService]
        C -.->|Depends on| I
        S -.->|Implements| I
    end

    subgraph Data Access Layer
        EF[AppDbContext <br/> Entity Framework Core]
        S -->|Calls| EF
    end

    subgraph Domain & DTOs
        M[Models <br/> e.g., User, Role]
        DTO[DTOs <br/> e.g., UserCreateRequest]
        EF -->|Maps to| M
        S -->|Transforms| DTO
        S -->|Transforms| M
    end
    
    C -->|Receives / Returns| DTO
```

---

## 3. Database Entity Relationship Diagram (ERD)
This diagram shows the relational structure of the core entities in the SQL Server database.

```mermaid
erDiagram
    User {
        int Id PK
        string Username
        string PasswordHash
        string Email
        string FirstName
        string LastName
        int DepartmentId FK
        int DesignationId FK
    }
    
    Department {
        int Id PK
        string Name
        string Description
    }
    
    Designation {
        int Id PK
        string Name
        int DepartmentId FK
    }

    Subdesignation {
        int Id PK
        string Name
        int DesignationId FK
    }

    Role {
        int Id PK
        string Name
        string Description
    }

    UserRole {
        int UserId FK
        int RoleId FK
    }

    Permission {
        int Id PK
        string Name
        string Description
    }

    RolePermission {
        int RoleId FK
        int PermissionId FK
    }

    %% Relationships
    Department ||--o{ User : "has many"
    Designation ||--o{ User : "has many"
    Department ||--o{ Designation : "has many"
    Designation ||--o{ Subdesignation : "has many"
    User ||--o{ UserRole : "assigned"
    Role ||--o{ UserRole : "assigned"
    Role ||--o{ RolePermission : "has"
    Permission ||--o{ RolePermission : "assigned to"
```

---

## 4. Authorization Flow
This diagram details the custom authorization bypass logic implemented for Admin and HR roles.

```mermaid
sequenceDiagram
    participant C as Client (Axios)
    participant API as API Controller
    participant AuthZ as PermissionAuthorizationHandler
    participant DB as AppDbContext
    
    C->>API: GET /api/users (Bearer Token)
    API->>AuthZ: Check "Permission:ViewUsers" Requirement
    AuthZ->>AuthZ: Extract Role Claim from Token
    
    alt Role == "Admin"
        AuthZ-->>API: Succeed (Bypass)
    else Role == "hr"
        alt Permission != "Delete"
            AuthZ-->>API: Succeed (Bypass)
        else Permission == "Delete"
            AuthZ-->>API: Fail (Forbidden)
        end
    else Other Roles
        AuthZ->>DB: Query RolePermissions Table
        DB-->>AuthZ: Return true/false
        AuthZ-->>API: Succeed or Fail based on DB
    end
    
    API-->>C: 200 OK or 403 Forbidden
```
