import {
  AfterViewInit,
  Component,
  HostListener,
  OnInit,
  Renderer2,
} from '@angular/core';
import { Router } from '@angular/router';
import { LocalStorage } from 'ngx-webstorage';
import { THONG_TIN_CAU_HINH } from 'src/app/constants/constants';
import { ThongTinCauHinh } from 'src/app/models/model';

@Component({
  selector: 'app-home',
  templateUrl: './home.component.html',
  styleUrls: ['./home.component.scss'],
})
export class HomeComponent implements AfterViewInit, OnInit {
  @LocalStorage(THONG_TIN_CAU_HINH) cauHinh: ThongTinCauHinh;
  title = 'emptypage';
  listView = [];

  constructor(
    private router: Router,
    private renderer: Renderer2,
  ) { }

  @HostListener('window:resize', ['$event'])
  onResize(event) {
    this.adjustFontSizes();
  }

  adjustFontSizes() {
    const screenHeight = window.innerHeight;
    const heightE = screenHeight / 8; // Chiều rộng màn hình chia cho 7\
    const fontSize = screenHeight / 30;

    const elements = document.querySelectorAll('.itemBTN');
    elements.forEach((element) => {
      this.renderer.setStyle(element, 'height', `${heightE}px`);
    });
    const elements2 = document.querySelectorAll('.layout-wr .ui-typography');
    elements2.forEach((element) => {
      this.renderer.setStyle(element, 'fontSize', `${fontSize}px`);
    });
  }

  ngAfterViewInit() {}

  ngOnInit(): void {
    this.adjustFontSizes();
    if (!this.cauHinh) {
      this.router.navigateByUrl('/cau-hinh');
    }
    let choPhepLaySo = this.cauHinh?.choPhepLaySo;
    let choPhepKhamBHYT = this.cauHinh?.choPhepKhamBHYT;
    if (!choPhepLaySo) {
      const interval = setInterval(() => {
        const content = document.querySelector(".content") as HTMLElement;
        if (content) {
          content.style.width = "60%";
          clearInterval(interval);
        }
      }, 100)
    }
    this.adjustFontSizes();
    this.listView = [
      {
        title: 'ĐĂNG KÝ KHÁM',
        icon: 'main-screen/vien-phi.png',
        description: 'Cần xác thực của nhân viên Bệnh viện',
        style: {
          backgroundImage: 'linear-gradient(#57F9D2, #11C197)',
          border: 0,
        },
        routerLink: choPhepKhamBHYT ? '../chon-kham' : '/dang-ky-kham/false',
        isDinhDanh: !choPhepKhamBHYT,
      },
      // {
      //   title: 'LẤY SỐ KHÁM',
      //   icon: 'main-screen/wait-number.webp',
      //   style: {
      //     border: 0,
      //     backgroundImage: 'linear-gradient(#C786DE, #8730A6)',
      //   },
      //   routerLink: '../lay-so-kham/false',
      //   isHidden: true,
      // },
      {
        title: 'LỊCH SỬ ĐIỀU TRỊ',
        icon: 'main-screen/history.png',
        style: {
          backgroundImage: 'linear-gradient(#8CE5F9, #318DE4)',
        },
        routerLink: '/tra-cuu-lich-su',
        isDinhDanh: true,
        isHidden: this.cauHinh.hisProvider.toUpperCase() !== 'VNPT',
      },
      {
        title: 'BẢN ĐỒ',
        icon: 'main-screen/map.png',
        style: {
          backgroundImage: 'linear-gradient(#FBCD2B, #FFAB00)',
        },
        routerLink: '/tra-cuu-ban-do',
      },
      {
        title: 'BẢNG GIÁ DỊCH VỤ',
        icon: 'main-screen/service.png',
        style: {
          backgroundImage: 'linear-gradient(#57F9D2, #11C197)',
        },
        routerLink: '/tra-cuu-dich-vu',
        isHidden: this.cauHinh.hisProvider.toUpperCase() !== 'VNPT',
      },
    ];
  }

  dinhDanh(url: string, isBHYT?: boolean) {
    this.router.navigate(['/scan-info', { backUrl: url, bhyt: isBHYT}]);
  }
}
