import { HttpClient } from '@angular/common/http';
import {
  Component,
  ElementRef,
  OnInit,
  ViewChild,
} from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { OHMessageService } from '@onehealth/ui/message';
import { LocalStorage, LocalStorageService, SessionStorageService } from 'ngx-webstorage';
import { SUCCESS_CODE, THONG_TIN_BENH_NHAN, THONG_TIN_CAU_HINH } from 'src/app/constants/constants';
import { ThongTinBenhNhan, ThongTinCauHinh } from 'src/app/models/model';
import { environment } from 'src/environments/environment.prod';
@Component({
  selector: 'scan-info-component',
  templateUrl: './scan-info.component.html',
  styleUrls: ['./scan-info.component.css'],
})
export class ScanInfoComponent implements OnInit {
  @ViewChild('QRCODEInput', { static: false }) qrcodeInput: ElementRef;
  @LocalStorage(THONG_TIN_CAU_HINH) cauHinh: ThongTinCauHinh;

  modalVisibleQuetVanTay = false;
  loading = false;
  loadingMessage = '';
  backUrl = '';
  qrcode = '';
  readingQRCODE = false;
  scanQRCODETimeout: any;
  thongTinBenhNhan: ThongTinBenhNhan;
  isBHYT: boolean;

  constructor(
    private ohMessageService: OHMessageService,
    private router: Router,
    private activatedRoute: ActivatedRoute,
    private sessionStorageService: SessionStorageService,
    private localStorageService: LocalStorageService,
    private http: HttpClient,
  ) { }

  async ngOnInit() {
    await new Promise((resolve) => {
      const interval = setInterval(() => {
        const input = this.qrcodeInput.nativeElement;
        if (input) {
          input.focus();
          clearInterval(interval);
          resolve(null);
        }
      }, 10);
    });
    this.activatedRoute.params.subscribe(
      (params) => {
        this.backUrl = params.backUrl;
        this.isBHYT = params.bhyt.toLowerCase() == "true";
      }
    );
  }

  hex2utf8(hex: string) {
    return decodeURIComponent(hex.replace(/(..)/g, '%$1'));
  }

  convertDate(inputDate: string): string {
    const day = inputDate.slice(0, 2);
    const month = inputDate.slice(2, 4);
    const year = inputDate.slice(4, 8);
    return `${day}/${month}/${year}`;
  }

  scanFace() {
    // console.log('scan face');
  }

  //đọc thẻ CCCD
  async scanCCCD() {
    this.loading = true;
    this.loadingMessage = 'Đang đọc thẻ CCCD. Vui lòng cắm thẻ vào đúng chiều theo hướng dẫn.';
    const res: any = await this.http.post(environment.kioskAPI+'/api/public/cccd/get-info', {}).toPromise();
    if (res.code === SUCCESS_CODE) {
      const data:any = res.result["HTTP/1.1 200 OK"] || res.result;
      if (data.identificationInfo.data) {
        this.thongTinBenhNhan = {
          hoTen: data.identificationInfo.data.personName,
          gioiTinh: data.identificationInfo.data.gender,
          ngaySinh: data.identificationInfo.data.dateOfBirth,
          cccd: data.identificationInfo.data.idCode,
          anhCCCD: 'data:image/jpeg;base64,' + data.imageInfo.data.img_data,
          maBenhNhan: null,
          maBenhAn: null,
          diaChi: {
            text: data.identificationInfo.data.residencePlace,
            tinh: null,
            huyen: null,
            xa: null,
          },
          anhDaiDien: null,
          danToc: data.identificationInfo.data.race,
          sdt: '',
          bhyt: {
            tenDKBD: null,
            diaChiBHYT: null,
            maKCBBD: null,
            ngayBatDau: null,
            ngayKetThuc: null,
            soThe: null,
            cqBHXH: null,
          },
        };
        this.sessionStorageService.store(
          THONG_TIN_BENH_NHAN,
          this.thongTinBenhNhan
        );
        this.back();
      } else {
        this.ohMessageService.warning(
          'Không đọc được thẻ. Vui lòng cắm thẻ vào đúng chiều và thử lại.',
          { ohDuration: 5000 }
        );
      }
    } else {
      this.ohMessageService.warning(
        'Không đọc được thẻ. Vui lòng cắm thẻ vào đúng chiều và thử lại.',
        { ohDuration: 5000 }
      );
      console.log(res.code, ': ', res.message);
    }
    this.loading = false;
  }


