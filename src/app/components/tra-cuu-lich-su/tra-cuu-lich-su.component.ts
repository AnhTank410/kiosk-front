import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Component, OnDestroy, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { OHMessageService } from '@onehealth/ui/message';
import { SessionStorageService } from 'ngx-webstorage';
import { THONG_TIN_BENH_NHAN } from 'src/app/constants/constants';
import { AuthService } from 'src/app/services/auth.service';
import { environment } from 'src/environments/environment.prod';
export class LichSuKham {
  id: number;
  maBenhNhan: string;
  maBenhAn: string;
  hoTen: string;
  ngaySinh: Date;
  cccd: string;
  soTheBHYT: string;
  diaChiBHYT: string;
  ngayKham: Date;
  thongTinKham: string;
  thongTinCLS: string;
  thongTinThuoc: string;
  trangThai: string;
}

@Component({
  selector: 'tra-cuu-lich-su-component',
  templateUrl: './tra-cuu-lich-su.component.html',
  styleUrls: ['./tra-cuu-lich-su.component.scss'],
})
export class TraCuuLichSuComponent implements OnInit, OnDestroy {
  tuNgay: Date = null;
  denNgay: Date = null;
  maBenhAn = '';
  dsLichSuKham: any[] = [];
  searchResults: any[] = [];
  currentPage: number = 1;
  pageSize: number = 10;
  dsLichSuKham_: LichSuKham[] = [];
  drawerVisible = false;
  chiTietLichSuKham: any = null;
  thongTinBenhNhan: any = null;
  appService: any;
  readonly bhytErrorCodes: { [key: string]: string } = {
  '000': 'Thông tin thẻ BHYT chính xác',
  '001': 'Thẻ BHYT do BHXH Bộ Quốc phòng quản lý, đề nghị kiểm tra thẻ BHYT và thông tin giấy tờ tùy thân',
  '002': 'Thẻ BHYT do BHXH Bộ Công an quản lý, đề nghị kiểm tra thẻ BHYT và thông tin giấy tờ tùy thân',
  '003': 'Thẻ BHYT cũ hết giá trị sử dụng, được cấp thẻ mới',
  '004': 'Thẻ BHYT cũ còn giá trị sử dụng, được cấp thẻ mới',
  '010': 'Thẻ BHYT hết giá trị sử dụng',
  '050': 'Không có thông tin thẻ BHYT',
  '051': 'Mã thẻ BHYT không đúng',
  '052': 'Mã tỉnh cấp thẻ BHYT (ký tự thứ 4,5) của thẻ BHYT không đúng',
  '053': 'Mã quyền lợi BHYT (ký tự thứ 3) của thẻ BHYT không đúng',
  '054': 'Số CCCD của cán bộ thực hiện tra cứu không tồn tại trong danh sách người sử dụng do CSKCB đăng ký',
  '055': 'Họ và tên của cán bộ thực hiện tra cứu không khớp với số CCCD',
  '060': 'Thẻ BHYT sai họ tên',
  '061': 'Thẻ BHYT sai họ tên (đúng ký tự đầu)',
  '070': 'Thẻ BHYT sai ngày sinh',
  '100': 'Lỗi khi lấy dữ liệu sổ thẻ',
  '101': 'Lỗi server',
  '110': 'Thẻ BHYT đã thu hồi',
  '120': 'Thẻ BHYT đã báo giảm',
  '121': 'Thẻ BHYT đã báo giảm chuyển ngoại tỉnh',
  '122': 'Thẻ BHYT đã báo giảm chuyển nội tỉnh',
  '123': 'Thẻ BHYT đã báo giảm do tăng lại cùng đơn vị',
  '124': 'Thẻ BHYT đã báo giảm ngừng tham gia',
  '130': 'Trẻ em không xuất trình thẻ BHYT',
  '205': 'Lỗi sai định dạng tham số',
  '401': 'Lỗi xác thực tài khoản',
  };  

