import { Component } from '@angular/core';

@Component({
  imports: [],
  selector: 'cica-list',
  styleUrl: './list.component.scss',
  template: `
    <div class="list">
      <ng-content></ng-content>
    </div>
  `,
})
export class ListComponent {}
