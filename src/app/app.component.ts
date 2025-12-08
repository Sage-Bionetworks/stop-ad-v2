import { Component } from '@angular/core';

@Component({
  selector: 'app-root',
  template: `
    <div class="app-container">
      <mat-toolbar color="primary">
        <span>STOP-AD Forms - Submission Review Dashboard</span>
      </mat-toolbar>
      
      <div class="content">
        <app-view-scores></app-view-scores>
      </div>
    </div>
  `,
  styles: [`
    .app-container {
      height: 100vh;
      display: flex;
      flex-direction: column;
    }
    
    .content {
      flex: 1;
      overflow: auto;
      background-color: #f5f5f5;
    }
  `]
})
export class AppComponent {
  title = 'STOP-AD Forms';
}

