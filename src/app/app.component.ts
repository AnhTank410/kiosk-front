import { Component } from '@angular/core';
import * as $ from 'jquery';

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.scss']
})
export class AppComponent {
  constructor() {}

  ngAfterViewInit(): void {
    this.scriptPage();
  }

  scriptPage() {
    $('.main-kiosk').css(
      'padding-top',
      $('app-header>header').outerHeight(true)!
    );
    $('.main-kiosk').css(
      'height',
      $(window).height()! - $('app-footer>footer').outerHeight(true)!
    );
  }
}
