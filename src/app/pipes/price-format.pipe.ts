import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'priceFormat'
})
export class PriceFormatPipe implements PipeTransform {

  transform(value: string | number | null | undefined): string {
    if(value == null || isNaN(Number(value))) {
      return '0 VND';
    }

  // transform(value: string | number): string {
    // Trả về đường dẫn tuyệt đối tới tài nguyên trong thư mục assets
    return `${value.toLocaleString('vi-VN')} VND`;
  }

}