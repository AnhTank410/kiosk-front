import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'assetUrl'
})
export class AssetUrlPipe implements PipeTransform {

  transform(value: string): string {
    // Trả về đường dẫn tuyệt đối tới tài nguyên trong thư mục assets
    return `assets/${value}`;
  }

}