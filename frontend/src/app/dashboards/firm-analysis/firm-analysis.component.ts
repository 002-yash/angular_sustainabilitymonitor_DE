import { Component, OnInit } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { ChartOptions, ChartData, ChartDataset } from 'chart.js';
import { environment } from "../../../environments/environment";
import { ChangeDetectorRef } from '@angular/core';
import { FormControl } from '@angular/forms';
import { Observable } from 'rxjs';
import { map, startWith } from 'rxjs/operators';
import { TranslateService } from '@ngx-translate/core';

interface ApiResponse {
  status: number;
  code: number;
  data: Indicator[];
}

interface Indicator {
  company_id: number;
  report_year: number;
  company_alias: string;
  employees: number | null;
  greenhouse_gas_emission_scope1_tonnes: number | null;
  greenhouse_gas_emission_scope2_tonnes: number | null;
  greenhouse_gas_emission_scope3_tonnes: number | null;
  greenhouse_gas_emission_total_tonnes: number | null;
  total_electricity_consumption_mwh: number | null;
  total_electricity_consumption_renewable_mwh: number | null;
  total_energy_consumption_mwh: number | null;
  total_energy_consumption_renewable_mwh: number | null;
  total_fuel_consumption_mwh: number | null;
  total_fuel_consumption_renewable_mwh: number | null;
  total_waste_recycled_tonnes: number | null;
  total_waste_tonnes: number | null;
  total_waste_water_m3: number | null;
  total_water_consumption_m3: number | null;
}

@Component({
  selector: 'app-firm-analysis',
  templateUrl: './firm-analysis.component.html',
  styleUrls: ['./firm-analysis.component.css']
})
export class FirmAnalysisComponent implements OnInit {
  apiUrl: string = (window.location.hostname == 'localhost' ? environment.localUrl : environment.liveUrl);

  companyControl = new FormControl('');
  public chartOptions: Record<string, ChartOptions> = {};
  public companies: string[] = [];
  public filteredCompanies: Observable<string[]>;
  public selectedCompany: string | null = null;
  private allData: Indicator[] = [];

  public chartData: Record<string, ChartData<'bar'>> = {
    emissions: { labels: [], datasets: [] },
    energy_management: { labels: [], datasets: [] },
    waste_management: { labels: [], datasets: [] },
    water_management: { labels: [], datasets: [] },
  };

  public categoryList = [
    { name: 'emissions', label: 'INDICATOR_DASH.EMISSIONS_LBL' },
    { name: 'energy_management', label: 'INDICATOR_DASH.ENERGY_LBL' },
    { name: 'waste_management', label: 'INDICATOR_DASH.WASTE_LBL' },
    { name: 'water_management', label: 'INDICATOR_DASH.WATER_LBL' },
  ];
  getCompanies: (companies: string[]) => Observable<string[]>;

    private _filter(value: string): string[] {
    const filterValue = this._normalizeValue(value);
    return this.companies.filter(company => this._normalizeValue(company).includes(filterValue));
  }

  private _normalizeValue(value: string): string {
    return value.toLowerCase().replace(/\s/g, '');
  }

