import { AfterViewInit, Component, OnDestroy, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { OHMessageService } from '@onehealth/ui/message';
import { SUCCESS_CODE } from 'src/app/constants/constants';

@Component({
  selector: 'app-thanh-toan',
  templateUrl: './thanh-toan.component.html',
  styleUrls: ['./thanh-toan.component.css'],
})
export class ThanhToanComponent implements OnInit, OnDestroy, AfterViewInit {
  timeOut: any;
  maBenhAn: any;
  option: any;
  loadingDSDV = false;
  appService: any;
  constructor(
    private router: Router,
    // private appService: AppService,
    private ohMessageService: OHMessageService
  ) {}
  ngOnInit(): void {
    this.focus();
  }
  ngOnDestroy(): void {
    clearTimeout(this.timeOut);
  }
  ngAfterViewInit(): void {
    setTimeout(() => {
      this.focus();
    }, 100);
  }
  focus() {
    const inputCodeID = document.getElementById('inputCodeID');
    inputCodeID && inputCodeID.focus();
  }
  thanhToan() {
    const data: string[] = this.maBenhAn.split('|');
    const param = {
      code: '',
      option: 0,
    };
    switch (data.length) {
      case 7:
        param.code = data[0];
        param.option = 1;
        this.getHoadonThanhToan(param);
        break;
      case 1:
        param.code = data[0].toUpperCase();
        param.option = 3;
        this.getHoadonThanhToan(param);
        break;
      default:
        this.ohMessageService.warning(
          'Dữ liệu không đúng định dạng. Vui lòng thử lại.',
          { ohDuration: 5000 }
        );
        this.maBenhAn = '';
    }
  }
  getHoadonThanhToan(param: any) {
    this.loadingDSDV = true;
    this.timeOut = setTimeout(() => {
      this.appService
        .getOption(param, '/api/his/get-sublinical-payment', '')
        .subscribe((res) => {
          console.log(res);
          if (res.body.code === '001') {
            this.loadingDSDV = false;
            this.ohMessageService.warning(res.body.message, {
              ohDuration: 5000,
            });
          } else if (
            res.body.code === SUCCESS_CODE &&
            res.body.data.chiDinh === null
          ) {
            this.loadingDSDV = false;
            this.ohMessageService.warning(
              'Bênh nhân không có dịch vụ cần thanh toán.',
              { ohDuration: 5000 }
            );
          } else if (
            res.body.code === SUCCESS_CODE &&
            res.body.data.chiDinh !== null
          ) {
            this.loadingDSDV = false;
            this.router.navigate([
              '/chi-tiet-hoa-don',
              param.code,
              param.option,
            ]);
          } else {
            this.loadingDSDV = false;
            this.ohMessageService.warning(
              'Đã có lỗi xảy ra, vui lòng nhập lại.',
              { ohDuration: 5000 }
            );
          }
        });
    }, 1000);
  }
  back() {
    this.router.navigate(['/']);
  }
}
