/**
 * Thông tin cấu hình hệ thống
 * @interface ThongTinCauHinh
 */
export interface ThongTinCauHinh {
    /** Id lưu trong DB */
    id: number;
    /** Tên bệnh viện */
    tenBenhVien: string;
    /** Website của bệnh viện */
    website: string;
    /** Thời gian chờ thanh toán (giây) */
    thoiGianChoThanhToan: number;
    /** Thời gian kiểm tra trạng thái thanh toán (giây) */
    thoiGianCheckThanhToan: number;
    /** Thời gian tự động quay về màn hình chính nếu không có tương tác (giây) */
    thoiGianAutoBackHome: number;
    /** Cho phép thanh toán hay không */
    choPhepThanhToan: boolean;
    /** Kiểm tra ảnh CCCD khi đăng ký */
    checkAnhCCCD: boolean;
    /** Tên máy in được sử dụng */
    mayIn: string;
    /** Tên máy quét được sử dụng */
    mayQuet: string;
    /** Bản đồ bệnh viện dưới dạng ảnh base64 */
    banDo: string | ArrayBuffer;
    /** Vị trí kiosk trong bệnh viện */
    viTriKioskX: number;
    /** Vị trí kiosk trong bệnh viện */
    viTriKioskY: number;
    /** Kích thước phiếu in (mm) */
    kichThuocPhieuIn: number;
    /** Cho phép lấy số khám hay không */
    choPhepLaySo: boolean;
    /** Cho phép khám BHYT hay không */
    choPhepKhamBHYT: boolean;
    /** Họ tên cán bộ dùng để tra cứu thông tin BHYT */
    hoTenCb: string;
    /** CCCD cán bộ dùng để tra cứu thông tin BHYT */
    cccdCb: string;
    /** Nhà cung cấp HIS (VNPT, EHC, vv) */
    hisProvider: string;
    /** Url của HIS */
    hisUrl: string;
    /** Json Object. VD: EHC: x-merchant-id, secret */
    hisConfig: { [x: string]: any };
    /** Tên ngân hàng */
    bank: string;
}

/**
 * Thông tin bệnh nhân
 * @interface ThongTinBenhNhan
 */
export interface ThongTinBenhNhan {
    /** Họ và tên bệnh nhân */
    hoTen: string;
    /** Ngày sinh của bệnh nhân (định dạng dd/MM/yyyy) */
    ngaySinh: string;
    /** Giới tính của bệnh nhân */
    gioiTinh: string;
    /** Mã bệnh nhân */
    maBenhNhan: string;
    /** Mã bệnh án */
    maBenhAn: string;
    /** Địa chỉ bệnh nhân */
    diaChi: {
        /** Địa chỉ đầy đủ dạng chuỗi */
        text: string;
        /** Tỉnh/Thành phố */
        tinh: any;
        /** Quận/Huyện */
        huyen: any;
        /** Xã/Phường */
        xa: any;
    };
    /** Số CCCD của bệnh nhân */
    cccd: string;
    /** Ảnh CCCD của bệnh nhân */
    anhCCCD: string;
    /** Số điện thoại liên hệ */
    sdt: string;
    /** Ảnh đại diện bệnh nhân */
    anhDaiDien: string;
    /** Thông tin bảo hiểm y tế */
    bhyt: {
        /** Số thẻ BHYT */
        soThe: string;
        /** Mã cơ sở KCB ban đầu */
        maKCBBD: string;
        /** Ngày bắt đầu hiệu lực thẻ BHYT */
        ngayBatDau: string;
        /** Ngày kết thúc hiệu lực thẻ BHYT */
        ngayKetThuc: string;
        /** Địa chỉ BHYT của bệnh nhân*/
        diaChiBHYT: string;
        /** Cơ quan cấp BHYT */
        cqBHXH: string;
        /** Tên CSYT đăng ký khám ban đầu */
        tenDKBD: string;
        /**1 : Đúng tuyến; 2 : Trái tuyến; 3 : Thông tuyến */
        tuyen?: number;  
    };
    /** ID bệnh nhân để xác định BN cũ hay mới */
    idBenhnhan?: string;
    danToc?: any;
    quocTich?: any;
    ngheNghiep?: any;
    /** Nhóm máu */
    nhomMau?: string;
    email?: string;
    maDinhDanh?: string;
}
