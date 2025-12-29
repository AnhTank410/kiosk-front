import { Injectable } from '@angular/core';
import { OHMessageService } from '@onehealth/ui/message';
import { fromEvent } from 'rxjs';
import { buffer, debounceTime, map } from 'rxjs/operators';

@Injectable({
  providedIn: 'root'
})
export class ClickService {
  constructor(
    private ohMessageService: OHMessageService,
  ) { }

  public clicks(clickNumber: number = 5, time: number = 300, func: Function, message?: string, element?: any) {
    if (!element) {
      element = document;
    }
    const click$ = fromEvent(element, 'click');
    const timeClick$ = click$.pipe(map(() => Date.now()));
    let clickNTime$ = timeClick$.pipe(
      buffer(timeClick$.pipe(debounceTime(time))),
      map((clickList) => clickList.length)
    );
    clickNTime$.subscribe((i) => {
      if (i === clickNumber) {
        if (message) {
          this.ohMessageService.success(message);
        }
        func();
      }
    });
  }
}