  private indicatorColors: Partial<Record<keyof Indicator, string>> = {
    greenhouse_gas_emission_scope1_tonnes: '#3cb43c',   // Bright green
    greenhouse_gas_emission_scope2_tonnes: '#94DEA5',   // Mint green
    greenhouse_gas_emission_scope3_tonnes: '#053B20',   // Very dark green
    greenhouse_gas_emission_total_tonnes: '#16E27A',    // Neon green
    total_electricity_consumption_mwh: '#7c9885',        // Muted sage green
    total_electricity_consumption_renewable_mwh: '#3D805F', // Forest green
  
    total_fuel_consumption_mwh: '#3cb43c',              // Repeating from top
    total_fuel_consumption_renewable_mwh: '#94DEA5',
    total_waste_recycled_tonnes: '#053B20',
    total_waste_tonnes: '#16E27A',
    total_waste_water_m3: '#7c9885',
    total_water_consumption_m3: '#3D805F',
  
    total_energy_consumption_mwh: '#3cb43c',
    total_energy_consumption_renewable_mwh: '#94DEA5',
  };
  
  
  // private indicatorColors: Partial<Record<keyof Indicator, string>> = {
  //   greenhouse_gas_emission_scope1_tonnes: 'rgba(255, 99, 132, 0.7)',
  //   greenhouse_gas_emission_scope2_tonnes: 'rgba(54, 162, 235, 0.7)',
  //   greenhouse_gas_emission_scope3_tonnes: 'rgba(255, 206, 86, 0.7)',
  //   greenhouse_gas_emission_total_tonnes: 'rgba(255, 106, 65, 0.7)',
  //   total_electricity_consumption_mwh: 'rgba(153, 102, 255, 0.7)',
  //   total_electricity_consumption_renewable_mwh: 'rgba(285, 179, 64, 0.7)',
  //   total_fuel_consumption_mwh: 'rgba(199, 199, 199, 0.7)',
  //   total_fuel_consumption_renewable_mwh: 'rgba(83, 102, 255, 0.7)',
  //   total_waste_recycled_tonnes: 'rgba(102, 205, 170, 0.7)',
  //   total_waste_tonnes: 'rgba(255, 140, 0, 0.7)',
  //   total_waste_water_m3: 'rgba(70, 130, 180, 0.7)',
  //   total_water_consumption_m3: 'rgba(76, 204, 93, 0.7)',
  //   total_energy_consumption_mwh: 'rgba(46, 205, 64, 0.7)',
  //   total_energy_consumption_renewable_mwh: 'rgba(153, 205, 96, 0.7)',
  // };

  private indicatorCategories: Record<string, { label: string; field: keyof Indicator }[]> = {
    emissions: [
      { label: 'CHART.SCOPE_1', field: 'greenhouse_gas_emission_scope1_tonnes' },
      { label: 'CHART.SCOPE_2', field: 'greenhouse_gas_emission_scope2_tonnes' },
      { label: 'CHART.SCOPE_3', field: 'greenhouse_gas_emission_scope3_tonnes' },
      { label: 'CHART.TOTAL_EMISSIONS', field: 'greenhouse_gas_emission_total_tonnes' }
    ],
    energy_management: [
      { label: 'CHART.TOTAL_ELECTRICITY', field: 'total_electricity_consumption_mwh' },
      { label: 'CHART.RENEWABLE_ELECTRICITY', field: 'total_electricity_consumption_renewable_mwh' },
      { label: 'CHART.TOTAL_FUEL', field: 'total_fuel_consumption_mwh' },
      { label: 'CHART.RENEWABLE_FUEL', field: 'total_fuel_consumption_renewable_mwh' },
      { label: 'CHART.TOTAL_ENERGY', field: 'total_energy_consumption_mwh' },
      { label: 'CHART.RENEWABLE_ENERGY', field: 'total_energy_consumption_renewable_mwh' },
    ],
    waste_management: [
      { label: 'CHART.WASTE_RECYCLED', field: 'total_waste_recycled_tonnes' },
      { label: 'CHART.TOTAL_WASTE', field: 'total_waste_tonnes' },
    ],
    water_management: [
      { label: 'CHART.TOTAL_WASTE_WATER', field: 'total_waste_water_m3' },
      { label: 'CHART.TOTAL_WATER', field: 'total_water_consumption_m3' },
    ],
  };

  constructor(private http: HttpClient, private cdr: ChangeDetectorRef,private translate: TranslateService) { }

  ngOnInit(): void {
    this.loadCompanies();
    this.totalIndicators = Object.keys(this.indicatorColors).length;
    
    // Initialize the autocomplete filter
    this.getCompanies = (companies: string []) => this.filteredCompanies = this.companyControl.valueChanges.pipe(
      startWith(''),
      map(value => {
        if (!value) {
          this.selectedCompany = null;
          return companies;
        }
       return this._filter(value || '')
    }))
  };

  loadCompanies(): void {
    this.http.get<ApiResponse>(`${this.apiUrl}/indicators`).subscribe(
      (response) => {
        if (response.status !== 1 || !Array.isArray(response.data)) {
          console.error('Unexpected response format:', response);
          alert('Unexpected data format from the server.');
          return;
        }
        this.allData = response.data;
        this.companies = [...new Set(this.allData.map((item) => item.company_alias))].sort();
        this.getCompanies(this.companies);
      },
      (error) => {
        console.error('Error fetching data:', error);
        alert('Failed to load data from the server.');
      }
    );
  }

