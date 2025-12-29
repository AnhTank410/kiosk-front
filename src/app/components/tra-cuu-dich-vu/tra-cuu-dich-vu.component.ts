import { HttpClient } from '@angular/common/http';
import { Component, OnDestroy, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { LocalStorage, LocalStorageService } from 'ngx-webstorage';
import { SUCCESS_CODE, THONG_TIN_CAU_HINH } from 'src/app/constants/constants';
import { ThongTinCauHinh } from 'src/app/models/model';
import { AuthService } from 'src/app/services/auth.service';
import { EhcRequestService } from 'src/app/services/ehc-request.service';
export class DichVu {
  id: number;
  tenNhom: string;
  maDichVu: string;
  tenDichVu: string;
  donVi: string;
  giaBHYT: number;
  giaVienPhi: number;
  giaYeuCau: number;
}

@Component({
  selector: 'tra-cuu-dich-vu-component',
  templateUrl: './tra-cuu-dich-vu.component.html',
  styleUrls: ['./tra-cuu-dich-vu.component.scss'],
})
export class TraCuuDichVuComponent implements OnInit, OnDestroy {
  @LocalStorage(THONG_TIN_CAU_HINH) cauHinh: ThongTinCauHinh;
  maDichVu: string = '';
  tenDichVu: string = '';
  tenNhom: string = '';
  dsDichVu: any[] = [];
  searchResults: any[] = [];
  currentPage: number = 1;
  pageSize: number = 10;
  donVi: any;
  loadingDSDV = true;
  timeOut: any;
  dsNhom = {
    2: 'Công khám',
    3: 'Xét nghiệm',
    4: 'Chẩn đoán hình ảnh',
    5: 'Phẫu thuật thủ thuật',
  };
  drawerVisible = false;
  chiTietDichVu: any = null;
  dataToShow: any[] = [];

  constructor(
    private http: HttpClient,
    private router: Router,
    private ehc: EhcRequestService,
    private localStorage: LocalStorageService,
    private authService: AuthService
  ) { }

  ngOnInit() {
    this.onFilter();
  }

  ngOnDestroy(): void {
    clearTimeout(this.timeOut);
  }

  handlePageChange(page: number): void {
    this.currentPage = page;
    this.updateDataToShow();
  }

  updateDataToShow() {
    const start = (this.currentPage - 1) * 10;
    const end = start + 10;
    this.dataToShow = this.searchResults.slice(start, end);
    console.log('Cập nhật dữ liệu để hiển thị');
    console.log(this.dataToShow);
  }
  // getDataToShow(): any[] {
  //   const startIndex = (this.currentPage - 1) * this.pageSize;
  //   const endIndex = startIndex + this.pageSize;
  //   return this.searchResults.slice(startIndex, endIndex);
  // }
  async onFilter() {
    this.loadingDSDV = true;
    // xử lý theo từng cấu hình HIS
    const hisProvider = this.cauHinh.hisProvider.toUpperCase();
    switch (hisProvider) {
      case "VNPT":
        // const chuyenKhoaId = 0;
        // const khuVucId = 1;
        //const res: any = await this.http.get(`/api/kiosk/his/service-catalog?chuyenKhoaId=${chuyenKhoaId}&khuVucId=${khuVucId}`).toPromise();
        //const res:any=await this.http.get(environment.kioskAPI+'/api/GetCategory')
       
        const yourToken = this.authService.getToken();
        this.http.post('http://localhost:3000/proxy/GetCategory',
          { TenDanhMuc: 'loaihinhkcb' },
          {
            headers: {
              Authorization: `Bearer ${yourToken}`
            }
          }
        ).subscribe((res: any) => {
          console.log(res);

          if (res.isError === SUCCESS_CODE){
            this.dsDichVu = [...res.data];
            this.searchResults = this.dsDichVu;
            this.updateDataToShow();
            //console.log('datashow: ',this.dataToShow);
          }
        });

  
        break;
      case "EHC":
        let dsKhoa = [];
        let resEhc: any = await this.http.get(`/khoa?ID_LOAI_KHAM=1`,
          { headers: this.ehc.getHeader() }
        ).toPromise();
        console.log(resEhc);
        
        if (resEhc.code == this.cauHinh.hisConfig.SUCCESS_CODE) {
          dsKhoa = [...resEhc.data];
        } else {
          dsKhoa = [];
        }
        if (!dsKhoa.length) return;
        resEhc = this.http.get(`/phong-kham?ID_LOAI_KHAM=1`,
          { headers: this.ehc.getHeader(dsKhoa[0].MA_KHOA) }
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
        //       "DON_GIA_THU_THEM": 0,
        //     }
        //   ]
        // }
        if (resEhc.code == this.cauHinh.hisConfig.SUCCESS_CODE) {
          this.dsDichVu = [...resEhc.data];
          this.searchResults = this.dsDichVu;
        } else {
          this.dsDichVu = [];
        }
        break;
    }
    this.loadingDSDV = false;
  }
  search() {
    console.log('Tìm kiếm');
    console.log(this.searchResults);
    this.searchResults = this.dsDichVu.filter((dichVu) => {
      return (
        dichVu.code.toLowerCase().includes(this.maDichVu.toLowerCase()) &&
        dichVu.name.toLowerCase().includes(this.tenDichVu.toLowerCase())
      );
    });
    this.updateDataToShow();
  }

  chiTiet(data: DichVu) {
    this.chiTietDichVu = data;
    this.drawerVisible = true;
    console.log(data);
  }

  close() {
    this.drawerVisible = false;
    this.chiTietDichVu = null;
    console.log('Đóng');
  }
  back() {
    this.router.navigate(['/']);
  }
}
