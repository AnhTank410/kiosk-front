import { Injectable } from '@angular/core';
import { CanActivate, Router } from '@angular/router';
import { OHMessageService } from '@onehealth/ui/message';
import { LocalStorage } from 'ngx-webstorage';
import { KIOSK_TOKEN, THONG_TIN_CAU_HINH } from '../constants/constants';
import { ThongTinCauHinh } from '../models/model';

@Injectable({
  providedIn: 'root',
})
export class AuthGuard implements CanActivate {
  @LocalStorage(THONG_TIN_CAU_HINH) cauHinh: ThongTinCauHinh;
  @LocalStorage(KIOSK_TOKEN) token: string;

  constructor(
    private message: OHMessageService,
    private router: Router,
  ) { }

  canActivate(): boolean {
    const hisProvider = this.cauHinh?.hisProvider.toUpperCase()
    if (hisProvider) {
      // xử lý theo từng cấu hình kiosk
      switch (hisProvider) {
        case "VNPT":
          if (!this.token) {// nếu token không tồn tại
            this.message.warning('Bạn chưa đăng nhập');
            this.router.navigateByUrl('/login');
            return false;
          } else {// có token
            if (this.checkTokenExp(this.token)) {
              this.message.warning('Token hết hạn');
              this.router.navigateByUrl('/login');
              return false;
            }
          }
          break;
        case "EHC":
          break;
        default:
          console.error("Không nhận ra hisProvider " + this.cauHinh?.hisProvider);
      }
    } else {
      this.router.navigateByUrl("/cau-hinh");
    }
    return true;    
  }

  checkTokenExp(token: string): boolean { // true: đã hết hạn, false: chưa hết hạn
    const tokenDataString = decodeURIComponent(escape(atob(token.split(".")[1])));
    const tokenData: any = JSON.parse(tokenDataString);
    const expiredTime = new Date(tokenData.exp * 1000);
    if (new Date() > expiredTime) {
      return true; // đã hết hạn
    }
    return false; // chưa hết hạn
  }
}