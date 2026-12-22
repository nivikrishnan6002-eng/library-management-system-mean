import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface Book { _id: string; title: string; author: string; isbn: string; category: string; totalCopies: number; availableCopies: number; }
export interface Loan { _id: string; book: Pick<Book, '_id' | 'title' | 'author' | 'isbn'>; borrowerName: string; borrowerId: string; issueDate: string; dueDate: string; returnDate?: string; status: 'issued' | 'returned'; }
export type BookInput = Omit<Book, '_id' | 'availableCopies'> & { availableCopies?: number };
@Injectable({ providedIn: 'root' })
export class LibraryService {
  private readonly api = 'http://localhost:5000/api';
  constructor(private http: HttpClient) {}
  books(search = ''): Observable<Book[]> { const params = search ? new HttpParams().set('search', search) : undefined; return this.http.get<Book[]>(`${this.api}/books`, { params }); }
  addBook(book: BookInput): Observable<Book> { return this.http.post<Book>(`${this.api}/books`, book); }
  updateBook(id: string, book: BookInput): Observable<Book> { return this.http.put<Book>(`${this.api}/books/${id}`, book); }
  deleteBook(id: string): Observable<{message: string}> { return this.http.delete<{message: string}>(`${this.api}/books/${id}`); }
  loans(): Observable<Loan[]> { return this.http.get<Loan[]>(`${this.api}/loans`); }
  issue(data: {bookId: string; borrowerName: string; borrowerId: string; dueDate: string}): Observable<Loan> { return this.http.post<Loan>(`${this.api}/loans`, data); }
  returnBook(id: string): Observable<Loan> { return this.http.patch<Loan>(`${this.api}/loans/${id}/return`, {}); }
}
