import { DOCUMENT } from '@angular/common';
import { Component, ElementRef, HostListener, Inject, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { OHMessageService } from '@onehealth/ui/message';
import { LocalStorageService } from 'ngx-webstorage';
import { THONG_TIN_CAU_HINH } from 'src/app/constants/constants';
import { AuthService } from 'src/app/services/auth.service';
import { ClickService } from 'src/app/services/click.service';

@Component({
  selector: 'app-header',
  templateUrl: './header.component.html',
  styleUrls: ['./header.component.css'],
})
export class HeaderComponent implements OnInit {
  elem;
  fullScreen = false;
  cauHinh: any;
  title = 'header';

  constructor(
    private authService: AuthService,
    private localStorageService: LocalStorageService,
    private elementRef: ElementRef,
    @Inject(DOCUMENT) private document: any,
    private clickService: ClickService,
    private ohMessageService: OHMessageService,
    private router: Router,
  ) {
    this.cauHinh = this.localStorageService.retrieve(THONG_TIN_CAU_HINH);
  }

  ngOnInit() {
    this.elem = this.document.documentElement;
    // this.clickService.clicks(4, 500, () => {
    //   if (this.fullScreen) {
    //     this.closeFullscreen();
    //   } else {
    //     this.openFullscreen();
    //   }
    //   this.ohMessageService.success(!this.fullScreen ? 'Tắt chế độ toàn màn hình' : 'Mở chế độ toàn màn hình');
    // }, '', this.elementRef.nativeElement);
    this.clickService.clicks(6, 500, () => this.logout(), 'Đăng xuất', this.elementRef.nativeElement);
  }

  @HostListener('window:keydown', ['$event'])
  onKeydown(event: KeyboardEvent) {
    switch (event.key) {
      case "F10":
        event.preventDefault();
        this.router.navigateByUrl('/cau-hinh');
        break;
      case "F11":
        if (this.fullScreen) {
          this.closeFullscreen();
        } else {
          this.openFullscreen();
        }
        event.preventDefault();
        break;
      default:
    }
  }

  closeFullscreen() {
    this.fullScreen = false;
    if (document.exitFullscreen) {
      this.document.exitFullscreen();
    } else if (this.document.mozCancelFullScreen) {
      /* Firefox */
      this.document.mozCancelFullScreen();
    } else if (this.document.webkitExitFullscreen) {
      /* Chrome, Safari and Opera */
      this.document.webkitExitFullscreen();
    } else if (this.document.msExitFullscreen) {
      /* IE/Edge */
      this.document.msExitFullscreen();
    }
  }

  openFullscreen() {
    this.fullScreen = true;
    if (this.elem.requestFullscreen) {
      this.elem.requestFullscreen();
    } else if (this.elem.mozRequestFullScreen) {
      /* Firefox */
      this.elem.mozRequestFullScreen();
    } else if (this.elem.webkitRequestFullscreen) {
      /* Chrome, Safari and Opera */
      this.elem.webkitRequestFullscreen();
    } else if (this.elem.msRequestFullscreen) {
      /* IE/Edge */
      this.elem.msRequestFullscreen();
    }
  }

  logout() {
    this.authService.logout();
  }
}
