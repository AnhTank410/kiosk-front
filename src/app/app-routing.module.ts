import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { LoginComponent } from './components/login/login.component';
import { HomeComponent } from './components/home/home.component';
import { CauHinhComponent } from './components/cau-hinh/cau-hinh.component';
import { DangKyKhamComponent } from './components/dang-ky-kham/dang-ky-kham.component';
import { ScanInfoComponent } from './components/scan-info/scan-info.component';
import { LuuThongTinHanhChinhComponent } from './components/luu-thong-tin-hanh-chinh/luu-thong-tin-hanh-chinh.component';
import { LaySoKhamComponent } from './components/lay-so-kham/lay-so-kham.component';
import { TraCuuLichSuComponent } from './components/tra-cuu-lich-su/tra-cuu-lich-su.component';
import { TraCuuDichVuComponent } from './components/tra-cuu-dich-vu/tra-cuu-dich-vu.component';
import { TraCuuBanDoComponent } from './components/tra-cuu-ban-do/tra-cuu-ban-do.component';
import { ThanhToanComponent } from './components/thanh-toan/thanh-toan.component';
import { ChiTietHoaDonComponent } from './components/chi-tiet-hoa-don/chi-tiet-hoa-don.component';
import { AuthGuard } from './services/auth-gaurd.service';
import { ChonKhamComponent } from './components/chon-kham/chon-kham.component';

const routes: Routes = [
  { path: '', redirectTo: 'home', pathMatch: 'full'},
  {
    path: '',
    canActivate: [AuthGuard],
    children: [
      { path: 'dang-ky-kham/:BHYT', component: DangKyKhamComponent }, //dang-ky-kham/false : không có BHYT, dang-ky-kham/true : có BHYT
      { path: 'lay-so-kham/:BHYT', component: LaySoKhamComponent }, //lay-so-kham/false : không có BHYT, lay-so-kham/true : có BHYT
      { path: 'tra-cuu-lich-su', component: TraCuuLichSuComponent },
      { path: 'tra-cuu-dich-vu', component: TraCuuDichVuComponent },
      { path: 'tra-cuu-ban-do', component: TraCuuBanDoComponent },
      { path: 'scan-info', component: ScanInfoComponent },
      { path: 'thanh-toan', component: ThanhToanComponent },
      { path: 'chi-tiet-hoa-don/:code/:option', component: ChiTietHoaDonComponent },
      { path: 'luu-thong-tin-hanh-chinh', component: LuuThongTinHanhChinhComponent },
      { path: 'home', component: HomeComponent },
      { path: 'chon-kham', component: ChonKhamComponent },
    ]
  },
  { path: 'cau-hinh', component: CauHinhComponent },
  { path: 'login', component: LoginComponent, runGuardsAndResolvers: 'always' },
  { path: '**', redirectTo: 'home', pathMatch: 'full' },
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule]
})
export class AppRoutingModule { }
