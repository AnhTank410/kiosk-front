import { NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
import { AppRoutingModule } from './app-routing.module';
import { AppComponent } from './app.component';
import { LoginComponent } from './components/login/login.component';
import { OHFormModule } from '@onehealth/ui/form';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { OHGridModule } from '@onehealth/ui/grid';
import { OHSpinModule } from '@onehealth/ui/spin';
import { OHInputModule } from '@onehealth/ui/input';
import { OHNotificationModule } from '@onehealth/ui/notification';
import { NgxWebstorageModule } from 'ngx-webstorage';
import { HeaderComponent } from './components/header/header.component';
import { FooterComponent } from './components/footer/footer.component';
import { OHLogoModule } from '@onehealth/ui/logo';
import { OHIconModule } from '@onehealth/ui/icon';
import { OHButtonModule } from '@onehealth/ui/button';
import { OHLayoutModule } from '@onehealth/ui/layout';
import { HomeComponent } from './components/home/home.component';
import { BlankPageComponent } from './base-components/blank.page.component/blank.page.component';
import { OHCardModule } from '@onehealth/ui/card';
import { MainContentComponent } from './base-components/main.content.component/main.content.component';
import { OHTypographyModule } from '@onehealth/ui/typography';
import { CauHinhComponent } from './components/cau-hinh/cau-hinh.component';
import { OHInputNumberModule } from '@onehealth/ui/input-number';
import { OHToolTipModule } from '@onehealth/ui/tooltip';
import { OHDrawerModule } from '@onehealth/ui/drawer';
import { AutoBackHomeComponent } from './base-components/auto-back-home/auto-back-home.component';
import { OHMessageModule } from '@onehealth/ui/message';
import { OHRadioModule } from '@onehealth/ui/radio';
import { OHSwitchModule } from '@onehealth/ui/switch';
import { OHSelectModule } from '@onehealth/ui/select';
import { OHStepsModule } from '@onehealth/ui/steps';
import { OHModalModule } from '@onehealth/ui/modal';
import { ServiceWorkerModule } from '@angular/service-worker';
import { environment } from 'src/environments/environment';
import { DangKyKhamComponent } from './components/dang-ky-kham/dang-ky-kham.component';
import { ScanInfoComponent } from './components/scan-info/scan-info.component';
import { AssetUrlPipe } from './pipes/asset-url.pipe';
import { LuuThongTinHanhChinhComponent } from './components/luu-thong-tin-hanh-chinh/luu-thong-tin-hanh-chinh.component';
import { HTTP_INTERCEPTORS, HttpClientModule } from '@angular/common/http';
import { LaySoKhamComponent } from './components/lay-so-kham/lay-so-kham.component';
import { TraCuuBanDoComponent } from './components/tra-cuu-ban-do/tra-cuu-ban-do.component';
import { TraCuuLichSuComponent } from './components/tra-cuu-lich-su/tra-cuu-lich-su.component';
import { TraCuuDichVuComponent } from './components/tra-cuu-dich-vu/tra-cuu-dich-vu.component';
import { OHPaginationModule } from '@onehealth/ui/pagination';
import { OHTableModule } from '@onehealth/ui/table';
import { OHDatePickerModule } from '@onehealth/ui/date-picker';
import { ThanhToanComponent } from './components/thanh-toan/thanh-toan.component';
import { ChiTietHoaDonComponent } from './components/chi-tiet-hoa-don/chi-tiet-hoa-don.component';
import { PriceFormatPipe } from './pipes/price-format.pipe';
import { PrintService } from './services/print.service';
import { KioskInterceptor } from './services/interceptor.service';
import { OHAlertModule } from '@onehealth/ui/alert';
import { OHDescriptionsModule } from '@onehealth/ui/descriptions';
import { ClickService } from './services/click.service';
import { OHImageModule } from '@onehealth/ui/image';
import { ChonKhamComponent } from './components/chon-kham/chon-kham.component';
import { OHSpaceModule } from '@onehealth/ui/space';
import { EhcRequestService } from './services/ehc-request.service';

@NgModule({
  declarations: [
    AppComponent,
    LoginComponent,
    HeaderComponent,
    FooterComponent,
    HomeComponent,
    BlankPageComponent,
    MainContentComponent,
    CauHinhComponent,
    AutoBackHomeComponent,
    DangKyKhamComponent,
    ScanInfoComponent,
    AssetUrlPipe,
    LuuThongTinHanhChinhComponent,
    LaySoKhamComponent,
    TraCuuBanDoComponent,
    TraCuuLichSuComponent,
    TraCuuDichVuComponent,
    ThanhToanComponent,
    ChiTietHoaDonComponent,
    PriceFormatPipe,
    ChonKhamComponent,
  ],
  imports: [
    NgxWebstorageModule.forRoot({
      prefix: 'kiosk', // Tiền tố cho khóa lưu trữ
      separator: '-', // Ký tự phân tách
      caseSensitive: true, // Khóa lưu trữ có phân biệt chữ hoa/chữ thường
    }),
    BrowserModule,
    AppRoutingModule,
    OHTableModule,
    OHTableModule,
    OHDatePickerModule,
    BrowserAnimationsModule,
    OHSpinModule,
    OHFormModule,
    FormsModule,
    ReactiveFormsModule,
    OHGridModule,
    OHInputModule,
    OHNotificationModule,
    OHLogoModule,
    OHIconModule,
    OHButtonModule,
    OHLayoutModule,
    OHCardModule,
    OHTypographyModule,
    OHInputNumberModule,
    OHToolTipModule,
    OHDrawerModule,
    OHMessageModule,
    OHRadioModule,
    OHSwitchModule,
    OHSelectModule,
    OHStepsModule,
    OHModalModule,
    OHPaginationModule,
    OHImageModule,
    ServiceWorkerModule.register('ngsw-worker.js', { enabled: environment.production }),
    HttpClientModule,
    OHAlertModule, 
    OHDescriptionsModule,
    OHSpaceModule
  ], 
  providers: [
    PrintService,
    ClickService,
    EhcRequestService,
    { provide: HTTP_INTERCEPTORS, useClass: KioskInterceptor, multi: true },
  ],
  bootstrap: [AppComponent],
})
export class AppModule { }