  constructor(
    private http: HttpClient,
    private sessionStorageService: SessionStorageService,
    private router: Router,
    private ohMessageService: OHMessageService,
    private authService: AuthService
  ) { }

  ngOnInit() {
    this.thongTinBenhNhan = this.sessionStorageService.retrieve(
      THONG_TIN_BENH_NHAN
    );
    this.getDataHistory();
  }
  ngOnDestroy(): void { }

  getDataHistory() {
    const param = {
      //gioiTinh: this.formatGender(this.thongTinBenhNhan.gioiTinh),
      soGiayToTuyThan: this.thongTinBenhNhan.cccd,
      tenNb: this.thongTinBenhNhan.hoTen,
      ngaySinh: this.formatBirthday(this.thongTinBenhNhan.ngaySinh),
    };

    const token = this.authService.getToken();
    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`
    });
    this.http.post(
      environment.kioskAPI+`/api/KQNhanLichSuKCB2024`,{param},{headers: headers})
      .subscribe(async (res: any) => {
        console.log('Lịch sử khám bệnh:', res);
        const maLoi = res.maKetQua;
      if (maLoi === '000') {
        this.dsLichSuKham = [...res.dsLichSuKCB2018];
        this.searchResults = this.dsLichSuKham;
      } else if (maLoi) {
        const message = this.bhytErrorCodes[maLoi] || 'Mã lỗi không xác định';
        this.ohMessageService.warning(`${maLoi}: ${message}`);
      } else {
        this.ohMessageService.warning('Không có dữ liệu khám bệnh.');
      }

        // if (res.code == SUCCESS_CODE && res.result.data.length) {
        //   this.dsLichSuKham = [...res.result.data];
        //   this.searchResults = this.dsLichSuKham;
        // } else {
        //   this.ohMessageService.warning('Bênh nhân không có lịch sử khám bệnh.');
        // }
      });
  }

  convertToDate(date: string) {
    return new Date(date);
  }
  onChange(date: Date) {
    console.log(date);
  }
  handlePageChange(page: number): void {
    this.currentPage = page;
  }

  formatBirthday(date: string) {
    let date2 = date.split('/').reverse().join('-');
    return date2;
  }

  formatGender(gender: any) {
    if (gender.toLowerCase() === 'Nam'.toLowerCase()) {
      return 1;
    } else {
      return 2;
    }
  }

  getDataToShow(): any[] {
    const startIndex = (this.currentPage - 1) * this.pageSize;
    const endIndex = startIndex + this.pageSize;
    return this.searchResults.slice(startIndex, endIndex);
  }
  search() {
    console.log('Tìm kiếm');
    if (this.tuNgay == null && this.denNgay == null && this.maBenhAn == '') {
      return (this.searchResults = []);
    } else {
      this.searchResults = this.dsLichSuKham.filter((dichVu) => {
        let maHoSoMatch: any;
        if (this.maBenhAn) {
          maHoSoMatch = dichVu.maHoSo
            .toLowerCase()
            .includes(this.maBenhAn.toLowerCase());
        } else {
          maHoSoMatch = null;
        }

        // Lấy ngày khám từ dịch vụ
        const ngayKham = new Date(dichVu.ngayVao);

        // Kiểm tra nếu ngày khám nằm trong khoảng tuNgay đến denNgay
        const ngayKhamMatch =
          ngayKham >= this.tuNgay && ngayKham <= this.denNgay;
        // Trả về true nếu cả hai điều kiện đều đúng
        return maHoSoMatch || ngayKhamMatch;
      });
    }
  }

  chiTiet(data: LichSuKham) {
    this.chiTietLichSuKham = data;
    this.drawerVisible = true;
    console.log(data);
  }

  close() {
    this.drawerVisible = false;
    this.chiTietLichSuKham = null;
    console.log('Đóng');
  }
  back() {
    this.router.navigate(['/']);
  }
}