  // Quét mã QR CCCD hoặc BHYT
  scanQRCODE(input: string) {
    // console.log('input', input);
    if (this.qrcode !== '' && !this.readingQRCODE) {
      this.loading = true;
      this.loadingMessage = 'Đang đọc QRCODE';
      this.readingQRCODE = true;
      setTimeout(() => {
        if (this.qrcode && this.qrcode !== '') {
          const keys = ['|', '~'];
          const key = keys.find((i) => this.qrcode.includes(i));
          // console.log(key, keys, this.qrcode);

          this.thongTinBenhNhan = null;
          if (this.qrcode.endsWith('$')) {
            //bhyt
            const telexMap: { [key: string]: string } = {
              â: 'aa',
              đ: 'dd',
              ê: 'ee',
            };
            this.qrcode = this.qrcode
              .split('')
              .map((char) => telexMap[char] || char)
              .join('');
            const data = this.qrcode.split(key);
            // console.log(this.qrcode)
            if (data.length === 15) {
              if (this.backUrl.includes('tra-cuu-lich-su')) {
                this.ohMessageService.warning(
                  'Không thể dùng mã QRCODE BHYT hoặc VSSid để tra cứu lịch sử khám. Vui lòng dùng CCCD hoặc VNeID.',
                  { ohDuration: 5000 }
                );
              } else if (this.backUrl.includes('false')) {
                this.ohMessageService.warning(
                  'Không thể dùng mã QRCODE BHYT hoặc VSSid để đăng ký khám viện phí. Vui lòng dùng CCCD hoặc VNeID.',
                  { ohDuration: 5000 }
                );
              } else {
                this.thongTinBenhNhan = {
                  maBenhNhan: null,
                  maBenhAn: null,
                  bhyt: {
                    tenDKBD: null,
                    soThe: data[0],
                    maKCBBD: data[5],
                    ngayBatDau: data[6],
                    ngayKetThuc: null,
                    diaChiBHYT: null,
                    cqBHXH: null,
                  },
                  hoTen: this.hex2utf8(data[1]),
                  ngaySinh: data[2],
                  gioiTinh: data[3] === '1' ? 'Nam' : 'Nữ',
                  diaChi: {
                    text: this.hex2utf8(data[4]),
                    huyen: null,
                    xa: null,
                    tinh: null,
                  },
                  anhDaiDien: null,
                  cccd: null,
                  anhCCCD: null,
                  danToc: null,
                  sdt: null,
                };
                if (this.thongTinBenhNhan.bhyt.maKCBBD.includes('-')) {
                  this.thongTinBenhNhan.bhyt.maKCBBD = this.thongTinBenhNhan.bhyt.maKCBBD
                    .split(/[ -]/)
                    .join('');
                }
              }
            } else if (data.length === 17) {
              if (this.backUrl.includes('tra-cuu-lich-su')) {
                this.ohMessageService.warning(
                  'Không thể dùng mã QRCODE BHYT hoặc VSSid để tra cứu lịch sử khám. Vui lòng dùng CCCD hoặc VNeID.',
                  { ohDuration: 5000 }
                );
              } else if (this.backUrl.includes('false')) {
                this.ohMessageService.warning(
                  'Không thể dùng mã QRCODE BHYT hoặc VSSid để đăng ký khám viện phí. Vui lòng dùng CCCD hoặc VNeID.',
                  { ohDuration: 5000 }
                );
              } else {
                this.thongTinBenhNhan = {
                  maBenhNhan: null,
                  maBenhAn: null,
                  bhyt: {
                    tenDKBD: null,
                    soThe: data[0],
                    maKCBBD: data[5],
                    ngayBatDau: data[6],
                    ngayKetThuc: null,
                    diaChiBHYT: null,
                    cqBHXH: null,
                  },
                  hoTen: this.hex2utf8(data[1]),
                  ngaySinh: data[2],
                  gioiTinh: data[3] === '1' ? 'Nam' : 'Nữ',
                  diaChi: {
                    text: this.hex2utf8(data[15]),
                    huyen: null,
                    xa: null,
                    tinh: null,
                  },
                  anhDaiDien: null,
                  cccd: null,
                  anhCCCD: null,
                  danToc: null,
                  sdt: null,
                };
                if (this.thongTinBenhNhan.bhyt.maKCBBD.includes('-')) {
                  this.thongTinBenhNhan.bhyt.maKCBBD = this.thongTinBenhNhan.bhyt.maKCBBD
                    .split(/[ -]/)
                    .join('');
                }
              }
            }
          } else {
            //cccd
            const data = this.qrcode.split(key);
            //001234567890||Phạm Văn A|13061998|Nam|Văn Lôi, Tam Đồng, Mê Linh, Hà Nội|19082020
            //027099005581 | 125881003 | Nguyễn Quang Cao | 12111999 | Nam | Khu Phố Xuân Bình, Đại Xuân, Quế Võ, Bắc Ninh | 23012025 | | | |
            this.thongTinBenhNhan = {
              maBenhNhan: null,
              maBenhAn: null,
              bhyt: {
                tenDKBD: null,
                diaChiBHYT: null,
                maKCBBD: null,
                ngayBatDau: null,
                ngayKetThuc: null,
                soThe: null,
                cqBHXH: null,
              },
              hoTen: data[2],
              ngaySinh: this.convertDate(data[3]),
              gioiTinh: data[4],
              diaChi: {
                text: data[5],
                tinh: null,
                huyen: null,
                xa: null,
              },
              anhDaiDien: null,
              cccd: data[0],
              anhCCCD: null,
              danToc: null,
              sdt: null,
            };
          }

          if (this.thongTinBenhNhan) {
            this.sessionStorageService.store(
              THONG_TIN_BENH_NHAN,
              this.thongTinBenhNhan
            );
            this.back();
          }
        } else {
          this.ohMessageService.warning(
            'Không đọc được mã QR. Vui lòng thử lại.',
            { ohDuration: 5000 }
          );
        }
        this.loading = false;
        this.qrcode = '';
        this.readingQRCODE = false;
      }, 3500);
    }
  }

  back() {
    if (this.backUrl.includes('dang-ky-kham')) {
      this.router.navigate([
        '/luu-thong-tin-hanh-chinh',
        { backUrl: this.backUrl },
      ]);
    } else {
      this.router.navigateByUrl(this.backUrl);
    }
  }

  formatBirthday(date: string) {
    let date2 = date.split('/').reverse().join('-');
    return date2;
  }

  formatGender(gender: any) {
    if (gender === 'Nam') {
      return 1;
    } else {
      return 0;
    }
  }

  onBlur() {
    this.qrcodeInput.nativeElement.focus();
  }
}
