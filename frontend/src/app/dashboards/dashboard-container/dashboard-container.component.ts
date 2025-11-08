import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';

@Component({
  selector: 'app-dashboard-container',
  templateUrl: './dashboard-container.component.html',
  styleUrls: ['./dashboard-container.component.css']
})
export class DashboardContainerComponent implements OnInit {
  selectedTabIndex = 0;

  constructor(private route: ActivatedRoute) { }

  ngOnInit(): void {
    this.route.queryParams.subscribe(params => {
      if (params['tab'] === 'firm-analysis') {
        this.selectedTabIndex = 1;
      } else if (params['tab'] === 'sector-analysis') {
        this.selectedTabIndex = 2;
      } else {
        this.selectedTabIndex = 0;
      }
    });
  }

}
