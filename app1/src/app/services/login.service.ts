import { Injectable } from '@angular/core';
import { User, LoginResult } from '../models';
import { BehaviorSubject } from 'rxjs';
import { Router } from '@angular/router';
import { inject } from '@angular/core';
import { MOCK_USERS } from '../mocks/users.mock';
const CACHED_USER = 'currentUser';

@Injectable({
  providedIn: 'root',
})
export class LoginService {
  private isLoggedIn = new BehaviorSubject(false);
  public isAuth$ = this.isLoggedIn.asObservable();
  private router = inject(Router);

  private currentUser: User | null = null;

  constructor() {
    const cachedUser = this.getCachedUser();
    if (cachedUser) {
      this.currentUser = cachedUser;
      this.isLoggedIn.next(true);
    }
  }

  async login(email: string, password: string): Promise<LoginResult> {
    if (this.getCurrentUser()) {
      this.router.navigate(['/dashboard']);
      return {
        success: true,
        message: 'Session already active, redirecting...',
      };
    }

    await new Promise((resolve) => setTimeout(resolve, 1000));
    const user = MOCK_USERS.find((u) => u.email === email);
    if (!user) return { success: false, message: 'Invalid email or password' };

    const actualPassword = localStorage.getItem(`password_${email}`) ?? user.password;
    if (password !== actualPassword) {
      return { success: false, message: 'Invalid email or password' };
    }

    if (user) {
      this.isLoggedIn.next(true);
      this.currentUser = user;
      this.setCachedUser(user);
      return {
        success: true,
        message: `Welcome, ${user.firstName} ${user.lastName}!`,
        user: user,
      };
    } else {
      return {
        success: false,
        message: 'Invalid email or password',
      };
    }
  }

  logout(): void {
    this.currentUser = null;
    localStorage.removeItem(CACHED_USER);
    this.isLoggedIn.next(false);
    this.router.navigate(['/login']);
  }
  getCurrentUser(): User | null {
    return this.currentUser || this.getCachedUser();
  }

  updateProfile(data: Partial<User>): void {
    const current = this.getCurrentUser();
    if (current) {
      this.currentUser = { ...current, ...data };
      this.setCachedUser(this.currentUser);
      this.isLoggedIn.next(true);
    }
  }

  private getCachedUser(): User | null {
    const forParse = localStorage.getItem(CACHED_USER);
    return forParse ? JSON.parse(forParse) : null;
  }

  private setCachedUser(user: User): void {
    const { password, ...safeUser } = user;
    const userString = JSON.stringify(safeUser);
    localStorage.setItem(CACHED_USER, userString);
  }
  changePassword(
    currentPassword: string,
    newPassword: string
  ): { success: boolean; message: string } {
    const user = this.getCurrentUser();
    if (!user) return { success: false, message: 'User not authenticated' };

    const actualPassword =
      localStorage.getItem(`password_${user.email}`) ??
      MOCK_USERS.find((u) => u.email === user.email)?.password;

    if (currentPassword !== actualPassword) {
      return { success: false, message: 'Current password is incorrect' };
    }

    localStorage.setItem(`password_${user.email}`, newPassword);
    return { success: true, message: 'Password changed successfully' };
  }
}