  public totalIndicators = 0;
  public reportedIndicators = 0;

  onCompanySelected(event: any): void {
    this.selectedCompany = event.option.value;
    this.onCompanyChange();
  }

  onCompanyChange(): void {
    if (!this.selectedCompany) {
      this.resetCharts();
      this.reportedIndicators = 0; // Reset when no company is selected
      return;
    }

    const filteredData: Indicator[] = this.allData.filter(item => item.company_alias === this.selectedCompany);
    const labels: number[] = [...new Set(filteredData.map(item => item.report_year))];

    // **Count unique reported indicators (ignores duplicates across years)**
    let uniqueReportedIndicators = new Set<keyof Indicator>();

    filteredData.forEach((item) => {
      Object.entries(item).forEach(([key, value]) => {
        if (value !== null && value !== undefined && key in this.indicatorColors) {
          uniqueReportedIndicators.add(key as keyof Indicator);
        }
      });
    });

    this.reportedIndicators = uniqueReportedIndicators.size; // Store only unique indicators count

    const yAxisLabelMap: Record<string, string> = {
      emissions: "CHART.EMISSIONS_Y_AXIS",
      energy_management: "CHART.ENERGY_Y_AXIS",
      water_management: "CHART.WATER_Y_AXIS",
      waste_management: "CHART.WASTE_Y_AXIS",
    };

    let updatedCategoryList: { name: string; label: string }[] = [...[
      { name: 'emissions', label: 'INDICATOR_DASH.EMISSIONS_LBL' },
      { name: 'energy_management', label: 'INDICATOR_DASH.ENERGY_LBL' },
      { name: 'waste_management', label: 'INDICATOR_DASH.WASTE_LBL' },
      { name: 'water_management', label: 'INDICATOR_DASH.WATER_LBL' }
    ]];

    // Reset chartData properly
    this.chartData = {
      emissions: { labels: [], datasets: [] },
      energy_management: { labels: [], datasets: [] },
      waste_management: { labels: [], datasets: [] },
      water_management: { labels: [], datasets: [] },
    };

    // Filter and update chart data
    updatedCategoryList = updatedCategoryList.filter((category) => {
      const datasets: ChartDataset<'bar', number[]>[] = this.indicatorCategories[category.name]
        .map((indicator) => {
          const data: number[] = labels.map((year) => {
            const value = filteredData.find((item) => item.report_year === year)?.[indicator.field];
            return value !== null && value !== undefined ? Number(value) : 0;
          });

          return {
            label: this.translate.instant(indicator.label),
            data,
            backgroundColor: this.indicatorColors[indicator.field] || 'rgba(0, 0, 0, 0.7)',
            borderWidth: 0,
          };
        })
        .filter((dataset) => dataset.data.some((value) => value !== 0)); // Remove datasets with only 0s

      if (datasets.length > 0) {
        this.chartData[category.name] = { labels, datasets };

        const xAxisTitle = this.translate.instant('CHART.YEAR_TITLE');
        const yAxisTitle = this.translate.instant(yAxisLabelMap[category.name] || 'CHART.VALUES_TITLE');

        this.chartOptions[category.name] = {
          responsive: true,
          plugins: {
            legend: { position: 'top' },
            tooltip: { mode: 'index', intersect: false },
          },
          scales: {
            x: { stacked: false, title: { display: true, text: xAxisTitle } },
            y: {
              stacked: false,
              title: {
                display: true,
                text: yAxisTitle,
              },
            },
          },
        };
        return true; // Keep this category in the list
      }
      return false; // Remove category if it has no data
    });

    this.categoryList = updatedCategoryList;
    this.cdr.detectChanges();
  }

  // Function to calculate conic-gradient dynamically
  getConicGradient(): string {
    let percentage = (this.reportedIndicators / this.totalIndicators) * 100;
    return `conic-gradient(#4CAF50 ${percentage}%, #ccc ${percentage}%)`;
  }


  resetCharts(): void {
    this.chartData = {
      emissions: { labels: [], datasets: [] },
      energy_management: { labels: [], datasets: [] },
      waste_management: { labels: [], datasets: [] },
      water_management: { labels: [], datasets: [] },
    };
  }
}
