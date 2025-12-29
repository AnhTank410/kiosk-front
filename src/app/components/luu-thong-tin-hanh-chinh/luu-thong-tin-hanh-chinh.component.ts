import { HttpClient } from '@angular/common/http';
import {
  AfterViewInit,
  Component,
  ElementRef,
  HostListener,
  OnDestroy,
  OnInit,
  ViewChild,
} from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { OHMessageService } from '@onehealth/ui/message';
import { LocalStorageService, SessionStorageService } from 'ngx-webstorage';
import { Observable, Subject } from 'rxjs';
import {
  SUCCESS_CODE,
  THONG_TIN_BENH_NHAN,
  THONG_TIN_CAU_HINH,
} from 'src/app/constants/constants';
import { ThongTinBenhNhan, ThongTinCauHinh } from 'src/app/models/model';
import { AuthService } from 'src/app/services/auth.service';
import { EhcRequestService } from 'src/app/services/ehc-request.service';

@Component({
  selector: 'app-luu-thong-tin-hanh-chinh',
  templateUrl: './luu-thong-tin-hanh-chinh.component.html',
  styleUrls: ['./luu-thong-tin-hanh-chinh.component.scss'],
})
export class LuuThongTinHanhChinhComponent
  implements OnInit, OnDestroy, AfterViewInit {
  infoLoading = false;
  infoLoadingMessage = '';
  webcamLoading = false;
  webcamLoadingMessage = '';
  thongTinBenhNhan: ThongTinBenhNhan;
  cauHinh: ThongTinCauHinh;
  backUrl = '';
  buttonDisable = false;
  isBHYT: boolean;
  haveCheckFace = false;
  checkFaceResult: boolean;
  haveBhytInfo = false;
  sdtFocus = true;
  isBHYTVisible: boolean = false;

  //webcam
  cameraDrawerVisible = false;
  allowCameraSwitch = true;
  multipleWebcamsAvailable = false;
  deviceId!: string;
  // video: any;
  camId: any;
  listCam: any[];

  //
  dsTinh = [];
  dsHuyen = [];
  dsXa = [];
  tinh: any;
  xa: any;
  private _huyen: any;

  get huyen() {
    return this._huyen;
  }

  set huyen(value: any) {
    this._huyen = value;
  }

  dsDanToc : { ma: string, ten: string }[] = [];
  danToc: { ma: string, ten: string };

  dsQuocTich: { stt: string, ma: string, ten: string }[]=[];
  quocTich: { stt: string, ma: string, ten: string };

  dsNgheNghiep: { ma: string, ten: string }[] = [];
  ngheNghiep: { ma: string, ten: string };

  // webcam snapshot trigger
  trigger: Subject<void> = new Subject<void>();
  switchCamera: Observable<boolean | string> = new Observable();

  @ViewChild('video') video!: ElementRef<HTMLVideoElement>;
  @ViewChild('canvas') canvas!: ElementRef<HTMLCanvasElement>;
  devices: any[] = [];
  cameraId = 0;
  detectFaceInterval: any;

  gutter = [8, 8];
  screenRatio: number;

  constructor(
    private router: Router,
    private activatedRouter: ActivatedRoute,
    private sessionStorageService: SessionStorageService,
    private ohMessageService: OHMessageService,
    private localStorageService: LocalStorageService,
    private http: HttpClient,
    private ehc: EhcRequestService,
    private auth: AuthService,
  ) {
    this.updateScreenRatio();
  }

  async ngOnInit() {
    const sdtInterval = setInterval(() => {
      const sdt = document.getElementById('sdt');
      if (sdt) {
        sdt.focus();
        clearInterval(sdtInterval);
      }
    }, 10);

    this.thongTinBenhNhan = this.sessionStorageService.retrieve(
      THONG_TIN_BENH_NHAN
    );
    this.cauHinh = this.localStorageService.retrieve(
      THONG_TIN_CAU_HINH
    );

    this.haveCheckFace =
      this.thongTinBenhNhan?.anhCCCD && this.cauHinh?.checkAnhCCCD
        ? false
        : false;

    if (this.haveCheckFace) {
      // this.getListCamId();
      this.showCameraDrawer();
    }

    this.activatedRouter.params.subscribe(
      (params) => (this.backUrl = params.backUrl)
    );

    this.isBHYT = this.backUrl?.includes('dang-ky-kham/true') ? true : false;

    if (this.isBHYT) {
      await this.getBHYTInfo();
    }

    await this.nhapDiaChi();
    await this.layDSDanToc();
    await this.layDSNgheNghiep();
    await this.layDSQuocTich();

    this.thongTinBenhNhan.sdt = '0';

    this.switchCamera.subscribe((x) => { console.log(x) })

    await this.layThongTinBenhNhanCu();
  }

  async ngAfterViewInit(): Promise<void> {
    if (this.haveCheckFace) {
      this.sdtFocus = false;
      document.getElementById('sdt')!.blur();
    }

    await this.getDevices();
    this.cameraId = this.devices.findIndex((device: any) => device.label.startsWith("PC camera"));
    if (this.cameraId === -1) {
      this.cameraId = 0;
    }

    // if (this.cauHinh.checkAnhCCCD && this.thongTinBenhNhan.anhCCCD) {
    //   await this.startVideo(this.devices[this.cameraId].deviceId);
    //   this.detectFace();
    // }
  }

  ngOnDestroy(): void {
    this.ohMessageService.remove();
    clearInterval(this.detectFaceInterval);
  }

  @HostListener('window:resize', ['$event'])
  onResize(event: Event): void {
    this.updateScreenRatio();
  }

  updateScreenRatio(): void {
    this.screenRatio = window.innerWidth / window.innerHeight;
    if (this.screenRatio <= 9 / 16) {
      this.gutter = [8, 56];
    } else if (this.screenRatio < 16 / 9) {
      this.gutter = [16, 40];
    } else {
      this.gutter = [40, 32];
    }
  }

  async getDevices() {
    const devices = await navigator.mediaDevices.enumerateDevices();
    this.devices = devices.filter(device => device.kind === 'videoinput');
    // console.log(this.devices); // Danh sách các camera
  }

  async startVideo(deviceId: string) {
    let constraints: MediaStreamConstraints =
      deviceId
        ? {
          video: {
            width: { ideal: 450 }, // Độ rộng mong muốn
            height: { ideal: 640 },  // Độ cao mong muốn
            deviceId: { exact: deviceId }
          }
        }
        : {
          video: {
            width: { ideal: 450 }, // Độ rộng mong muốn
            height: { ideal: 640 },  // Độ cao mong muốn
          }
        };
    navigator.mediaDevices
      .getUserMedia(constraints)
      .then((stream) => {
        this.video.nativeElement.srcObject = stream;
      })
      .catch((err) => {
        console.error(err);
      });
  }

  captureImage() {
    const canvas = this.canvas.nativeElement;
    const ctx = canvas.getContext('2d')!;
    canvas.width = this.video.nativeElement.videoWidth;
    canvas.height = this.video.nativeElement.videoHeight;
    ctx.drawImage(this.video.nativeElement, 0, 0, canvas.width, canvas.height);
    return canvas.toDataURL().split(',')[1];
  }

  async changeCamera() {
    this.cameraId = (this.cameraId + 1) / this.devices.length;
    await this.startVideo(this.devices[this.cameraId].deviceId);
  }

  async layThongTinBenhNhanCu() {
    // xử lý theo từng cấu hình HIS
    const hisProvider = this.cauHinh.hisProvider.toUpperCase();
    switch (hisProvider) {
      case "VNPT":
        break;
      case "EHC":
        const res: any = await this.http.get(`/benhnhan?SO_GTTT=${this.thongTinBenhNhan.cccd}&LOAI_GTTT=CCCD`,
          { headers: this.ehc.getHeader([this.thongTinBenhNhan.cccd, 'CCCD'].join('|')) }
        ).toPromise();
        // const res: any = {
        //   "code": "000",
        //   "message": "success",
        //   "data": {
        //     "ID_BN": "BN0123",
        //     "MA_BN": "P0001",
        //     "HO_TEN": "Nguyễn Văn A",
        //     "HO_BN": "Nguyễn",
        //     "TEN_BN": "Văn A",
        //     "MATINH_CUTRU": "80",
        //     "MAHUYEN_CU_TRU": "80333",
        //     "MAXA_CU_TRU": "27794",
        //     "MA_DANTOC": "01",
        //     "MA_QUOCTICH": "124",
        //     "MA_NGHE_NGHIEP": "21651",
        //     "DIA_CHI": "123 Đường A, Quận B, TP.C",
        //     "NGAY_SINH": "1980-01-01",
        //     "GIOI_TINH": 1,
        //     "NHOM_MAU": "O",
        //     "EMAIL": "nguyenvana@example.com",
        //     "DIEN_THOAI": "0912345678",
        //     "MA_DINH_DANH": "046096000123",
        //     "MA_THE_BHYT": "7933081123"
        //   }
        // };
        if (res.code === this.cauHinh.hisConfig.SUCCESS_CODE) {
          console.log(res.data, res.data.MA_DANTOC, this.dsDanToc.find(x => x.ma == res.data.MA_DANTOC));
          this.thongTinBenhNhan.idBenhnhan = res.data.ID_BN;
          this.thongTinBenhNhan.maBenhNhan = res.data.MA_BN;
          this.thongTinBenhNhan.nhomMau = res.data.NHOM_MAU;
          this.thongTinBenhNhan.email = res.data.EMAIL;
          this.thongTinBenhNhan.maDinhDanh = res.data.MA_DINH_DANH;
          this.thongTinBenhNhan.bhyt.soThe = res.data.MA_THE_BHYT;
          this.thongTinBenhNhan.diaChi.text = res.data.DIA_CHI;
          this.tinh = this.dsTinh.find(x => x.ma == res.data.MATINH_CUTRU);
          await this.layDSHuyen(this.tinh.id);
          this.huyen = this.dsHuyen.find(x => x.ma == res.data.MAHUYEN_CU_TRU);
          await this.layDSXa(this.huyen.id);
          this.xa = this.dsXa.find(x => x.ma == res.data.MAXA_CU_TRU);
          this.danToc = this.dsDanToc.find(x => x.ma == res.data.MA_DANTOC);
          this.quocTich = this.dsQuocTich.find(x => x.ma == res.data.MA_QUOCTICH);
          this.ngheNghiep = this.dsNgheNghiep.find(x => x.ma == res.data.MA_NGHE_NGHIEP);
        }
    }
  }

  formatDateEHC(dateStr: string): string {
    const [dd, MM, yyyy] = dateStr.split('/');
    return `${yyyy}-${MM}-${dd}`;
  }

  async getBHYTInfo() {
    // xử lý theo từng cấu hình HIS
    const hisProvider = this.cauHinh.hisProvider.toUpperCase();
    switch (hisProvider) {
      case "VNPT":
        //lấy thông tin isBHYT của bệnh nhân
        this.infoLoading = true;
        this.infoLoadingMessage = 'Đang lấy thông tin bảo hiểm y tế. Vui lòng đợi!';
        const param = {
          apiTheBHYT2024: {
            maThe: this.thongTinBenhNhan.bhyt?.soThe
              ? this.thongTinBenhNhan.bhyt?.soThe
              : this.thongTinBenhNhan.cccd,
            hoTen: this.thongTinBenhNhan.hoTen,
            ngaySinh: this.thongTinBenhNhan.ngaySinh,
            hoTenCb: this.cauHinh.hoTenCb,
            cccdCb: this.cauHinh.cccdCb,
          },
          apiToken: {
            username: 'demo',
            password: 'demo',
            macskcb: 'demo',
          },
        };
        try {
          let res: any = await this.http
            .post('/api/bhyt/get-medical-history', param)
            .toPromise();
          //demo
          // let res: any = {
          //   "code": "00",
          //   "message": "Thành công",
          //   "data": {
          //     "maKetQua": "000",
          //     "ghiChu": "Thẻ còn giá trị sử dụng! Họ tên : Nguyễn Nam Hải, Ngày sinh: 24/07/1968, Giới tính : Nam! (ĐC: Tổ 55, Phường Kim Tân, Thành phố Lào Cai, Tỉnh Lào Cai; Nơi KCBBĐ: 10061; Hạn thẻ: 01/02/2021 - 31/12/2025; Thời điểm đủ 5 năm liên tục: 01/08/2023).",
          //     "maThe": "HT3101396011873",
          //     "hoTen": "Nguyễn Nam Hải",
          //     "ngaySinh": "24/07/1968",
          //     "gioiTinh": "Nam",
          //     "diaChi": "Tổ 55, Phường Kim Tân, Thành phố Lào Cai, Tỉnh Lào Cai",
          //     "maDKBD": "10061",
          //     "cqBHXH": "VP Bảo hiểm Xã hội tỉnh Lào Cai",
          //     "gtTheTu": "01/02/2021",
          //     "gtTheDen": "31/12/2025",
          //     "maKV": "",
          //     "ngayDu5Nam": "01/08/2023",
          //     "maSoBHXH": "1396011873",
          //     "maTheCu": "",
          //     "maTheMoi": "HT3101396011873",
          //     "gtTheTuMoi": "01/02/2021",
          //     "gtTheDenMoi": "31/12/2025",
          //     "maDKBDMoi": "10061",
          //     "tenDKBDMoi": "Bệnh viên Đa khoa tỉnh Lào Cai",
          //     "dsLichSuKCB2018": [
          //     ],
          //     "dsLichSuKT2018": [
          //     ]
          //   }
          // }
          const data = res.data || res.result
          this.isBHYTVisible = true;
          this.thongTinBenhNhan.bhyt.ngayBatDau =
            data?.gtTheTuMoi ||
            data?.gtTheTu ||
            this.thongTinBenhNhan?.bhyt?.ngayBatDau;
          this.thongTinBenhNhan.bhyt.ngayKetThuc =
            data?.gtTheDenMoi ||
            data?.gtTheDen ||
            this.thongTinBenhNhan?.bhyt?.ngayKetThuc;
          this.thongTinBenhNhan.bhyt.soThe =
            data?.maTheMoi ||
            data?.maThe ||
            data?.maTheCu ||
            this.thongTinBenhNhan?.bhyt?.soThe;
          this.thongTinBenhNhan.bhyt.maKCBBD =
            data?.maDKBDMoi ||
            data?.maDKBD ||
            this.thongTinBenhNhan?.bhyt?.maKCBBD;
          this.thongTinBenhNhan.bhyt.diaChiBHYT =
            data?.diaChi || this.thongTinBenhNhan?.bhyt?.diaChiBHYT;
          this.thongTinBenhNhan.ngaySinh =
            data?.ngaySinh || this.thongTinBenhNhan.ngaySinh;
          this.thongTinBenhNhan.bhyt.tenDKBD = data.tenDKBDMoi;
          this.thongTinBenhNhan.bhyt.cqBHXH = data.cqBHXH;
          this.thongTinBenhNhan.diaChi.text =
            data?.diaChi || this.thongTinBenhNhan.diaChi.text;
          if (res.code === SUCCESS_CODE) {
            this.haveBhytInfo = true;
          } else {
            this.haveBhytInfo = false;
            this.ohMessageService.warning(
              // 'Thẻ isBHYT bị lỗi. Bệnh nhân vui lòng thử lại sau ít phút hoặc ra quầy tiếp nhận để được hỗ trợ.',
              data?.ghiChu ||
              'Thẻ BHYT bị lỗi. Bệnh nhân vui lòng thử lại sau ít phút hoặc ra quầy tiếp nhận để được hỗ trợ.',
              {
                ohDuration: 60000,
                ohPauseOnHover: true,
              }
            );
          }
          this.infoLoading = false;
          this.infoLoadingMessage = '';
        } catch (e) {
          console.error(e);
          this.isBHYTVisible = false;
          this.ohMessageService.error("Lấy thông tin thẻ BHYT thất bại");
        }
        break;
      case "EHC":
        const params = {
          SO_GTTT: this.thongTinBenhNhan.bhyt?.soThe
            ? this.thongTinBenhNhan.bhyt?.soThe
            : this.thongTinBenhNhan.cccd,
          LOAI_GTTT: this.thongTinBenhNhan.bhyt?.soThe ? "BHYT" : "CCCD",
          GIOI_TINH: this.thongTinBenhNhan.gioiTinh.toLowerCase() == "nam" ? '1' : '2',
          NGAY_SINH: this.formatDateEHC(this.thongTinBenhNhan.ngaySinh),
          HO_TEN: this.thongTinBenhNhan.hoTen,
        }
        const res: any = await this.http.get("/bhyt?" + new URLSearchParams(params).toString(),
          { headers: this.ehc.getHeader([params.SO_GTTT, params.LOAI_GTTT].join('|')), }
        ).toPromise();
        // const res = {
        //   "code": "000",
        //   "message": "Thông tin bệnh nhân BHYT",
        //   "data": {
        //     "HO_TEN": "Nguyễn Văn A",
        //     "MA_THE_BHYT": "7933081123",
        //     "DIA_CHI": "123 Đường A, Quận B, TP.C",
        //     "NGAY_SINH": "1980-01-01",
        //     "GIOI_TINH": 1,
        //     "MA_DKBD": "BV001",
        //     "GT_THE_TU": "2020-01-01",
        //     "GT_THE_DEN": "2025-01-01",
        //     "PHAN_TUYEN": 1,
        //     "MA_KQ": "KQ001",
        //     "TEN_KQ": "Kết quả kiểm tra hợp lệ",
        //     "TIEP_NHAN_BHYT": 1
        //   }
        // }
        if (res.code == this.cauHinh.hisConfig.SUCCESS_CODE) {
          console.log(res.data);
          this.thongTinBenhNhan.bhyt.soThe = res.data.MA_THE_BHYT;
          this.thongTinBenhNhan.bhyt.maKCBBD = res.data.MA_DKBD;
          this.thongTinBenhNhan.bhyt.ngayBatDau = res.data.GT_THE_TU;
          this.thongTinBenhNhan.bhyt.ngayKetThuc = res.data.GT_THE_DEN;
          this.thongTinBenhNhan.bhyt.tuyen = res.data.PHAN_TUYEN;
          this.thongTinBenhNhan.diaChi.text = res.data.DIA_CHI;
          this.haveBhytInfo = true;
          // this.haveBhytInfo = res.data.TIEP_NHAN_BHYT == 1;
          switch (res.data.MA_KQ) {// mã kết quả BHYT

          }
          this.isBHYTVisible = true;
        }
        break;
    }
  }

  async nhapDiaChi() {
    //Tự động nhập tỉnh, huyện, xã
    let diaChi = this.thongTinBenhNhan?.diaChi?.text?.split(',');
    if (diaChi.length <= 2) {
      diaChi = this.thongTinBenhNhan?.diaChi?.text?.split('-');
    }
    //console.log(this.thongTinBenhNhan);
    await this.layDSTinh();
    this.tinh = this.dsTinh.find((v) => v?.name?.toLowerCase().trim().includes(diaChi[diaChi.length - 1]?.toLowerCase().trim()));
    //console.log(this.tinh);
    if (this.tinh) {
      await this.layDSHuyen(this.tinh.id);
      this.huyen = this.dsHuyen[0]
      //console.log(this.huyen.id);
      if (this.huyen) {
        await this.layDSXa(this.huyen.id);
        this.xa = this.dsXa.find((v) =>
          v?.name?.toLowerCase().trim().includes(diaChi[diaChi.length - 3]?.toLowerCase().trim())
        );
      }
    }
  }

  async layDSTinh() {
    this.infoLoading = true;
    this.infoLoadingMessage = 'Đang lấy danh sách tỉnh/thành phố.';
    // xử lý theo từng cấu hình HIS
    const hisProvider = this.cauHinh.hisProvider.toUpperCase();
    switch (hisProvider) {
      case "VNPT":
        const token= this.auth.getToken();
        /*
        const tinhRes: any = await this.http.request('GET',environment.kioskAPI + '/GetCategory',
        { 
          headers: { Authorization:`Bearer ${token}` },
          body: { TenDanhMuc: 'dmtinhthanh' }
        }
        ).toPromise();
        */
        const tinhRes: any = await this.http.post('http://localhost:3000/proxy/GetCategory',
        { TenDanhMuc: 'dmtinhthanh' },
          { headers: 
            { Authorization:`Bearer ${token}` }
          }
        ).toPromise();
        if (tinhRes.isError === SUCCESS_CODE) {
          this.dsTinh = tinhRes.data;
          //console.log("dstinh" , tinhRes.data);
        } else {
          this.ohMessageService.warning('Lấy danh sách tỉnh/thành phố thất bại.');
        }
        break;
      case "EHC":
        //const res: any = await this.http.get("/dstinhpm.php").toPromise();
        const res: any = await this.http.post('http://localhost:3000/proxy/GetCategory',
        { TenDanhMuc: 'dmtinhthanh' },
          { headers: 
            { Authorization:`Bearer ${token}` }
          }
        )
        if (res.code === this.cauHinh.hisConfig.SUCCESS_CODE) {
          this.dsTinh = res.data;
          console.log(res.data);
        } else {
          this.ohMessageService.warning('Lấy danh sách tỉnh/thành phố thất bại.');
        }
    }
    this.infoLoading = false;
  }

  async layDSHuyen(idTinh: number) {
    // this.huyen = null;
    // this.xa = null;
    this.infoLoading = true;
    this.infoLoadingMessage = 'Đang lấy danh sách quận/huyện.';
    // xử lý theo từng cấu hình HIS
    const hisProvider = this.cauHinh.hisProvider.toUpperCase();
    switch (hisProvider) {
      case "VNPT":
        //const huyenRes: any = await this.http.get(`/api/kiosk/his/get-district?provinceId=${idTinh}`).toPromise();
        // const res: any =await this.http.request('GET', environment.kioskAPI + '/GetCategory',
        //   { headers: 
        //     { Authorization:`Bearer ${token}` },
        //     body: { TenDanhMuc: 'dmquanhuyen' }
        //   }
        // ).toPromise();
        const token= this.auth.getToken();
        const huyenRes: any = await this.http.post('http://localhost:3000/proxy/GetCategory',
        { TenDanhMuc: 'dmquanhuyen',
          ParentId: idTinh.toString()  
        },
          { headers: 
            { Authorization:`Bearer ${token}` }
          }
        ).toPromise();
        if (huyenRes.isError === SUCCESS_CODE) {
          this.dsHuyen = huyenRes.data.filter(
            element => element.parentId === idTinh.toString()
          );
          this.huyen = this.dsHuyen[0];
        } else {
          this.ohMessageService.warning('Lấy danh sách quận/huyện thất bại.');
        }
        break;
      case "EHC":
        const res: any = await this.http.get(`/dshuyenpm.php?matinh=${idTinh}`).toPromise();
        if (res.code === this.cauHinh.hisConfig.SUCCESS_CODE) {
          this.dsHuyen = res.data;
        } else {
          this.ohMessageService.warning('Lấy danh sách quận/huyện thất bại.');
        }
    }

    this.infoLoading = false;
    setTimeout(() => this.infoLoading = false, 500)
  }

  async layDSXa(idHuyen: number) {
    this.xa = null;
    this.infoLoading = true;
    this.infoLoadingMessage = 'Đang lấy danh sách xã/phường.';
    // xử lý theo từng cấu hình HIS
    const hisProvider = this.cauHinh.hisProvider.toUpperCase();
    switch (hisProvider) {
      case "VNPT":
        //const xaRes: any = await this.http.get(`/api/kiosk/his/get-commune?districtId=${idHuyen}`).toPromise();
        // const res: any =await this.http.request('GET', environment.kioskAPI + '/GetCategory',
        //   { headers: 
        //     { Authorization:`Bearer ${token}` },
        //     body: { TenDanhMuc: 'dmphuongxa' }
        //   }
        // ).toPromise();
        
        const token= this.auth.getToken();
        const xaRes: any = await this.http.post('http://localhost:3000/proxy/GetCategory',
        { 
          TenDanhMuc: 'dmphuongxa',
          ParentId: idHuyen.toString()  
        },
          { headers: 
            { Authorization:`Bearer ${token}` }
          }
        ).toPromise();
        if (xaRes.isError === SUCCESS_CODE) {
          this.dsXa = xaRes.data.filter(
            (element: any) => element.parentId === idHuyen.toString()
          );
        } else {
          this.ohMessageService.warning('Lấy danh sách xã/phường thất bại.');
        }
        break;
      case "EHC":
        const res: any = await this.http.get(`/dsxapm.php?matinh=${this.tinh.id}&mahuyen=${idHuyen}`).toPromise();
        if (res.code === this.cauHinh.hisConfig.SUCCESS_CODE) {
          this.dsXa = res.data;
          console.log(res.data);
        } else {
          this.ohMessageService.warning('Lấy danh sách xã/phường thất bại.');
        }
    }

    this.infoLoading = false;
    setTimeout(() => this.infoLoading = false, 500)
  }
  async layDSDanToc() {
    this.infoLoading = true;
    this.infoLoadingMessage = 'Đang lấy danh sách dân tộc.';
    // xử lý theo từng cấu hình HIS
    const hisProvider = this.cauHinh.hisProvider.toUpperCase();
    switch (hisProvider) {
      case "VNPT":
        const token= this.auth.getToken();
        // const res: any =await this.http.request('GET', environment.kioskAPI + '/GetCategory',
        //   { headers: 
        //     { Authorization:`Bearer ${token}` },
        //     body: { TenDanhMuc: 'dmdantoc' }
        //   }
        // ).toPromise();
        const res: any = await this.http.post('http://localhost:3000/proxy/GetCategory',
        { TenDanhMuc: 'dmdantoc' },
          { headers: 
            { Authorization:`Bearer ${token}` }
          }
        ).toPromise();
        if (res.isError === SUCCESS_CODE) {
          this.dsDanToc = res.data;
          //console.log("dsdantoc", res.data);
        } else {
          this.ohMessageService.warning('Lấy danh sách dân tộc thất bại.');
        }
        break;
      case "EHC":
        const res2: any = await this.http.get("/dantoc.php").toPromise();
        if (res2.code === this.cauHinh.hisConfig.SUCCESS_CODE) {
          this.dsDanToc = res2.data;
          console.log(res2.data);
        } else {
          this.ohMessageService.warning('Lấy danh sách dân tộc thất bại.');
        }
    }
    this.infoLoading = false;
  }
  async layDSQuocTich() {
    this.infoLoading = true;
    this.infoLoadingMessage = 'Đang lấy danh sách quốc tịch.';
    // xử lý theo từng cấu hình HIS
    const hisProvider = this.cauHinh.hisProvider.toUpperCase();
    switch (hisProvider) {
      case "VNPT":
        const token= this.auth.getToken();
        // const res: any =await this.http.request('GET', environment.kioskAPI + '/GetCategory',
        //   { headers: 
        //     { Authorization:`Bearer ${token}` },
        //     body: { TenDanhMuc: 'dmquoctich' }
        //   }
        // ).toPromise();

        const res: any = await this.http.post('http://localhost:3000/proxy/GetCategory',
        { TenDanhMuc: 'dmquoctich' },
          { headers: 
            { Authorization:`Bearer ${token}` }
          }
        ).toPromise();
        if (res.isError === SUCCESS_CODE) {
          this.dsQuocTich = res.data;
          //console.log("dsquoctich", res.data);
        } else {
          this.ohMessageService.warning('Lấy danh sách quốc tịch thất bại.');
        }
        break;
      case "EHC":
        const res2: any = await this.http.get("/quoctich.php").toPromise();
        if (res2.code === this.cauHinh.hisConfig.SUCCESS_CODE) {
          this.dsQuocTich = res2.data;
          //console.log(res2.data);
        } else {
          this.ohMessageService.warning('Lấy danh sách quốc tịch thất bại.');
        }
    }
    this.infoLoading = false;
  }
  async layDSNgheNghiep() {
    this.infoLoading = true;
    this.infoLoadingMessage = 'Đang lấy danh sách nghề nghiệp.';
    // xử lý theo từng cấu hình HIS
    const hisProvider = this.cauHinh.hisProvider.toUpperCase();
    switch (hisProvider) {
      case "VNPT":
        const token= this.auth.getToken();
        // const res: any =await this.http.request('GET', environment.kioskAPI + '/GetCategory',
        //   { headers: 
        //     { Authorization:`Bearer ${token}` },
        //     body: { TenDanhMuc: 'dmnghenghiep' }
        //   }
        // ).toPromise();
        const res: any = await this.http.post('http://localhost:3000/proxy/GetCategory',
        { TenDanhMuc: 'dmnghenghiep' },
          { headers: 
            { Authorization:`Bearer ${token}` }
          }
        ).toPromise();
        if (res.isError === SUCCESS_CODE) {
          this.dsNgheNghiep = res.data;
          //console.log("dsnghenghiep", res.data);
        } else {
          this.ohMessageService.warning('Lấy danh sách nghề nghiệp thất bại.');
        }
        break;
      case "EHC":
        const res2: any = await this.http.get("/nghenghiep.php").toPromise();
        if (res2.code === this.cauHinh.hisConfig.SUCCESS_CODE) {
          this.dsNgheNghiep = res2.data;
          console.log(res2.data);
        } else {
          this.ohMessageService.warning('Lấy danh sách nghề nghiệp thất bại.');
        }
    }
    this.infoLoading = false;
  }

  back() {
    if (!this.thongTinBenhNhan.sdt) {
      this.ohMessageService.warning('Bạn chưa nhập số điện thoại.');
    } else if (this.thongTinBenhNhan?.sdt?.length !== 10) {
      this.ohMessageService.warning('Số điện thoại không hợp lệ.');
    } else if (!this.tinh) {
      this.ohMessageService.warning('Bạn chưa chọn tỉnh/thành phố.');
    } else if (!this.huyen) {
      this.ohMessageService.warning('Bạn chưa chọn quận/huyện.');
    } else if (!this.xa) {
      this.ohMessageService.warning('Bạn chưa chọn xã/phường.');
    } else if (this.haveCheckFace && !this.checkFaceResult) {
      this.ohMessageService.warning('Xác thực khuân mặt thất bại');
    } else if (this.isBHYT && !this.haveBhytInfo) {
      this.ohMessageService.warning('Không có thông tin BHYT');
    } else {
      //if (this.cauHinh.hisProvider.toUpperCase() === 'EHC') {
      if (!this.danToc) {
        this.ohMessageService.warning('Chưa chọn dân tộc');
        return;
      }
      if (!this.quocTich) {
        this.ohMessageService.warning('Chưa chọn quốc tịch');
        return;
      }
      if (!this.ngheNghiep) {
        this.ohMessageService.warning('Chưa chọn nghề nghiệp');
        return;
      }
      this.thongTinBenhNhan.danToc = this.danToc;
      this.thongTinBenhNhan.ngheNghiep = this.ngheNghiep;
      this.thongTinBenhNhan.quocTich = this.quocTich;
      //}
      // this.thongTinBenhNhan.anhDaiDien = this.webcamImage.imageAsDataUrl;
      this.thongTinBenhNhan.diaChi.tinh = this.tinh;
      this.thongTinBenhNhan.diaChi.huyen = this.huyen;
      this.thongTinBenhNhan.diaChi.xa = this.xa;
      this.sessionStorageService.store(
        THONG_TIN_BENH_NHAN,
        this.thongTinBenhNhan
      );
      this.router.navigateByUrl(this.backUrl);
    }
  }

  laySoNgay() {
    this.thongTinBenhNhan.diaChi.tinh = this.tinh;
    this.thongTinBenhNhan.diaChi.huyen = this.huyen;
    this.thongTinBenhNhan.diaChi.xa = this.xa;
    this.sessionStorageService.store(
      THONG_TIN_BENH_NHAN,
      this.thongTinBenhNhan
    );
    if (this.backUrl?.includes('true')) {
      this.router.navigateByUrl('/lay-so-kham/true');
    } else {
      this.router.navigateByUrl('/lay-so-kham/false');
    }
  }

  onInput() {
    if (this.thongTinBenhNhan.sdt.length <= 1) {
      setTimeout(() => (this.thongTinBenhNhan.sdt = '0'), 0);
    }
  }

  async faceCompare(imageCCCD: string, imageFace: string) {
    if (imageCCCD.includes('data')) {
      imageCCCD = imageCCCD.split(',')[1];
    }
    if (imageFace.includes('data')) {
      imageFace = imageFace.split(',')[1];
    }
    const body = {
      img_front: imageCCCD,
      img_face: imageFace,
    };
    let res: any = await this.http.post('/api/public/cccd/compare-image?min_score=65', body).toPromise();
    return res;
  }

  async detectFace() {
    this.detectFaceInterval = setInterval(async () => {
      const face = this.captureImage();
      const body = {
        "img_check": face,
      };
      const res: any = await this.http.post('/api/public/cccd/detect-face', body).toPromise();
      // console.log(res);
      if (res.code === SUCCESS_CODE && res.result.object.total == '1') {
        clearInterval(this.detectFaceInterval);
        await this.dinhDanh(face);
      }
    }, 500);
  }

  async dinhDanh(face: any) {
    this.webcamLoading = true;
    try {
      let res: any = await this.faceCompare(
        this.thongTinBenhNhan.anhCCCD,
        face,
      );
      if (res?.code === SUCCESS_CODE && res?.result?.code === '000') {
        if (res.result.object.msg === 'MATCH') {
          this.ohMessageService.success('Xác thực khuôn mặt thành công', {
            ohDuration: 5000,
          });
          this.checkFaceResult = true;
          this.cameraDrawerVisible = false;
        } else {
          this.ohMessageService.warning('Xác thực khuôn mặt thất bại', {
            ohDuration: 5000,
          });
          this.checkFaceResult = false;
        }
      } else {
        this.ohMessageService.warning('Xác thực khuôn mặt thất bại', {
          ohDuration: 5000,
        });
        this.checkFaceResult = false;
      }
    } catch (e) {
      console.error(e);
      this.ohMessageService.warning('Xác thực khuôn mặt thất bại', {
        ohDuration: 5000,
      });
    }
    this.webcamLoading = false;
    setTimeout(() => this.closeCamera(), 500);
  }

  showCameraDrawer() {
    this.cameraDrawerVisible = true;
    if (this.haveCheckFace) {
      this.sdtFocus = false;
      // const sdtInterval = setInterval(() => {
      //   if(document.getElementById('sdt')){
      //     document.getElementById('sdt').blur();
      //     clearInterval(sdtInterval);
      //   }
      // }, 100)
    }
  }

  closeCamera() {
    this.cameraDrawerVisible = false;
  }
  async onTinhChange() {
    if (this.tinh?.id) {
      await this.layDSHuyen(this.tinh.id);
      await this.layDSXa(this.huyen.id);
    }
  }
}
