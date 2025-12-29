import { Component, OnDestroy, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { SUCCESS_CODE, THONG_TIN_BENH_NHAN } from 'src/app/constants/constants';
import { SessionStorageService } from 'ngx-webstorage';
interface HoaDon {
  id: number;
  tenDichVu: string;
  donVi: string;
  donGia: number;
  soluong: number;
  thanhTien: number;
}

@Component({
  selector: 'app-chi-tiet-hoa-don',
  templateUrl: './chi-tiet-hoa-don.component.html',
  styleUrls: ['./chi-tiet-hoa-don.component.css'],
})
export class ChiTietHoaDonComponent implements OnInit, OnDestroy {
  hoaDon: any;
  infoHoaDon: any[] = [];
  drawerVisible = false;
  thongTinBenhNhan: any = null;
  loadingThanhToan = true;
  timeOut: any;
  modalVisibleThanhToanThanhCong = false;
  modalVisibleThanhToanThatBai = false;
  appService: any;
  constructor(
    private router: Router,
    // private appService: AppService,
    private route: ActivatedRoute,
    private sessionStorageService: SessionStorageService
  ) {}

  ngOnInit(): void {
    this.getHoaDon();
  }
  ngOnDestroy(): void {
    clearTimeout(this.timeOut);
  }

  getHoaDon() {
    this.loadingThanhToan = true;
    this.thongTinBenhNhan = this.sessionStorageService.retrieve(
      THONG_TIN_BENH_NHAN
    );
    // this.timeOut = setTimeout(() => {
    this.route.params.subscribe((params) => {
      console.log(params);
      const param = {
        code: params.code,
        option: params.option,
      };
      this.appService
        .getOption(param, '/api/his/get-sublinical-payment', '')
        .subscribe((res) => {
          if (res.body.code === SUCCESS_CODE) {
            this.hoaDon = res.body.data;
            this.getInfoHoaDon();
            console.log(this.infoHoaDon);
            this.loadingThanhToan = false;
          }
        });
    });
    // }, 2000)
  }

  getInfoHoaDon() {
    for (let item of this.hoaDon.chiDinh) {
      for (let item2 of item.chiTietChiDinh) {
        this.infoHoaDon.push({ chiDinh: item2, soPhieu: item.soPhieu });
      }
    }
  }
  convertToDate(date: string) {
    if (date == '' || date == null) {
      return ' ';
    } else {
      if (date.length === 4) {
        return date;
      } else {
        const date2 = new Date(date);
        return date2.toLocaleDateString();
      }
    }
  }
  thanhtoan() {
    this.drawerVisible = true;
    this.modalVisibleThanhToanThatBai = false;
  }

  close() {
    this.drawerVisible = false;
    console.log('Đóng');
    this.modalVisibleThanhToanThanhCong = false;
    this.modalVisibleThanhToanThatBai = false;
  }
  huyThanhToan() {
    this.modalVisibleThanhToanThanhCong = false;
    this.modalVisibleThanhToanThatBai = false;
  }
  back() {
    this.router.navigate(['/']);
  }
}
