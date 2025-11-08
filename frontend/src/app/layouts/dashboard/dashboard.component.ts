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
      name: "Indicator Analysis",
      description: "",
      icon: faIndustry,
    },
    {
      tab: "firm-analysis",
      name: "Firm Analysis",
      description: "",
      icon: faWandMagicSparkles,
    },
    {
      tab: "sector-analysis",
      name: "Sector Analysis",
      description: "",
      icon: faCloud,
    }
  ]
  constructor() { }

  ngOnInit(): void {
  }

}
