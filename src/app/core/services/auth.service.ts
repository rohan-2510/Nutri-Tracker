import { Injectable } from '@angular/core';
import {
  Auth,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  authState,
  User
} from '@angular/fire/auth';
import { Router } from '@angular/router';
import { from, Observable, tap } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class AuthService {

  public readonly user$: Observable<User | null>;
  private _currentUser: User | null = null;

  constructor(
    private auth: Auth,
    private router: Router
    ) {
    this.user$ = authState(this.auth).pipe(
      tap(user => this._currentUser = user)
    );
  }

  signup({ email, password }: any): Observable<any> {
    return from(createUserWithEmailAndPassword(this.auth, email, password));
  }

  login({ email, password }: any): Observable<any> {
    return from(signInWithEmailAndPassword(this.auth, email, password));
  }

  logout(): Promise<void> {
    return signOut(this.auth).then(() => {
      this.router.navigate(['/auth/login']);
    });
  }

  get currentUser(): User | null {
    return this._currentUser;
  }
}
