import { Component, ElementRef, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { LocalStorage, LocalStorageService } from 'ngx-webstorage';
import { THONG_TIN_CAU_HINH } from 'src/app/constants/constants';
import { ThongTinCauHinh } from 'src/app/models/model';
import { AuthService } from 'src/app/services/auth.service';
import { ClickService } from 'src/app/services/click.service';

@Component({
  selector: 'app-footer',
  templateUrl: './footer.component.html',
  styleUrls: ['./footer.component.css'],
})
export class FooterComponent implements OnInit {
  version = '1.0';
  @LocalStorage(THONG_TIN_CAU_HINH) cauHinh: ThongTinCauHinh;

  constructor(
    private authService: AuthService,
  ) { }

  ngOnInit(): void {
  }

  onWebsiteClick() {
    window.open(this.cauHinh?.website, '_blank');
  }

  logout() {
    this.authService.logout();
  }
}
