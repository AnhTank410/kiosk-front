import { Location } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import {
  ChangeDetectorRef,
  Component,
  HostListener,
  OnInit,
} from '@angular/core';
import { Router } from '@angular/router';
import { OHMessageService } from '@onehealth/ui/message';
import { LocalStorageService } from 'ngx-webstorage';
import { fromEvent } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { THONG_TIN_CAU_HINH } from 'src/app/constants/constants';
import { ThongTinCauHinh } from 'src/app/models/model';

@Component({
  selector: 'app-cau-hinh',
  templateUrl: './cau-hinh.component.html',
  styleUrls: ['./cau-hinh.component.scss'],
})
export class CauHinhComponent implements OnInit {
  thongTinCauHinh: ThongTinCauHinh;
  //printerList: [16, 8];
  printerList: string[] = [];
  scannerTypeList = ['normal-scanner', 'vtc-scanner'];
  drawerVisible: boolean = false;
  tooltipVisible: boolean = false;
  gutter = [16, 8];
  screenRatio: number;
  hisConfigString: string;

  @HostListener('window:resize', ['$event'])
  onResize(event: Event): void {
    this.updateScreenRatio();
  }

  updateScreenRatio(): void {
    this.screenRatio = window.innerWidth / window.innerHeight;
    const interval = setInterval(() => {
      const viTriElement = document.getElementById('vi-tri');
      if (viTriElement) {
        viTriElement.style.left = this.thongTinCauHinh.viTriKioskX + '%';
        viTriElement.style.top = this.thongTinCauHinh.viTriKioskY + '%';
        if (this.drawerVisible) {
          this.showDrawer();
        }
        clearInterval(interval);
      }
    }, 10);
  }

  constructor(
    private localStorageService: LocalStorageService,
    private messageService: OHMessageService,
    private cdr: ChangeDetectorRef,
    private location: Location,
    private router: Router,
    private http: HttpClient,
  ) {
    this.updateScreenRatio();
  }

  async ngOnInit(): Promise<void> {
    this.thongTinCauHinh = this.localStorageService.retrieve(
      THONG_TIN_CAU_HINH
    );
    // console.log(this.thongTinCauHinh.tenBenhVien);
    // try {
    //   const res: any = await this.http
    //     .get('/api/kiosk-setting/search?filter=id==1&page=0&size=10&sort=id%2Casc')
    //     .toPromise();
    //   if (res.code === SUCCESS_CODE) {
    //     this.thongTinCauHinh = res.result.content[0];
    //     this.hisConfigString = JSON.stringify(this.thongTinCauHinh.hisConfig, null, 2);

    //     // EHC demo
    //     // this.thongTinCauHinh.choPhepLaySo = false;
    //     // this.thongTinCauHinh.hisProvider = "EHC";
    //     // this.thongTinCauHinh.hisUrl = "http://192.168.2.60:8080/hdbank/";
    //     // this.thongTinCauHinh.hisConfig = {
    //     //   SUCCESS_CODE: "000",
    //     //   secret: "F5BC75C0D9092FCBBDCCBADED6C128F5B72FA4A10A34F4CE94BB09B406B1EDDD",
    //     // };
    //   } else {
    //     throw new Error();
    //   }
    // } catch (e) {
    //   console.error("Lấy thông tin cấu hình thất bại");
    //   this.messageService.error("Lấy thông tin cấu hình thất bại");
    // }
    if (!this.thongTinCauHinh) {
      this.thongTinCauHinh = {
        id: 1,
        tenBenhVien: '',
        thoiGianChoThanhToan: 120,
        thoiGianCheckThanhToan: 10,
        thoiGianAutoBackHome: 60,
        choPhepThanhToan: false,
        checkAnhCCCD: true,
        mayIn: 'abc',
        mayQuet: '',
        banDo: '',
        viTriKioskX: 0,
        viTriKioskY: 0,
        choPhepLaySo: false,
        kichThuocPhieuIn: 80,
        website: "",
        choPhepKhamBHYT: true,
        cccdCb: "",
        hoTenCb: "",
        hisProvider: "",
        hisUrl: "",
        hisConfig: {},
        bank: "",
      };
    }
    await this.getPrinters();
  }

