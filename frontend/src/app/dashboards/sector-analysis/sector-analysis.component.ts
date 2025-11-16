
import { Component, OnInit } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { ChartOptions, ChartType, ChartData } from 'chart.js';
import { environment } from "../../../environments/environment";
import { ChangeDetectorRef } from '@angular/core';
import { FormControl } from '@angular/forms';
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
  greenhouse_gas_emission_scope1_tonnes: number | null;
  greenhouse_gas_emission_scope2_tonnes: number | null;
  greenhouse_gas_emission_scope3_tonnes: number | null;
  greenhouse_gas_emission_total_tonnes: number | null; 
  total_waste_tonnes: number | null;
  total_waste_recycled_tonnes: number | null;
  total_water_consumption_m3: number | null;
  total_waste_water_m3: number | null;
  total_electricity_consumption_mwh: number | null;
  total_electricity_consumption_renewable_mwh: number | null;
  total_fuel_consumption_mwh: number | null;
  total_fuel_consumption_renewable_mwh: number | null;
  total_energy_consumption_mwh: number | null;
  total_energy_consumption_renewable_mwh: number | null;
  nace_lev1_desc: string | null;
}

@Component({
  selector: 'app-sector-analysis',
  templateUrl: './sector-analysis.component.html',
  styleUrls: ['./sector-analysis.component.css']
})
export class SectorAnalysisComponent implements OnInit {

  apiUrl: string = (window.location.hostname == 'localhost' ? environment.localUrl : environment.liveUrl);
  
  sectors: (string | null)[] = [];
  selectedSector: string | null = null;
  filteredCompanies1: string[] = [];  
  selectedCompanies1: FormControl = new FormControl([]);
  allCompanies: string[] = [];

  isSectorDropdownOpen = false;
  
  public selectedIndicatorCategory: keyof typeof this.indicatorCategories | null = null;
  public selectedIndicator: keyof Indicator | null = null;
  public availableIndicators: { label: string; field: keyof Indicator }[] = [];
  private allData: Indicator[] = [];

  private categoryDisplayNames: Record<string, string> = {
    emissions: 'INDICATOR_TABLE.EMISSIONS_DISPLAY',
    waste: 'INDICATOR_TABLE.WASTE_DISPLAY',
    water: 'INDICATOR_TABLE.WATER_DISPLAY',
    energy: 'INDICATOR_TABLE.ENERGY_DISPLAY',
  
  };

  public chartOptions: ChartOptions = this.getChartOptions(); // Initialize chart options

    public get selectedCategoryDisplayName(): string {
      const key = this.selectedIndicatorCategory ? this.categoryDisplayNames[this.selectedIndicatorCategory] : this.categoryDisplayNames['emissions'];
      return this.translate.instant(key);
    }
    private getChartOptions(): ChartOptions {
      const xAxisTitle = this.translate.instant('CHART.YEAR_TITLE');
    const yAxisTitle = this.translate.instant(this.selectedCategoryDisplayName);

      return {
        responsive: true,
        plugins: {
          legend: { position: 'top' },
          tooltip: { mode: 'index', intersect: false },
        },
        scales: {
          x: { stacked: false, title: { display: true, text: xAxisTitle } },
          y: { stacked: false, title: { display: true, text: yAxisTitle } },
        },
      };
    }
    public chartType: ChartType = 'line';
    public chartColors: string[] = [
      '#94DEA5',   
      '#16E27A',   
      '#3cb43c',   
      '#218380',   
      '#3D805F',   
      '#155E3A',   
      '#7c9885',  
      '#053B20',  
    
      '#98c1d9',   
      '#73d2de',   
      '#00a8e8',  
      '#219ebc',  
      '#5B7994',   
      '#3066be',   
      '#3d5a80',  
      '#023D54',   
    
      '#ffb703',  
      '#a5c90f',   
      '#7b8a90',   
      '#28666e'   
    ];
    public chartData: ChartData<'bar' | 'line'> = {
      labels: [],
      datasets: [],
    };

