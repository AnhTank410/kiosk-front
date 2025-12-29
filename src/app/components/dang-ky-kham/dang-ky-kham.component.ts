import { HttpClient } from '@angular/common/http';
import {
  AfterViewInit,
  ChangeDetectorRef,
  Component,
  OnDestroy,
  OnInit,
  TemplateRef,
  ViewChild,
} from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { OHMessageService } from '@onehealth/ui/message';
import { LocalStorageService, SessionStorageService } from 'ngx-webstorage';
import { SUCCESS_CODE, THONG_TIN_BENH_NHAN, THONG_TIN_CAU_HINH } from 'src/app/constants/constants';
import { ThongTinBenhNhan, ThongTinCauHinh } from 'src/app/models/model';
import { AuthService } from 'src/app/services/auth.service';
import { EhcRequestService } from 'src/app/services/ehc-request.service';
import { PrintService } from 'src/app/services/print.service';
import { environment } from 'src/environments/environment.prod';
@Component({
  selector: 'dang-ky-kham-component',
  templateUrl: './dang-ky-kham.component.html',
  styleUrls: ['./dang-ky-kham.component.css'],
  // changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DangKyKhamComponent implements OnInit, OnDestroy, AfterViewInit {
  @ViewChild('dangKyKham_template') dangKyKham_template: TemplateRef<any>;
  @ViewChild('inPhieu_template') inPhieu_template: TemplateRef<any>;
  @ViewChild('thanhToan_template') thanhToan_template: TemplateRef<any>;

  currentStep = 1;
  BHYT: boolean;
  steps = [];
  modalVisibleThanhToanThanhCong = false;
  modalVisibleThanhToanThatBai = false;
  CCCDButtonDisable = false;
  QRCODEButtonDisable = false;
  loading = false;
  loadingMessage = '';
  dsDichVu: any[] = [];
  dichVu: any;
  dsPhongKham: any[] = [];
  phongKham: any;
  trangThaiInPhieu: number; //-1: chưa in, 0: đang in, 1: in thành công,  2: in thất bại
  inPhieuRef: boolean = false;
  stt: string | number;
  maBenhNhan: string = '';
  thongTinBenhNhan: ThongTinBenhNhan;
  maBenhAn: string = '';
  tongTien: number = 0;
  trangThaiThanhToan: number = -1; //-1: chưa tt, 0: đang tt, 1: tt thành công,  2: tt thất bại
  choPhepThanhToan: boolean;
  dangKyKhamRes: any;
  qrImage: string;
  cauHinh: ThongTinCauHinh;
  thoiGianChoThanhToan: number;
  thoiGianCheckThanhToan: number;
  donViThanhToan = 'Vietcombank';
  soHoaDon = '';
  tranCheckInterval: any;
  currentTemplateRef: TemplateRef<any> | null = null;


  // EHC
  idLoaiKham = false;

  constructor(
    private activatedRoute: ActivatedRoute,
    private router: Router,
    private http: HttpClient,
    private ohMessageService: OHMessageService,
    private sessionStorageService: SessionStorageService,
    private localStorageService: LocalStorageService,
    private printService: PrintService,
    private cdr: ChangeDetectorRef,
    private ehc: EhcRequestService,
    private authService: AuthService 
  ) { }

  ngOnInit(): void {
    try {
      this.BHYT = JSON.parse(
        this.activatedRoute.snapshot.paramMap.get('BHYT').toLowerCase()
      );
    } catch (e) {
      console.error(e);
      this.router.navigateByUrl('/');
    }

    this.cauHinh = this.localStorageService.retrieve(THONG_TIN_CAU_HINH);

    if (!this.cauHinh) {
      this.router.navigateByUrl('./cau-hinh');
    }

    this.thoiGianChoThanhToan = this.cauHinh.thoiGianChoThanhToan;

    this.thoiGianCheckThanhToan = this.cauHinh.thoiGianCheckThanhToan;

    // console.log(this.thoiGianChoThanhToan, this.thoiGianCheckThanhToan);

    this.thongTinBenhNhan = this.sessionStorageService.retrieve(
      THONG_TIN_BENH_NHAN
    );
    // console.log(this.thongTinBenhNhan);
    // console.log(this.cauHinh)
    this.getDSDichVu();
    //console.log(this.cauHinh.choPhepThanhToan);
    if (this.BHYT) {
      this.steps = [
        {
          template: 'ScanInfo_template',
          title: 'Định danh',
        },
        {
          template: 'dangKyKham_template',
          title: 'Đăng ký khám BHYT',
        },
        {
          template: 'inPhieu_template',
          title: 'In phiếu',
        },
      ];
    } else if (this.cauHinh.choPhepThanhToan) {
      this.steps = [
        {
          template: 'ScanInfo_template',
          title: 'Định danh',
        },
        {
          template: 'dangKyKham_template',
          title: 'Đăng ký khám Viện phí',
        },
        {
          template: 'thanhToan_template',
          title: 'Thanh toán QRcode',
        },
        {
          template: 'inPhieu_template',
          title: 'In phiếu',
        },
      ];
    } else {
      this.steps = [
        {
          template: 'ScanInfo_template',
          title: 'Định danh',
        },
        {
          template: 'dangKyKham_template',
          title: 'Đăng ký khám Viện phí',
        },
        {
          template: 'inPhieu_template',
          title: 'In phiếu',
        },
      ];
    }
  }
  ngAfterViewInit(): void {
    this.updateCurrentTemplate();
    console.log("template",this.currentTemplateRef);
  }
  ngOnDestroy(): void {
    clearInterval(this.tranCheckInterval);
  }

  updateCurrentTemplate() {
    //console.log("currentStep", this.currentStep);
    const currentStep = this.steps[this.currentStep]?.template;
    //console.log("currentStep", currentStep);
    this.currentTemplateRef = this[currentStep] || null;
  }
  async getDSDichVu() {
    this.loading = true;
    this.loadingMessage = 'Đang lấy danh sách dịch vụ. Vui lòng chờ!';
    // xử lý theo từng cấu hình HIS
    const hisProvider = this.cauHinh.hisProvider.toUpperCase();
    switch (hisProvider) {
      case "VNPT":     
        const yourToken = this.authService.getToken();
        // const resdv = await this.http.request('GET', environment.kioskAPI+'/GetCategory', {
        //   body: { TenDanhMuc: loaihinhkcb },
        //   headers: {
        //     Authorization: `Bearer ${yourToken}`
        //   }
        // }).toPromise();
        const resdv: any = await this.http.post('http://localhost:3000/proxy/GetCategory',
          { TenDanhMuc: 'loaihinhkcb' },
          {
            headers: {
              Authorization: `Bearer ${yourToken}`
            }
          }
        ).toPromise();
        
        if (resdv.isError === SUCCESS_CODE) {
          this.dsDichVu = [...resdv.data];
          console.log(this.dsDichVu);
        } else {
          this.dsDichVu = [];
          this.ohMessageService.error(resdv.message, {
            ohDuration: 5000,
          });
        }
        break;
      case "EHC":
        const resEhc: any = await this.http.get(`/khoa?ID_LOAI_KHAM=${this.BHYT ? 1 : 2}`,
          { headers: this.ehc.getHeader() }
        ).toPromise();
        if (resEhc.code == this.cauHinh.hisConfig.SUCCESS_CODE) {
          this.dsDichVu = [...resEhc.data];
        } else {
          this.dsDichVu = [];
        }
        break;
    }
    this.loading = false;
  }

  async getDSPhongCho(dichVu: any) {
    this.loading = true;
    this.loadingMessage = 'Đang lấy danh sách phòng chờ. Vui lòng chờ!';
    // xử lý theo từng cấu hình HIS
    const hisProvider = this.cauHinh.hisProvider.toUpperCase();
    switch (hisProvider) {
      case "VNPT":
        this.phongKham = null;
        const dichVuId = dichVu.id;
        //const resVnpt: any = await this.http.get(`/api/kiosk/his/waiting-room?dichVuId=${dichVuId}`).toPromise();
        const yourToken = this.authService.getToken();
        // const resVnpt: any = await this.http.request('GET', environment.kioskAPI+`GetOutpatientClinic`,
        // {
        //   body: { maKhoa: dichVuId },
        //   headers: {
        //     Authorization: `Bearer ${yourToken}`
        //   }
        // }).toPromise();
        const resVnpt: any = await this.http.post('http://localhost:3000/proxy/GetCategory',
          { maKhoa: dichVuId },
          {
            headers: {
              Authorization: `Bearer ${yourToken}`
            }
          }
        ).toPromise();
        if (resVnpt.isError === SUCCESS_CODE) {
          this.dsPhongKham = [...resVnpt.data];
          this.dsPhongKham = this.dsPhongKham.sort(
            (pk1: any, pk2: any) => pk1.choKham - pk2.choKham
          );
        } else {
          this.dsPhongKham = [];
          this.ohMessageService.error('Không lấy được danh sách phòng chờ.', {
            ohDuration: 5000,
          });
        }
        break
      case "EHC":
        const resEhc: any = await this.http.get(`/phong-kham?MA_KHOA=${dichVu.MA_KHOA}&ID_LOAI_KHAM=${this.BHYT ? 1 : 2}`,
          { headers: this.ehc.getHeader(dichVu.MA_KHOA) }
        ).toPromise();
        // const resEhc = {
        //   "code": "000",
        //   "message": "Success",
        //   "data": [
        //     {
        //       "MA_KHOA": "1",
        //       "MA_PHONG_KHAM": "KHT",
        //       "TEN_PHONG_KHAM": "Khám Hiến Tạng",
        //       "ID_LOAI_KHAM": "003",
        //       "ID_NHOM_PHONG_KHAM": "123",
        //       "MA_NHOM_PHONG_KHAM": "123",
        //       "TEN_NHOM_PHONG_KHAM": "Khám Nội",
        //       "ID_PHONG_KHAM": "345",
        //       "DON_GIA_PHONG_KHAM": 190000,
        //       "DON_GIA_BHYT": 170000,
        //       "DON_GIA_THU_THEM": 0
        //     }
        //   ]
        // }
        if (resEhc.code == this.cauHinh.hisConfig.SUCCESS_CODE) {
          this.dsPhongKham = [...resEhc.data];
        } else {
          this.dsPhongKham = [];
        }
        break;
    }
    this.loading = false;
  }

  chonPhongKham(phongKham: any) {
    this.phongKham = phongKham;
    // console.log(phongKham);
  }

  chonDichVu(dichVu: any) {
    this.dichVu = dichVu;
    // console.log(dichVu);
    this.getDSPhongCho(dichVu);
  }

  formatDate(date: string) {
    let date2 = date.split('/').reverse().join('-');
    return date2;
  }

  formatDateEHC(dateStr: string): string {
    const [dd, MM, yyyy] = dateStr.split('/');
    return `${yyyy}-${MM}-${dd}`;
  }

  async laySoPhieu() {
    // xử lý theo từng cấu hình HIS
    const hisProvider = this.cauHinh.hisProvider.toUpperCase();
    switch (hisProvider) {
      case "VNPT":
        this.loading = true;
        //this.loadingMessage = 'Đang lấy thông tin Kiosk.';
        //const kioskInfoRes: any = await this.http.get('/api/kiosk/his/area-catalog').toPromise();// Lấy thông tin kiosk
        //if (kioskInfoRes.code === SUCCESS_CODE) {
          //const khuVucId = kioskInfoRes.result.data[0].id;
        console.log(this.thongTinBenhNhan);
        console.log(this.phongKham)
          let param: any = {
            MaBenhNhan: this.thongTinBenhNhan.maBenhNhan,
            NgayDangKy: new Date().toISOString(),
            HoVaTen: this.thongTinBenhNhan.hoTen,
            NgayThangNamSinh: this.formatDate(this.thongTinBenhNhan.ngaySinh),
            dichVuId: this.dichVu.id,
            MaPhong: this.phongKham.maPhong,
            //khuVucId: khuVucId, //mã định danh khu vực đặt kiosk
            nbDichVu: true,
            MaTinhThanh: this.thongTinBenhNhan.diaChi.tinh.code,
            quanHuyenId: this.thongTinBenhNhan.diaChi.huyen.code,
            MaPhuongXa: this.thongTinBenhNhan.diaChi.xa.code,
            soDienThoai: this.thongTinBenhNhan.sdt,
            maNb: '',
            GioiTinh:
              this.thongTinBenhNhan.gioiTinh.toLowerCase() === 'nam' ? "1" : "0",
            DanToc: this.thongTinBenhNhan.danToc.code,
            MaNgheNghiep: this.thongTinBenhNhan.ngheNghiep.code,
            QuocTich: this.thongTinBenhNhan.quocTich.code,
            MaMoiQuanHe: "",
	          NguoiNha: "",
            MaThe: this.thongTinBenhNhan.bhyt.soThe,
          };
          if (this.BHYT) {
            param = {
              ...param,
              doituong: 2,
              maTheBhyt: this.thongTinBenhNhan.bhyt.soThe,
              tuNgayTheBhyt: this.formatDate(this.thongTinBenhNhan.bhyt.ngayBatDau),
              denNgayTheBhyt: this.formatDate(
                this.thongTinBenhNhan.bhyt.ngayKetThuc
              ),
              maNoiDKBD: this.thongTinBenhNhan.bhyt.maKCBBD,
              tuyen: 1,
              diaChiTheBhyt: this.thongTinBenhNhan.bhyt.diaChiBHYT,
              diaChi:
                this.thongTinBenhNhan.diaChi.tinh.name +
                ', ' +
                this.thongTinBenhNhan.diaChi.huyen.name +
                ', ' +
                this.thongTinBenhNhan.diaChi.xa.name,
              //soCanCuoc: this.thongTinBenhNhan.cccd,
            };
          } else {
            param = {
              ...param,
              doituong: 1,
              tuyen: 1,
              diaChi:
                this.thongTinBenhNhan.diaChi.tinh.name +
                ', ' +
                this.thongTinBenhNhan.diaChi.huyen.name +
                ', ' +
                this.thongTinBenhNhan.diaChi.xa.name,
              SoCMND: this.thongTinBenhNhan.cccd,
              //thebhyt: this.BHYT,
            };
          //}
          // this.loading = true;
          this.loadingMessage = 'Đang đăng ký khám. Vui lòng chờ!';
          const yourToken = this.authService.getToken();
          console.log(param);
          this.http.post(environment.kioskAPI+'/api/KioskRegister',
             param,
            {
              headers: {
                Authorization: `Bearer ${yourToken}`
              }
            }
            ).subscribe(async (res: any) => {
            if (res.isError === SUCCESS_CODE) {
              //test
              this.stt = res.data.stt = 1;
              //this.dangKyKhamRes = res.data ;
              this.dangKyKhamRes = JSON.parse('{"data":{"stt":1,"tongTienThanhToan":100000,"maNb":"100","maHoSo":"100"}}');
              this.tongTien = res.data.tongTienThanhToan=100000;
              this.thongTinBenhNhan.maBenhNhan = res.data.maNb="100";
              this.thongTinBenhNhan.maBenhAn = res.data.maHoSo="100";
              this.currentStep += 1;
              this.updateCurrentTemplate();
              this.cdr.detectChanges();
              console.log(this.currentStep)
              if (!this.cauHinh.choPhepThanhToan) {
                setTimeout(async () => {
                  this.loading = true;
                  this.loadingMessage = "Đang in phiếu";
                  this.trangThaiInPhieu = await this.printService.print(document.getElementById('phieu-in'))
                  this.loading = false;
                }, 1000);
              } else {
                this.trangThaiInPhieu = -1;
                //this.thanhToan();
                this.cdr.detectChanges();
              }
            } else {
              this.ohMessageService.error('Đăng ký khám thất bại!' + res?.message);
            }
            this.loading = false;
          });
        } 
        // else {
        //   this.ohMessageService.error('Không lấy được thông tin Kiosk.', {
        //     ohDuration: 5000,
        //   });
        // }
        break;
      case "EHC":
        this.loading = true;
        const body = {
          "THONG_TIN_BENH_NHAN": {
            "ID_BN": this.thongTinBenhNhan.idBenhnhan,
            "MA_BN": this.thongTinBenhNhan.maBenhNhan,
            "HO_TEN": this.thongTinBenhNhan.hoTen,
            "MATINH_CUTRU": this.thongTinBenhNhan.diaChi.tinh.ma,
            "MAHUYEN_CU_TRU": this.thongTinBenhNhan.diaChi.huyen.ma,
            "MAXA_CU_TRU": this.thongTinBenhNhan.diaChi.xa.ma,
            "MA_DANTOC": this.thongTinBenhNhan.danToc.ma,
            "MA_QUOCTICH": this.thongTinBenhNhan.quocTich.ma,
            "MA_NGHE_NGHIEP": this.thongTinBenhNhan.ngheNghiep.ma,
            "DIA_CHI": this.thongTinBenhNhan.diaChi.text,
            "NGAY_SINH": this.formatDateEHC(this.thongTinBenhNhan.ngaySinh),
            "GIOI_TINH": this.thongTinBenhNhan.gioiTinh ? 1 : 2,
          },
          "THONG_TIN_DICH_VU": {
            "ID_KHOA": this.dichVu.ID_KHOA,
            "ID_PHONG_KHAM": this.phongKham.ID_PHONG_KHAM,
          },
        }
        const resEhc: any = await this.http.post(`/dangky-kcb`, body, {
          headers: this.ehc.getHeader(this.thongTinBenhNhan.maBenhNhan)
        }).toPromise();
        if (resEhc.code == this.cauHinh.hisConfig.SUCCESS_CODE) {
          this.stt = resEhc.data.THONG_TIN_TIEP_NHAN.STT_LK;
          this.tongTien = resEhc.data.THONG_TIN_DANG_KY.DON_GIA_DANG_KY;
          this.thongTinBenhNhan.maBenhNhan = resEhc.data.THONG_TIN_BENH_NHAN.MA_BN;
          this.qrImage = resEhc.data.THONG_TIN_THANH_TOAN.QR_CODE;
          this.currentStep += 1;
          this.trangThaiInPhieu = -1;
          this.cdr.detectChanges();
        } else {
          this.ohMessageService.error("Đăng ký khám thất bại");
        }
        this.loading = false;
        break;
    }
  }

  async inPhieu() {
    this.loading = true;
    this.loadingMessage = "Đang in phiếu";
    this.trangThaiInPhieu = await this.printService.print(document.getElementById('phieu-in'))
    this.loading = false;
  }

  async dangKyKham() {
    // xử lý theo từng cấu hình HIS
    const hisProvider = this.cauHinh.hisProvider.toUpperCase();
    switch (hisProvider) {
      case "VNPT":
        if (!this.dichVu) {
          this.ohMessageService.warning('Bạn chưa chọn dịch vụ');
          return;
        }
        if (!this.phongKham) {
          this.ohMessageService.warning('Bạn chưa chọn phòng khám');
          return;
        }
        break;
      case "EHC":
        if (!this.dichVu) {
          this.ohMessageService.warning('Bạn chưa chọn khoa');
          return;
        }
        if (!this.phongKham) {
          this.ohMessageService.warning('Bạn chưa chọn phòng khám/dịch vụ');
          return;
        }
        break;
    }
    await this.laySoPhieu();
  }

  thanhToan() {
    try {
      this.loading = true;
      this.loadingMessage = 'Đang lấy thông tin thanh toán';
      // create-qrcode
      if (!this.cauHinh?.bank) {
        this.ohMessageService.warning("Vui lòng cấu hình thông tin ngân hàng!");
        return;
      }
      const param: any = {
        // unitCode: "",
        dvtt: this.cauHinh.bank,
        maHoSo: this.thongTinBenhNhan.maBenhAn,
        // checksum: '',
      };
      this.http
        .post(`/api/payment/${this.cauHinh.bank?.toUpperCase()}/vantin`, param, {
          headers: {
            Authorization: "Basic ZWhlYWx0aDpWbnB0QDEyMyMjMQ==",
          }
        })
        .subscribe((res: any) => {
          this.loading = false;
          if (res.code == SUCCESS_CODE) {
            this.qrImage = 'data:image/png;base64,' + res.data.qrCodeImg;
            this.soHoaDon = res.data.soHoaDon;
            this.currentStep = 2;
            this.trangThaiThanhToan = 0;
            this.kiemTraThanhToan();
          } else {
            this.ohMessageService.error(
              'Thất bại khi lấy mã QRcode thanh toán'
            );
          }
        });
    } catch (e) {
      this.ohMessageService.error('Có lỗi xảy ra');
      console.error('thanhToan: ', e);
    }
  }

  // sau một khoảng thời gian nhất định, sẽ gửi API kiểm tra xem đã thanh toán hay chưa? có thành công hay không?
  kiemTraThanhToan() {
    this.trangThaiThanhToan = 0;
    const param = {
      "dvtt": this.cauHinh.bank,
      "sohoadon": this.soHoaDon,
      "unitCode": "01009"
    };
    this.tranCheckInterval = setInterval(() => {
      this.http
        .post(`/api/payment/${this.cauHinh.bank.toUpperCase()}/check-trans`, param, {
          headers: {
            Authorization: "Basic ZWhlYWx0aDpWbnB0QDEyMyMjMQ==",
          }
        })
        .subscribe((res: any) => {
          if (res.code == '000') {
            if (res.data.trangthai === '00') {
              this.trangThaiThanhToan = 1;
              setTimeout(async () => {
                this.currentStep = 3;
                this.trangThaiInPhieu = await this.printService.print(document.getElementById('phieu-in'))
              }, 3000);
            } else {
              this.trangThaiThanhToan = 2;
            }
            clearInterval(this.tranCheckInterval);
            clearTimeout(tranCheckTimeout);
          }
        });
    }, this.thoiGianCheckThanhToan * 1000);

    const tranCheckTimeout = setTimeout(() => {
      clearInterval(this.tranCheckInterval);
      this.currentStep -= 1;
      this.ohMessageService.warning('Quá thời gian thanh toán');
    }, this.thoiGianChoThanhToan * 1000);
  }
}
