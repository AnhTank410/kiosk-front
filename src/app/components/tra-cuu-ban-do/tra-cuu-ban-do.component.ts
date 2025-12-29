import { HttpClient } from '@angular/common/http';
import { Component, OnInit } from '@angular/core';
import { OHMessageService } from '@onehealth/ui/message';
import { LocalStorageService } from 'ngx-webstorage';
import { THONG_TIN_CAU_HINH } from 'src/app/constants/constants';
import { ThongTinCauHinh } from 'src/app/models/model';

@Component({
  selector: 'app-tra-cuu-ban-do',
  templateUrl: './tra-cuu-ban-do.component.html',
  styleUrls: ['./tra-cuu-ban-do.component.css'],
})
export class TraCuuBanDoComponent implements OnInit {
  thongTinCauHinh: ThongTinCauHinh;
  viTriKiosk: { x: number, y: number };

  constructor(
    private localStorageService: LocalStorageService,
    private ohMessageService: OHMessageService,
    private http: HttpClient,
  ) { }

  async ngOnInit(): Promise<void> {
    this.thongTinCauHinh = this.localStorageService.retrieve(
      THONG_TIN_CAU_HINH
    );
    // try {
    //   const res: any = await this.http
    //     .get('/api/kiosk-setting/search?filter=id==1&page=0&size=10&sort=id%2Casc')
    //     .toPromise();
    //   if (res.code === SUCCESS_CODE) {
    //     this.thongTinCauHinh = res.result.content[0];
    //   } else {
    //     throw Error();
    //   }
    // } catch (e) {
    //   console.error("Lấy thông tin cấu hình thất bại");
    //   this.ohMessageService.error("Lấy thông tin cấu hình thất bại");
    // }
    
    if (this.thongTinCauHinh) {
      if (!this.thongTinCauHinh?.banDo) {
        this.ohMessageService.warning('Chưa cấu hình bản đồ bệnh viện');
      }
      if (!this.thongTinCauHinh.viTriKioskX && !this.thongTinCauHinh.viTriKioskY) {
        this.ohMessageService.warning('Chưa cấu hình vị trí Kiosk');
      } else {
        setTimeout(() => {
          const viTriElement = document.getElementById('vi-tri');
          viTriElement.style.left = this.thongTinCauHinh.viTriKioskX + '%';
          viTriElement.style.top = this.thongTinCauHinh.viTriKioskY + '%';
        }, 0);
      }
    } else {
      this.ohMessageService.warning('Chưa cấu hình Kiosk');
    }
  }
}