  private indicatorCategories: Record<string, { label: string; field: keyof Indicator }[]> = {
    emissions: [
      { label: 'CHART.SCOPE_1', field: 'greenhouse_gas_emission_scope1_tonnes' },
      { label: 'CHART.SCOPE_2', field: 'greenhouse_gas_emission_scope2_tonnes' },
      { label: 'CHART.SCOPE_3', field: 'greenhouse_gas_emission_scope3_tonnes' },
      { label: 'CHART.TOTAL_EMISSIONS', field: 'greenhouse_gas_emission_total_tonnes' },
    ],
    waste: [
      { label: 'CHART.TOTAL_WASTE', field: 'total_waste_tonnes' },
      { label: 'CHART.WASTE_RECYCLED', field: 'total_waste_recycled_tonnes' },
    ],
    water: [
      { label: 'CHART.TOTAL_WATER', field: 'total_water_consumption_m3' },
      { label: 'CHART.TOTAL_WASTE_WATER', field: 'total_waste_water_m3' },
    ],
    energy: [
      { label: 'CHART.TOTAL_ELECTRICITY', field: 'total_electricity_consumption_mwh' },
      { label: 'CHART.RENEWABLE_ELECTRICITY', field: 'total_electricity_consumption_renewable_mwh' },
      { label: 'CHART.TOTAL_FUEL', field: 'total_fuel_consumption_mwh' },
      { label: 'CHART.RENEWABLE_FUEL', field: 'total_fuel_consumption_renewable_mwh' },
      { label: 'CHART.TOTAL_ENERGY', field: 'total_energy_consumption_mwh' },
      { label: 'CHART.RENEWABLE_ENERGY', field: 'total_energy_consumption_renewable_mwh' },
    ],
  };

  constructor(private http: HttpClient, private cdr: ChangeDetectorRef, private translate: TranslateService) {}

  ngOnInit(): void {
    this.loadCompanies();
  }

  loadCompanies(): void {
    this.http.get<ApiResponse>(`${this.apiUrl}/indicators`).subscribe(
    (response) => {
      if (response.status !== 1 || !Array.isArray(response.data)) {
        console.error('Unexpected response format:', response);
        alert('Unexpected data format from the server.');
        return;
      }
      this.allData = response.data;
      this.sectors = Array.from(new Set((response.data).map(company => company.nace_lev1_desc))).sort();
      this.allCompanies = Array.from(new Set((response.data).map(company => company.company_alias))).sort();
       this.filteredCompanies1 = [...this.allCompanies];

      // this.filterCompanies();
    },
    (error) => {
      console.error('Error fetching data:', error);
      alert('Failed to load data from the server.');
    }
  );
  }

  onSectorSelect(sector: string | null) {
  this.selectedSector = sector;

   if (sector) {
   this.filteredCompanies1 = Array.from(
      new Set(
        this.allData
          .filter(company => company.nace_lev1_desc === sector)
          .map(company => company.company_alias)
      )
    ).sort();
      } else {
      // Reset to show all companies
      this.filteredCompanies1 = [...this.allCompanies];
    }
    this.selectedCompanies1.setValue([]); // Clear previous selections
}

  onSelectionChange(selected: string[]) {
    this.selectedCompanies1.setValue(selected) ;
    this.updateChartData();
  }

  onIndicatorCategoryChange(selected: string | null): void {
    this.selectedIndicatorCategory = selected;
    this.availableIndicators = selected
        ? this.indicatorCategories[selected]
        : [];
    this.selectedIndicator = null;
    this.chartOptions = this.getChartOptions(); 
  }

  onIndicatorChange(): void {
    this.updateChartData();
  }

  updateChartData(): void {
    if (this.selectedCompanies1.value.length === 0 || !this.selectedIndicator) {
      this.chartData = { labels: [], datasets: [] };
      return;
    }
    
    const filteredData = this.allData.filter(
        (item) => this.selectedCompanies1.value.includes(item.company_alias)
    );    
    const labels = [...new Set(filteredData.map((item) => item.report_year))].sort();

    const datasets = this.selectedCompanies1.value.map((companyAlias: string, index: number) => {
    const companyData = filteredData.filter(item => item.company_alias === companyAlias);
    const color = this.chartColors[index % this.chartColors.length];

    const dataPoints = labels.map(year => {
      const entry = companyData.find(item => item.report_year === year);
      return entry && this.selectedIndicator ? Number(entry[this.selectedIndicator]) || 0 : 0;
    });

    return {
      label: companyAlias,
      data: dataPoints,
      borderColor: color,
      backgroundColor: color,
      pointBackgroundColor: color,
      pointBorderColor: color,
      borderWidth: 3,
      tension: 0.3

    };
  });

     this.chartData = {
      labels,
      datasets: datasets
    };
    
    this.chartOptions = this.getChartOptions();
    this.cdr.detectChanges();
  }
}


