import { Injectable } from '@angular/core';
import { HttpInterceptor, HttpRequest, HttpHandler, HttpEvent } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { LocalStorage } from 'ngx-webstorage';
import { KIOSK_TOKEN, THONG_TIN_CAU_HINH } from '../constants/constants';
import { Router } from '@angular/router';
import { environment } from 'src/environments/environment';
import { catchError } from 'rxjs/operators';
import { OHMessageService } from '@onehealth/ui/message';
import { ThongTinCauHinh } from '../models/model';

export const NO_AUTH = 'No-Authorization';

@Injectable({
  providedIn: 'root'
})
export class KioskInterceptor implements HttpInterceptor {
  @LocalStorage(THONG_TIN_CAU_HINH) cauHinh: ThongTinCauHinh;
  @LocalStorage(KIOSK_TOKEN) token: string;

  constructor(
    private router: Router,
    private message: OHMessageService,
  ) {}

  intercept(req: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {
    // xử lý một số request đặc biệt như kiosk setting và máy in
    const specialUrls = ['kiosk-setting', 'agent-printer']
    if (specialUrls.some(url => req.url.includes(url))) {// request đặc biệt
      req = this.urlIntercept(req, environment.kioskUrl);
    } else { // request khác
      // xử lý với các cấu hình HIS khác nhau
      const hisProvider = this.cauHinh?.hisProvider;
      if (hisProvider) {
        switch (hisProvider) {
          case "VNPT":
            req = this.hisVnptIntercept(req);
            break;
          case "EHC":
            req = this.hisEhcIntercept(req);
            break;
          default:
            console.error(`Không nhận ra hisProvider ${hisProvider}`);
        }
      }
    }


    return next.handle(req).pipe(
      catchError((error) => {// kiểm tra nếu token hết hạn
        if (error.status === 401 || error.status === 403) {
          console.error(`Lỗi khi call API: ${req.url}`);
          console.error(`Mã lỗi: ${error.status}`);
          this.message.error('Hết hạn token. Vui lòng đăng nhập lại.');
          this.router.navigate(['/login']); // Chuyển hướng khi lỗi xác thực
        }
        return throwError(() => error);
      })
    );
  }

  // thêm token cho mọi request chưa có token
  tokenIntercept(req: HttpRequest<any>) {
    if (!this.token) {// nếu token không tồn tại
      this.router.navigateByUrl('/login')
    }
    return req.clone({
      setHeaders: { proxyauthorization: `${this.token}` },
    });
  }

  // thêm root html cho mọi request chưa có root
  urlIntercept(req: HttpRequest<any>, baseUrl: string) {
    if (['http', 'localhost'].every(i => !req.url.startsWith(i))) {
      req = req.clone({
        url: baseUrl.replace(/\/+$/, '') + '/' + req.url.replace(/^\/+/, ''),
      })
    }
    return req.clone();
  }

  //// xử lý với các cấu hình HIS khác nhau

  /** HIS EHC */
  hisEhcIntercept(req: HttpRequest<any>) {
    req = this.urlIntercept(req, this.cauHinh.hisUrl);
    return req.clone();
  }

  /** HIS VNPT */ 
  hisVnptIntercept(req: HttpRequest<any>) {
    if (!req.headers.has(NO_AUTH)) {// nếu có header no auth thì không cần thêm token
      req = this.tokenIntercept(req);
    }
    req = this.urlIntercept(req, environment.kioskUrl);    
    return req.clone();
  }
}
