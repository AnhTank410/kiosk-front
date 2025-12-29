import { HttpClient } from '@angular/common/http';
import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { LocalStorage } from 'ngx-webstorage';
import { THONG_TIN_CAU_HINH } from 'src/app/constants/constants';
import { ThongTinCauHinh } from 'src/app/models/model';
import { EhcRequestService } from 'src/app/services/ehc-request.service';

@Component({
  selector: 'chon-kham-component',
  templateUrl: './chon-kham.component.html',
  styleUrls: ['./chon-kham.component.css'],
})
export class ChonKhamComponent implements OnInit {
  @LocalStorage(THONG_TIN_CAU_HINH) cauHinh: ThongTinCauHinh;

  dsLoaiKham: any;

  constructor(
    private router: Router,
    private http: HttpClient,
    private ehc: EhcRequestService,
  ) { }

  async ngOnInit(): Promise<void> {
    if (this.cauHinh.hisProvider === 'EHC') {
      const res: any = await this.http.get('/loai-kham', {headers: this.ehc.getHeader()}).toPromise();
      // const res = {
      //   "code": "000",
      //   "message": "",
      //   "data": [
      //     {
      //       "ID_LOAI_KHAM": "1",
      //       "TEN_LOAI_KHAM": "Bảo hiểm",
      //       "DON_GIA_LOAI_KHAM": 0
      //     },
      //     {
      //       "ID_LOAI_KHAM": "2",
      //       "TEN_LOAI_KHAM": "Thu phí",
      //       "DON_GIA_LOAI_KHAM": 0
      //     }
      //   ]
      // }
      if (res.code === this.cauHinh.hisConfig.SUCCESS_CODE) {
        this.dsLoaiKham = res.data;
        console.log(this.dsLoaiKham);
      }
    }
  }

  dinhDanh(url: string, isBHYT: boolean) {
    this.router.navigate(['/scan-info', { backUrl: url, bhyt: isBHYT }]);
  }
}
