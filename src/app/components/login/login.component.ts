import { HttpClient } from '@angular/common/http';
import { Component, OnDestroy, OnInit } from '@angular/core';
import {
  FormBuilder,
  FormGroup,
  Validators,
} from '@angular/forms';
import { Router } from '@angular/router';
import { OHMessageService } from '@onehealth/ui/message';
import { LocalStorage, LocalStorageService } from 'ngx-webstorage';
import { Subscription } from 'rxjs';
import { KIOSK_TOKEN, SUCCESS_CODE, THONG_TIN_CAU_HINH } from 'src/app/constants/constants';
import { ThongTinCauHinh } from 'src/app/models/model';
import { AuthService } from 'src/app/services/auth.service';
import { NO_AUTH } from 'src/app/services/interceptor.service';
import { environment } from 'src/environments/environment.prod';

@Component({
  selector: 'app-login',
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.css'],
})
export class LoginComponent implements OnInit, OnDestroy {
  @LocalStorage(THONG_TIN_CAU_HINH) cauhinh: ThongTinCauHinh;

  passwordVisible = false;
  isLoading = false;
  inputValue = null;
  loginForm: FormGroup;
  errorMsg: string;
  loginSubscription: Subscription;
  thongTinCauHinh: any;

  constructor(
    private formBuilder: FormBuilder,
    private localStorageService: LocalStorageService,
    private router: Router,
    private authService: AuthService,
    private http: HttpClient,
    private message: OHMessageService,
  ) { }

  ngOnInit() {
    if (!this.cauhinh) {
      this.router.navigateByUrl('/cau-hinh');
    }
    console.log('Cấu hình từ localStorage:', this.cauhinh);
    this.loginForm = this.formBuilder.group({
      username: ['', [Validators.required]],
      password: ['', Validators.required],
    });

    const token = this.localStorageService.retrieve(KIOSK_TOKEN); // Lấy token từ service hoặc local storage
    if (token) {// có token
      const tokenDataString = decodeURIComponent(escape(atob(token.split(".")[1])));
      const tokenData: any = JSON.parse(tokenDataString);
      const expiredTime = new Date(tokenData.exp * 1000);
      if (new Date() < expiredTime) {
        this.router.navigateByUrl('/home');
      }
    }
  }

  ngOnDestroy(): void {
    if (this.loginSubscription) {
      this.loginSubscription.unsubscribe();
    }
  }

  async submitForm() {
    for (const i in this.loginForm.controls) {
      this.loginForm.controls[i].markAsDirty();
      this.loginForm.controls[i].updateValueAndValidity();
    }

    if (!this.loginForm.invalid) {
      this.errorMsg = null;
      this.isLoading = true;
      this.loginSubscription = this.http.post(
        environment.kioskAPI + '/api/GetToken',
        {
          "UserName": this.loginForm.get('username').value,
          "Password": this.loginForm.get('password').value
        },
        {
          headers: {
            NO_AUTH,
          }
        }
      ).subscribe((res: any) => {
        if (res.isError == SUCCESS_CODE) {
          this.authService.login(res.message);
          //console.log("Access Token:", res.message);
          //console.log("storage token:", this.localStorageService.retrieve(KIOSK_TOKEN));
          this.message.success('Đăng nhập thành công');
          this.router.navigateByUrl('/home');
        } else {
          this.errorMsg = 'Đăng nhập thất bại. Vui lòng thử lại!';
          this.message.error('Đăng nhập thất bại');
        }
        this.isLoading = false;
      })
    }
  }
}
