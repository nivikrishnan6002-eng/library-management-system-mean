import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, NgForm } from '@angular/forms';
import { HttpErrorResponse } from '@angular/common/http';
import { Book, BookInput, LibraryService, Loan } from './services/library.service';

@Component({ selector: 'app-root', standalone: true, imports: [CommonModule, FormsModule], template: `
<div class="app-shell">
  <aside class="sidebar"><div class="brand"><span class="brand-icon">L</span><span>libra<span class="brand-dot">.</span><small>LIBRARY MANAGER</small></span></div>
    <div class="nav-label">WORKSPACE</div><button class="nav-item active"><span>▦</span> Overview</button><button class="nav-item" (click)="scrollToBooks()"><span>▤</span> Book collection</button><button class="nav-item" (click)="scrollToLoans()"><span>⇄</span> Issue & returns</button>
    <div class="sidebar-bottom"><div class="avatar">A</div><div><strong>Administrator</strong><small>Library staff</small></div></div>
  </aside>
  <main class="main-content"><header class="topbar"><div><span class="eyebrow">LIBRARY / OVERVIEW</span><h1>Good day, Admin <span>✦</span></h1><p>Here’s what’s happening in your library today.</p></div><div class="today">◷ &nbsp; {{ today | date:'EEE, d MMM yyyy' }}</div></header>
    <div class="alert error" *ngIf="error">{{ error }}</div><div class="alert success" *ngIf="success">{{ success }}</div>
    <section class="stats"><article class="stat-card"><div class="stat-top"><span>Total titles</span><span class="stat-icon purple">▤</span></div><strong>{{ books.length }}</strong><small>In your collection</small></article><article class="stat-card"><div class="stat-top"><span>Physical copies</span><span class="stat-icon blue">▣</span></div><strong>{{ totalCopies }}</strong><small>Total inventory</small></article><article class="stat-card"><div class="stat-top"><span>Currently issued</span><span class="stat-icon orange">⇄</span></div><strong>{{ issuedCount }}</strong><small>Awaiting return</small></article><article class="stat-card"><div class="stat-top"><span>Available copies</span><span class="stat-icon green">✓</span></div><strong>{{ availableCopies }}</strong><small>Ready to borrow</small></article></section>
    <section class="panel" id="books"><div class="panel-heading"><div><span class="eyebrow">YOUR INVENTORY</span><h2>Book collection</h2><p>Manage titles, copies and book details.</p></div><button class="primary-btn" (click)="openAdd()">＋ Add new book</button></div>
      <div class="toolbar"><div class="search">⌕ <input [(ngModel)]="search" (ngModelChange)="loadBooks()" placeholder="Search title, author, ISBN..." /></div><span class="muted">{{ books.length }} result(s)</span></div>
      <div class="table-wrap"><table><thead><tr><th>BOOK DETAILS</th><th>ISBN</th><th>CATEGORY</th><th>AVAILABILITY</th><th class="right">ACTIONS</th></tr></thead><tbody>
        <tr *ngFor="let book of books"><td><div class="book-cell"><div class="book-cover">▤</div><div><strong>{{ book.title }}</strong><small>by {{ book.author }}</small></div></div></td><td class="mono">{{ book.isbn }}</td><td><span class="category">{{ book.category }}</span></td><td><div class="availability"><strong>{{ book.availableCopies }} / {{ book.totalCopies }}</strong><div class="bar"><i [style.width.%]="book.totalCopies ? book.availableCopies / book.totalCopies * 100 : 0"></i></div></div></td><td class="right actions"><button title="Edit" (click)="openEdit(book)">✎</button><button title="Delete" class="delete" (click)="removeBook(book)">⌫</button></td></tr>
        <tr *ngIf="!books.length"><td colspan="5" class="empty">No books found. Add your first book to get started.</td></tr>
      </tbody></table></div>
    </section>
    <section class="panel loans-panel" id="loans"><div class="panel-heading"><div><span class="eyebrow">CIRCULATION</span><h2>Issue & returns</h2><p>Track borrowed books and process returns.</p></div><button class="outline-btn" (click)="showIssue = !showIssue">＋ Issue a book</button></div>
      <form class="issue-form" *ngIf="showIssue" #issueForm="ngForm" (ngSubmit)="issueBook(issueForm)"><label>Book<select name="bookId" [(ngModel)]="issueData.bookId" required><option value="">Select available book</option><option *ngFor="let b of books" [value]="b._id" [disabled]="b.availableCopies < 1">{{ b.title }} ({{ b.availableCopies }} available)</option></select></label><label>Borrower name<input name="borrowerName" [(ngModel)]="issueData.borrowerName" required maxlength="100" /></label><label>Student / member ID<input name="borrowerId" [(ngModel)]="issueData.borrowerId" required maxlength="40" /></label><label>Due date<input type="date" name="dueDate" [(ngModel)]="issueData.dueDate" [min]="minDate" required /></label><button class="primary-btn" [disabled]="issueForm.invalid">Confirm issue</button></form>
      <div class="table-wrap"><table><thead><tr><th>BOOK</th><th>BORROWER</th><th>ISSUED ON</th><th>DUE DATE</th><th>STATUS</th><th class="right">ACTION</th></tr></thead><tbody><tr *ngFor="let loan of loans"><td><strong>{{ loan.book?.title || 'Deleted book' }}</strong></td><td>{{ loan.borrowerName }}<small class="subline">{{ loan.borrowerId }}</small></td><td>{{ loan.issueDate | date:'d MMM yyyy' }}</td><td>{{ loan.dueDate | date:'d MMM yyyy' }}</td><td><span class="status" [class.returned]="loan.status === 'returned'">{{ loan.status }}</span></td><td class="right"><button *ngIf="loan.status === 'issued'" class="return-btn" (click)="returnBook(loan)">Mark returned</button><span *ngIf="loan.status === 'returned'" class="muted">Completed</span></td></tr><tr *ngIf="!loans.length"><td colspan="6" class="empty">No issue records yet.</td></tr></tbody></table></div>
    </section>
    <footer>LIBRA LIBRARY MANAGER <span>·</span> MEAN STACK PROJECT</footer>
  </main>
</div>
<div class="modal-backdrop" *ngIf="showBookModal" (click)="closeModal()"><section class="modal" (click)="$event.stopPropagation()"><div class="modal-head"><div><span class="eyebrow">BOOK INFORMATION</span><h2>{{ editing ? 'Edit book' : 'Add a new book' }}</h2></div><button class="close" type="button" (click)="closeModal()">×</button></div><form #bookForm="ngForm" (ngSubmit)="saveBook(bookForm)"><label>Book title<input name="title" [(ngModel)]="bookFormData.title" required maxlength="120" placeholder="e.g. The Alchemist" /></label><label>Author<input name="author" [(ngModel)]="bookFormData.author" required maxlength="100" placeholder="Author name" /></label><label>ISBN<input name="isbn" [(ngModel)]="bookFormData.isbn" required maxlength="30" placeholder="Unique ISBN" /></label><label>Category<input name="category" [(ngModel)]="bookFormData.category" required maxlength="60" placeholder="e.g. Fiction" /></label><div class="two-fields"><label>Total copies<input type="number" name="totalCopies" [(ngModel)]="bookFormData.totalCopies" required min="1" step="1" /></label><label>Available copies<input type="number" name="availableCopies" [(ngModel)]="bookFormData.availableCopies" required min="0" step="1" /></label></div><p class="form-hint">All fields are required. ISBN must be unique; available copies cannot exceed total copies.</p><div class="modal-actions"><button type="button" class="outline-btn" (click)="closeModal()">Cancel</button><button class="primary-btn" [disabled]="bookForm.invalid || bookFormData.totalCopies < 1 || bookFormData.availableCopies < 0 || bookFormData.availableCopies > bookFormData.totalCopies">{{ editing ? 'Save changes' : 'Add book' }}</button></div></form></section></div>
` })
export class AppComponent implements OnInit {
  books: Book[] = []; loans: Loan[] = []; search = ''; error = ''; success = ''; today = new Date();
  showBookModal = false; showIssue = false; editing: string | null = null;
  minDate = new Date(Date.now() + 86400000).toISOString().slice(0, 10);
  bookFormData: BookInput = this.emptyBook();
  issueData = { bookId: '', borrowerName: '', borrowerId: '', dueDate: this.minDate };
  constructor(private api: LibraryService) {}
  ngOnInit(): void { this.loadBooks(); this.loadLoans(); }
  get totalCopies(): number { return this.books.reduce((n, b) => n + b.totalCopies, 0); }
  get availableCopies(): number { return this.books.reduce((n, b) => n + b.availableCopies, 0); }
  get issuedCount(): number { return this.loans.filter(l => l.status === 'issued').length; }
  emptyBook(): BookInput { return { title: '', author: '', isbn: '', category: '', totalCopies: 1, availableCopies: 1 }; }
  loadBooks(): void { this.api.books(this.search).subscribe({ next: v => this.books = v, error: e => this.handleError(e) }); }
  loadLoans(): void { this.api.loans().subscribe({ next: v => this.loans = v, error: e => this.handleError(e) }); }
  openAdd(): void { this.editing = null; this.bookFormData = this.emptyBook(); this.showBookModal = true; this.clearMessages(); }
  openEdit(book: Book): void { this.editing = book._id; this.bookFormData = { title: book.title, author: book.author, isbn: book.isbn, category: book.category, totalCopies: book.totalCopies, availableCopies: book.availableCopies }; this.showBookModal = true; this.clearMessages(); }
  closeModal(): void { this.showBookModal = false; }
  saveBook(form: NgForm): void { if (form.invalid || this.bookFormData.availableCopies! > this.bookFormData.totalCopies) return; const request = this.editing ? this.api.updateBook(this.editing, this.bookFormData) : this.api.addBook(this.bookFormData); request.subscribe({ next: () => { this.closeModal(); this.loadBooks(); this.done(this.editing ? 'Book details updated.' : 'Book added successfully.'); }, error: e => this.handleError(e) }); }
  removeBook(book: Book): void { if (!confirm(`Delete “${book.title}”?`)) return; this.api.deleteBook(book._id).subscribe({ next: r => { this.loadBooks(); this.done(r.message); }, error: e => this.handleError(e) }); }
  issueBook(form: NgForm): void { if (form.invalid) return; this.api.issue(this.issueData).subscribe({ next: () => { this.issueData = { bookId: '', borrowerName: '', borrowerId: '', dueDate: this.minDate }; form.resetForm(this.issueData); this.showIssue = false; this.loadBooks(); this.loadLoans(); this.done('Book issued successfully.'); }, error: e => this.handleError(e) }); }
  returnBook(loan: Loan): void { if (!confirm(`Mark “${loan.book?.title}” as returned?`)) return; this.api.returnBook(loan._id).subscribe({ next: () => { this.loadBooks(); this.loadLoans(); this.done('Book returned successfully.'); }, error: e => this.handleError(e) }); }
  scrollToBooks(): void { document.getElementById('books')?.scrollIntoView({ behavior: 'smooth' }); }
  scrollToLoans(): void { document.getElementById('loans')?.scrollIntoView({ behavior: 'smooth' }); }
  handleError(e: HttpErrorResponse): void { this.error = e.error?.message || 'Unable to connect to the API. Check that the backend and MongoDB are running.'; this.success = ''; }
  done(message: string): void { this.success = message; this.error = ''; setTimeout(() => this.success = '', 4000); }
  clearMessages(): void { this.error = ''; this.success = ''; }
}
