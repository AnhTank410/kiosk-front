import { Component, Input, OnDestroy, OnInit } from '@angular/core';
import { NavigationEnd, Router } from '@angular/router';
import { LocalStorageService, SessionStorageService } from 'ngx-webstorage';
import { fromEvent } from 'rxjs';
import { THONG_TIN_BENH_NHAN, THONG_TIN_CAU_HINH } from 'src/app/constants/constants';

@Component({
  selector: 'auto-back-home-comp',
  templateUrl: './auto-back-home.component.html',
  styleUrls: ['./auto-back-home.component.css'],
})
export class AutoBackHomeComponent implements OnInit, OnDestroy {
  autoBackHomeTimeout: any;
  countdownTimeInterval: any;
  @Input('time') autoBackHomeTime: number = 0 ; //s
  @Input('reset') reset: boolean = true;
  ignoredUrlList = ['/', '/login']; //danh sách url không bị auto back home
  eventList = ['keydown', 'mousemove']; //danh sách sự kiện sẽ làm mới thời gian đếm ngược
  countdownTime: number; //thời gian đếm ngược còn lại
  lastResetTime: number;

  constructor(
    private router: Router,
    private localStorageService: LocalStorageService,
    private sessionStorageService: SessionStorageService
  ) {}

  ngOnInit(): void {
    if (this.autoBackHomeTime === 0) {
      if (
        this.localStorageService.retrieve(THONG_TIN_CAU_HINH)
          ?.thoiGianAutoBackHome
      ) {
        this.autoBackHomeTime = this.localStorageService.retrieve(
          THONG_TIN_CAU_HINH
        ).thoiGianAutoBackHome;
      } else {
        this.autoBackHomeTime = 60;
      }
    }
    this.autoBackHome(); //tự động quay về home ('/') nếu không có sự kiện gì
    this.countdownTimeInterval = setInterval(() => {
      this.countdownTime =
        this.autoBackHomeTime -
        Math.round((Date.now() - this.lastResetTime) / 1000);
    });
  }

  ngOnDestroy(): void {
    clearTimeout(this.autoBackHomeTimeout);
    clearInterval(this.countdownTimeInterval);
  }

  startAutoBackHomeTimeout() {
    if (!this.ignoredUrlList.includes(this.router.url)) {
      this.autoBackHomeTimeout = setTimeout(() => {
        if (this.sessionStorageService.retrieve(THONG_TIN_BENH_NHAN)) {
          this.sessionStorageService.clear(THONG_TIN_BENH_NHAN);
        }
        this.router.navigateByUrl('/');
      }, this.autoBackHomeTime * 1000);
      this.lastResetTime = Date.now();
    }
  }

  resetAutoBackHomeTimeout() {
    clearTimeout(this.autoBackHomeTimeout);
    this.startAutoBackHomeTimeout();
  }

  autoBackHome() {
    //tự động thoát về màn hình chính khi không có sự kiện nào diễn ra trong x giây
    this.startAutoBackHomeTimeout();

    if (this.reset) {
      this.router.events.subscribe((event) => {
        if (event instanceof NavigationEnd) {
          this.resetAutoBackHomeTimeout();
        }
      });

      this.eventList.forEach((eventName) => {
        fromEvent(document, eventName).subscribe(() => {
          this.resetAutoBackHomeTimeout();
        });
      });
    }
  }
}
