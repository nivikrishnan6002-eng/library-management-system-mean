# Project Workflow and Documentation

## Project title
Library Management System using MEAN Stack

## Objective
To develop a web-based application that helps library staff maintain book inventory and track book issue and return transactions using Angular, Express, Node.js, and MongoDB.

## Architecture

```text
+------------------------------+
| Angular Frontend             |
| Dashboard / Books / Issue UI  |
| Forms, search, validation    |
+---------------+--------------+
                | HTTP / JSON
                v
+------------------------------+
| Node.js + Express REST API   |
| Routes / validation / errors |
+---------------+--------------+
                | Mongoose ODM
                v
+------------------------------+
| MongoDB                      |
| books collection              |
| loans collection              |
+------------------------------+
```

## Main workflow
1. Staff opens the Angular dashboard.
2. Angular requests book and loan data from the Express API.
3. Express validates incoming requests and uses Mongoose to read/write MongoDB documents.
4. Staff creates, searches, edits, or deletes a book. The API enforces required fields, unique ISBN, and copy-count rules.
5. To issue a book, staff selects an available title and enters borrower details and a future due date. The API creates a loan and decreases available copies.
6. On return, the API marks the loan as returned and increases available copies.
7. Angular refreshes the tables and dashboard counts and displays a success or error message.

## Database design
### Book
- title: String, required
- author: String, required
- isbn: String, required and unique
- category: String, required
- totalCopies: Number, positive integer
- availableCopies: Number, non-negative integer
- timestamps: createdAt, updatedAt

### Loan
- book: ObjectId reference to Book
- borrowerName: String, required
- borrowerId: String, required
- issueDate: Date
- dueDate: Date, required
- returnDate: Date or null
- status: `issued` or `returned`
- timestamps: createdAt, updatedAt

## Modules
- Dashboard: summary of inventory and circulation.
- Book management: create, read, update, delete, and search.
- Issue management: issue an available copy to a borrower.
- Return management: close an active loan and restore availability.
- Validation/error handling: reject invalid input and return useful API errors.

## Future enhancements
Authentication and staff roles, student profiles, overdue reminders, fine calculation, barcode scanning, report export, pagination, and cloud deployment.
