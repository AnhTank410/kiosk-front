import { Injectable } from '@angular/core';
import { OHMessageService } from '@onehealth/ui/message';
import { SUCCESS_CODE, THONG_TIN_CAU_HINH } from 'src/app/constants/constants';
import { LocalStorageService } from 'ngx-webstorage';
import html2pdf from 'html2pdf.js';
import { Router } from '@angular/router';
import { HttpClient } from '@angular/common/http';

@Injectable({
    providedIn: 'root'
})
export class PrintService {
    printerList: string[] = [];
    printer: string;
    scannerType: string;
    modalVisibleChonMayIn: boolean = false;
    thoiGianInPhieu: number = 1000; //ms
    cauHinh: any;

    constructor(
        private http: HttpClient,
        private ohMessageService: OHMessageService,
        private localStorageService: LocalStorageService,
        private router: Router,
    ) {
        this.cauHinh = this.localStorageService.retrieve(
            THONG_TIN_CAU_HINH
        );
    }

    private async getFilePdf(phieuRef: HTMLElement) {
        const border = phieuRef.style.border;
        phieuRef.classList.add('pdf-content');
        phieuRef.style.setProperty('border', 'none', 'important');
        const options = {
            margin: 0, // Không có lề
            padding: 0,
            filename: 'phieu.pdf',
            image: { type: 'jpeg', quality: 1.0 }, // Chất lượng ảnh cao
            html2canvas: { scale: 2, useCORS: true }, // Render chất lượng cao
            jsPDF: { unit: 'mm', format: [80, 110], orientation: 'portrait' }, // Định dạng 80mm x 110mm
        };
        const file = await html2pdf()
            .from(phieuRef)
            .set(options)
            .toPdf()
            .output('blob');
        // await html2pdf().from(phieuRef).set(options).toPdf().save();
        phieuRef.style.border = border;
        phieuRef.classList.remove('pdf-content');
        return file;
    }

    async print(phieuRef: HTMLElement | string): Promise<number> {
        //gửi yêu cầu in
        const formData = new FormData();
        if (typeof phieuRef === 'string') {
            phieuRef = document.querySelector(phieuRef) as HTMLElement;
        }
        if (!phieuRef) {
            return;
        }
        const file = await this.getFilePdf(phieuRef);
        formData.append('file', file);
        if (this.localStorageService.retrieve(THONG_TIN_CAU_HINH)?.mayIn) {
            this.printer = this.cauHinh.mayIn;
        } else {
            this.ohMessageService.error('Chưa chọn máy in.');
            return -1;
        }
        formData.append('printername', this.printer);
        formData.append('width', this.cauHinh.kichThuocPhieuIn || "80");
        const printRes: any = await this.http
            .post('/api/agent-printer/print-pdf-thermal-printer', formData)
            .toPromise();
        if (printRes.code === SUCCESS_CODE) {
            return 1;
        } else {
            this.ohMessageService.error('Chưa in được phiếu khám.');
            return 2;
        }
    }
}