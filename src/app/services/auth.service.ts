import { Injectable } from '@angular/core';
import { Router } from '@angular/router';
import { LocalStorageService } from 'ngx-webstorage';
import { KIOSK_TOKEN } from '../constants/constants';

@Injectable({
  providedIn: 'root'
})
export class AuthService {

  constructor(
    private localStorageservice: LocalStorageService,
    private router: Router,
  ) { }

  isLoggedIn(): boolean {
    return !!this.localStorageservice.retrieve(KIOSK_TOKEN); // Kiểm tra token
  }

  login(token: string): void {
    this.localStorageservice.store(KIOSK_TOKEN, token); // Lưu token
  }

  logout(): void {
    this.localStorageservice.clear(KIOSK_TOKEN); // Xóa token
    this.router.navigateByUrl('/login');
  }
  getToken(): string {
    return this.localStorageservice.retrieve(KIOSK_TOKEN); // Lấy token
  }
}