  onHisConfigStringChange(text: string) {
    try {
      this.thongTinCauHinh.hisConfig = JSON.parse(text);
      console.log(this.thongTinCauHinh.hisConfig);
    } catch(e) {
      console.error(e);
    }
  }

  // onUpload(event: any) {
  //   const selectedFile = event.target.files[0];
  //   if (selectedFile) {
  //     const reader = new FileReader();
  //     reader.readAsDataURL(selectedFile);
  //     reader.onload = () => {
  //       const img = new Image();
  //       img.src = reader.result.toString();
  //       img.onload = () => {
  //         // console.log(img.width + ' ' + img.height);
  //         if (img.width >= 820 && img.height >= 312) {
  //           this.thongTinCauHinh.banDo = reader.result;
  //         } else {
  //           this.messageService.warning('Kích thước ảnh quá nhỏ.');
  //         }
  //       };
  //       img.onerror = (e) => {
  //         console.log(e);
  //       };
  //     };
  //     reader.onerror = (error) => {
  //       console.log('Error: ', error);
  //     };
  //   }
  // }
  // upload() {
  //   const uploadInput = document.getElementById('uploadInput');
  //   // console.log(uploadInput);
  //   uploadInput.click();
  // }
  upload() {
  fetch('assets/map.jpg') // đường dẫn ảnh trong assets
    .then(res => res.blob())
    .then(blob => {
      const reader = new FileReader();

      reader.onload = () => {
        const img = new Image();
        img.src = reader.result as string;

        img.onload = () => {
          if (img.width >= 820 && img.height >= 312) {
            this.thongTinCauHinh.banDo = reader.result; // base64
          } else {
            this.messageService.warning('Kích thước ảnh quá nhỏ.');
          }
        };

        img.onerror = (e) => {
          console.error('Lỗi khi tải ảnh:', e);
        };
      };

      reader.onerror = (error) => {
        console.error('Lỗi khi đọc blob:', error);
      };

      reader.readAsDataURL(blob);
    })
    .catch(error => {
      console.error('Lỗi khi fetch ảnh:', error);
    });
  }

  async getPrinters() {
    // const printerListRes: any = await this.http
    //   .get('/api/agent-printer/get-printer')
    //   .toPromise();
    // if (printerListRes.code === SUCCESS_CODE) {
    //   this.printerList = printerListRes.result;
    // }
    this.printerList = [
      'Máy in 1',
      'Máy in 2']
  }

  async luuThongTinCauHinh() {
    if (!this.thongTinCauHinh.tenBenhVien) {
      this.messageService.warning('Bạn chưa nhập tên bệnh viện');
      return;
    }
    if (
      !this.thongTinCauHinh.thoiGianAutoBackHome ||
      !this.thongTinCauHinh.thoiGianCheckThanhToan ||
      !this.thongTinCauHinh.thoiGianChoThanhToan
    ) {
      this.messageService.warning('Thời gian không thể để trống');
      return;
    }
    if (!this.thongTinCauHinh?.mayIn) {
      this.messageService.warning('Bạn chưa chọn máy in');
      return;
    }
    if (!this.thongTinCauHinh?.mayQuet) {
      this.messageService.warning('Bạn chưa chọn máy quét');
      return;
    }
    if (!this.thongTinCauHinh?.kichThuocPhieuIn) {
      this.messageService.warning('Bạn chưa chọn kích thước phiếu in');
      return;
    }
    if (!this.thongTinCauHinh?.hisProvider) {
      this.messageService.warning('HIS PROVIDER không thể để trống');
      return;
    }
    if (!this.thongTinCauHinh?.hisUrl) {
      this.messageService.warning('HIS URL không thể để trống');
      return;
    }
    if (!this.hisConfigString) {
      this.messageService.warning('HIS config không thể để trống');
      return;
    }

    // Lưu thông tin cấu hình
    this.localStorageService.store(THONG_TIN_CAU_HINH, this.thongTinCauHinh);
    // try {
    //   const res: any = await this.http
    //     .post('/api/kiosk-setting/save', this.thongTinCauHinh)
    //     .toPromise();
    //   if (res.code === SUCCESS_CODE) {
    //     this.messageService.remove();
    //     this.messageService.success('Lưu cấu hình thành công');
    //     document.location.reload();
    //   } else {
    //     throw Error();
    //   }
    // } catch (e) {
    //   console.error("Lưu cấu hình thất bại");
    //   this.messageService.error("Lưu cấu hình thất bại");
    // }
  }

