import { HttpHeaders } from '@angular/common/http';
import { Injectable } from '@angular/core';
import * as CryptoJS from 'crypto-js';
import { LocalStorage } from 'ngx-webstorage';
import { THONG_TIN_CAU_HINH } from '../constants/constants';

@Injectable({
  providedIn: 'root'
})
export class EhcRequestService {
  @LocalStorage(THONG_TIN_CAU_HINH) private cauHinh: any;

  /** Sinh mã HMAC SHA256 từ  */
  private generateHmacSha256(message: string, secret: string): string {
    const hmac = CryptoJS.HmacSHA256(message, secret);
    return hmac.toString(CryptoJS.enc.Hex);
  }

  /** Tạo header cho EHC request */
  public getHeader(signContent?: string): HttpHeaders {
    const merchantId = "01071";
    const timestamp = Date.now().toString();
    signContent = signContent ? `${merchantId}|${timestamp}|${signContent}` : `${merchantId}|${timestamp}`; 
    const sign = this.generateHmacSha256(signContent, this.cauHinh.hisConfig.secret).toUpperCase();
    return new HttpHeaders({
      "x-merchant-id": merchantId,
      "x-timestamp": timestamp,
      "x-sign": sign,
    });
  }
}