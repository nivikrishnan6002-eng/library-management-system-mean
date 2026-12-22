# Testing Plan and Results Sheet

Run the backend and frontend as described in the root README. Use the Angular interface for UI tests and a REST client such as Postman for direct API checks.

## Test cases

| ID | Test scenario | Steps / input | Expected result | Actual result |
|---|---|---|---|---|
| TC-01 | API health | GET `/api/health` | 200 and status `ok` | Fill after testing |
| TC-02 | Add valid book | Submit all valid book fields | 201; book appears in collection | Fill after testing |
| TC-03 | Required validation | Submit without title | 400 validation message | Fill after testing |
| TC-04 | Duplicate ISBN | Add another book with existing ISBN | 409 duplicate ISBN message | Fill after testing |
| TC-05 | View/search books | Load collection and search by title | Matching books displayed | Fill after testing |
| TC-06 | Update book | Edit author/category/copies | Updated details displayed | Fill after testing |
| TC-07 | Invalid copy count | Set total copies to 0 or available above total | Request rejected | Fill after testing |
| TC-08 | Delete book | Delete a book with no active issue | Book removed | Fill after testing |
| TC-09 | Issue book | Issue available book to borrower with future due date | Loan created; available count decreases by one | Fill after testing |
| TC-10 | Issue unavailable book | Try to issue when available copies are zero | 409; no loan created | Fill after testing |
| TC-11 | Return book | Mark active loan returned | Loan status changes; available count increases by one | Fill after testing |
| TC-12 | Return twice | Return an already returned loan | 409 already returned message | Fill after testing |
| TC-13 | Delete with active loan | Try deleting a book currently issued | 409; book remains | Fill after testing |

## Manual UI checklist
- [ ] Dashboard summary counts load from MongoDB-backed API.
- [ ] Add book form blocks missing/invalid values.
- [ ] Search filters by title, author, ISBN, and category.
- [ ] Edit and delete actions work.
- [ ] Issue form only permits a book with available copies.
- [ ] Return action updates status and availability.
- [ ] Success and error messages are understandable.
- [ ] Layout is usable on desktop and mobile widths.

## Evidence to capture for submission
1. Dashboard with inventory summary.
2. Book collection showing at least 2 sample books.
3. Add/Edit book form.
4. Issue book form and an issued-loan row.
5. Returned-loan row and updated available-copy count.
6. One validation/error example.

**Important:** Fill the Actual Result column and attach screenshots only after running the application yourself. Do not claim a test passed unless you observed it.
