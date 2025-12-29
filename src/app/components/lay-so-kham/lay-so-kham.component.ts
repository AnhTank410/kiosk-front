import { AfterViewInit, ChangeDetectorRef, Component, ElementRef, Input, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { SUCCESS_CODE, THONG_TIN_BENH_NHAN } from 'src/app/constants/constants';
import { OHMessageService } from '@onehealth/ui/message';
import { SessionStorageService } from 'ngx-webstorage';
import { PrintService } from 'src/app/services/print.service';
import { AuthService } from 'src/app/services/auth.service';
import { HttpClient } from '@angular/common/http';

@Component({
  selector: 'lay-so-kham-component',
  templateUrl: './lay-so-kham.component.html',
  styleUrls: ['./lay-so-kham.component.css'],
})
export class LaySoKhamComponent implements OnInit, AfterViewInit {
  @Input('bhyt') BHYT: boolean;
  stt: string; //số thứ tự khám
  loadingPhieuKham = true;
  trangThaiInPhieu: number = -1; //-1: chưa in, 0: đang in, 1: in thành công,  2: in thất bại
  appService: any;

  constructor(
    private activatedRoute: ActivatedRoute,
    private router: Router,
    private printService: PrintService,
    private ohMessageService: OHMessageService,
    private sessionStorageService: SessionStorageService,
    private el: ElementRef,
    private cdr: ChangeDetectorRef,
    private authService: AuthService,
    private http: HttpClient,
  ) { }

  async ngAfterViewInit(): Promise<void> {
    await this.getThongTinPhieuKham();
  }

  async ngOnInit() {
    try {
      this.BHYT = JSON.parse(
        this.activatedRoute.snapshot.paramMap.get('BHYT').toLowerCase()
      );
    } catch (e) {
      console.error(e);
      this.router.navigateByUrl('/');
    }
  }

  formatDate(date: string | null | undefined) {
    if (date) {
      let date2 = date.split('/').reverse().join('-');
      return date2;
    }
    return null;
  }

  async getThongTinPhieuKham() {
    this.loadingPhieuKham = true;
    // Lấy thông tin kiosk
    const kioskInfoRes: any = await this.http.get('/api/kiosk/his/area-catalog').toPromise();
    this.loadingPhieuKham = false;
    if (kioskInfoRes.code === SUCCESS_CODE) {
      const khuVucId = kioskInfoRes.result.data[0].id;
      const thongTinBenhNhan = this.sessionStorageService.retrieve(
        THONG_TIN_BENH_NHAN
      );
      let param: any;
      if (thongTinBenhNhan) {
        const diaChi = thongTinBenhNhan.diaChi
          ? thongTinBenhNhan.diaChi?.text ||
          thongTinBenhNhan.diaChi?.tinh?.ten +
          ', ' +
          thongTinBenhNhan.diaChi?.huyen?.ten +
          ', ' +
          thongTinBenhNhan.diaChi?.xa?.ten
          : null;
        if (this.BHYT) {
          param = {
            tenNb: thongTinBenhNhan.hoTen,
            ngaySinh: this.formatDate(thongTinBenhNhan.ngaySinh),
            uuTien: false,
            doiTuong: 2,
            khuVucId: khuVucId, //mã định danh khu vực đặt kiosk
            maTheBhyt: thongTinBenhNhan.bhyt?.soThe,
            tinhThanhPhoId: thongTinBenhNhan.diaChi?.tinh?.id,
            quanHuyenId: thongTinBenhNhan.diaChi?.huyen?.id,
            xaPhuongId: thongTinBenhNhan.diaChi?.xa?.id,
            tuNgayTheBhyt: this.formatDate(thongTinBenhNhan.bhyt?.ngayBatDau),
            denNgayTheBhyt: this.formatDate(thongTinBenhNhan.bhyt?.ngayKetThuc),
            maNoiDKBD: thongTinBenhNhan.bhyt?.maKCBBD,
            diaChiTheBhyt: thongTinBenhNhan.bhyt?.diaChi,
            soDienThoai: thongTinBenhNhan.sdt,
            gioiTinh: thongTinBenhNhan.gioiTinh.toLowerCase() === 'nam' ? 1 : 0,
            nbDichVu: false,
            maNb: null,
            diaChi: diaChi,
            soCanCuoc: thongTinBenhNhan.cccd,
            tuyen: 1,
          };
        } else {
          param = {
            tenNb: thongTinBenhNhan.hoTen,
            ngaySinh: this.formatDate(thongTinBenhNhan.ngaySinh),
            uuTien: false,
            doiTuong: 1,
            khuVucId: khuVucId, //mã định danh khu vực đặt kiosk
            tinhThanhPhoId: thongTinBenhNhan.diaChi?.tinh?.id,
            quanHuyenId: thongTinBenhNhan.diaChi?.huyen?.id,
            xaPhuongId: thongTinBenhNhan.diaChi?.xa?.id,
            soDienThoai: thongTinBenhNhan.sdt,
            gioiTinh: thongTinBenhNhan.gioiTinh.toLowerCase() === 'nam' ? 1 : 0,
            nbDichVu: true,
            maNb: null,
            diaChi: diaChi,
            soCanCuoc: thongTinBenhNhan.cccd,
            tuyen: 1,
          };
        }
      } else {
        param = {
          uuTien: false,
          doiTuong: this.BHYT ? '2' : '1',
          khuVucId: khuVucId,
          nbDichVu: !this.BHYT,
          tuyen: 1,
        };
      }
      this.loadingPhieuKham = true;
      this.http.post('/api/kiosk/his/generator', param).subscribe(async (res: any) => {
        if (res.code === SUCCESS_CODE) {
          this.stt = res.result.data.stt;
          this.cdr.detectChanges();
          const phieu = this.el.nativeElement.querySelector('#phieu-in');
          this.trangThaiInPhieu = phieu ? await this.printService.print(phieu) : 2;
        } else {
          this.ohMessageService.error('Lấy số phiếu thất bại.');
        }
        this.loadingPhieuKham = false;
      });
    } else {
      this.ohMessageService.warning('Lấy thông tin Kiosk thất bại');
    }
  }
}
