import { Component, OnInit } from '@angular/core';
import { faIndustry, faCloud, faWandMagicSparkles } from '@fortawesome/free-solid-svg-icons';

@Component({
  selector: 'app-dashboard',
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.css']
})
export class DashboardComponent implements OnInit {
  faIndustry = faIndustry;
  dataLinks: any = [
    {
      tab: "indicator-analysis",
      name: "DASHBOARD.INDICATOR_ANALYSIS_NAME",
      description: "",
      icon: faIndustry,
    },
    {
      tab: "firm-analysis",
      name: "DASHBOARD.FIRM_ANALYSIS_NAME",
      description: "",
      icon: faWandMagicSparkles,
    },
    {
      tab: "sector-analysis",
      name: "DASHBOARD.SECTOR_ANALYSIS_NAME",
      description: "",
      icon: faCloud,
    }
  ]
  constructor() { }

  ngOnInit(): void {
  }

}