  goBack() {
    this.location.back();
    this.router.navigateByUrl('/');
  }

  showDrawer() {
    if (!this.thongTinCauHinh.banDo || this.thongTinCauHinh.banDo === '') {
      this.messageService.warning('Bạn chưa upload bản đồ!');
    } else {
      this.drawerVisible = true;
      const viTriElement = document.getElementById('vi-tri');
      viTriElement.style.left = this.thongTinCauHinh.viTriKioskX + '%';
      viTriElement.style.top = this.thongTinCauHinh.viTriKioskY + '%';
      const banDoElement = document.getElementById('ban-do');

      //khi chạy trên màn hình cảm ứng
      fromEvent(viTriElement, 'touchstart').subscribe(() => {
        fromEvent(banDoElement, 'touchmove')
          .pipe(takeUntil(fromEvent(document, 'touchend')))
          .subscribe((mousemove: any) => {
            this.tooltipVisible = false;
            const touch = mousemove.touches[0];
            const banDoRect = banDoElement.getBoundingClientRect();
            const viTriRect = viTriElement.getBoundingClientRect();
            let x =
              ((touch.clientX - banDoRect.left - viTriRect.width / 2) /
                banDoRect.width) *
              100;
            let y =
              ((touch.clientY - banDoRect.top - viTriRect.height / 2) /
                banDoRect.height) *
              100;
            x = x <= -2 ? -2 : x;
            y = y <= -2 ? -2 : y;
            x = x >= 97 ? 97 : x;
            y = y >= 97 ? 97 : y;
            this.thongTinCauHinh.viTriKioskX = x;
            this.thongTinCauHinh.viTriKioskY = y;
            viTriElement.style.left = this.thongTinCauHinh.viTriKioskX + '%';
            viTriElement.style.top = this.thongTinCauHinh.viTriKioskY + '%';
          });
      });

      //khi chạy trên màn hình thường có con trỏ chuột
      fromEvent(viTriElement, 'mousedown').subscribe(() => {
        fromEvent(banDoElement, 'mousemove')
          .pipe(takeUntil(fromEvent(document, 'mouseup')))
          .subscribe((mousemove: any) => {
            console.log(mousemove);
            const banDoRect = banDoElement.getBoundingClientRect();
            const viTriRect = viTriElement.getBoundingClientRect();
            let x =
              ((mousemove.clientX - banDoRect.left - viTriRect.width / 2) /
                banDoRect.width) *
              100;
            let y =
              ((mousemove.clientY - banDoRect.top - viTriRect.height / 2) /
                banDoRect.height) *
              100;
            x = x <= -2 ? -2 : x;
            y = y <= -2 ? -2 : y;
            x = x >= 97 ? 97 : x;
            y = y >= 97 ? 97 : y;
            this.thongTinCauHinh.viTriKioskX = x;
            this.thongTinCauHinh.viTriKioskY = y;
            viTriElement.style.left = this.thongTinCauHinh.viTriKioskX + '%';
            viTriElement.style.top = this.thongTinCauHinh.viTriKioskY + '%';
            // console.log(this.viTriKiosk);
          });
      });
    }
  }

  hiddenDrawer() {
    this.drawerVisible = false;
  }

  luuViTri() {
    this.hiddenDrawer();
  }
}
