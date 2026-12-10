# Amazon Books Database ERD

```mermaid
erDiagram
    PUBLISHERS |o--o{ BOOKS : publishes
    BOOKS ||--o| INVENTORY : has
    BOOKS ||--o{ BOOK_AUTHORS : has
    AUTHORS ||--o{ BOOK_AUTHORS : contributes_to
    BOOKS ||--o{ BOOK_CATEGORIES : has
    CATEGORIES ||--o{ BOOK_CATEGORIES : contains

    PUBLISHERS {
        uuid id PK
        varchar name
        timestamptz created_at
        timestamptz updated_at
    }

    BOOKS {
        uuid id PK
        varchar isbn UK
        varchar title
        text description
        numeric price
        date publication_date
        uuid publisher_id FK
        timestamptz created_at
        timestamptz updated_at
    }

    AUTHORS {
        uuid id PK
        varchar display_name
        text biography
        timestamptz created_at
        timestamptz updated_at
    }

    BOOK_AUTHORS {
        uuid book_id PK, FK
        uuid author_id PK, FK
    }

    CATEGORIES {
        uuid id PK
        varchar name UK
        timestamptz created_at
    }

    BOOK_CATEGORIES {
        uuid book_id PK, FK
        uuid category_id PK, FK
    }

    INVENTORY {
        uuid id PK
        uuid book_id FK, UK
        integer quantity
        timestamptz updated_at
    }
```