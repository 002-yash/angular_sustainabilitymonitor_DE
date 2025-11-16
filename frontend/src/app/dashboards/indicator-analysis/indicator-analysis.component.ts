import { Component, OnInit } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from "../../../environments/environment";
import { ChangeDetectorRef } from '@angular/core';
import { MatPaginator } from '@angular/material/paginator';
import { MatTableDataSource } from '@angular/material/table';
import { ViewChild, AfterViewInit } from '@angular/core';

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
  nace_lev1_desc: string;
}

@Component({
  selector: 'app-indicator-analysis',
  templateUrl: './indicator-analysis.component.html',
  styleUrls: ['./indicator-analysis.component.css']
})
export class IndicatorAnalysisComponent implements OnInit {
  apiUrl: string = (window.location.hostname == 'localhost' ? environment.localUrl : environment.liveUrl);
  sectors: (string | null)[] = [];
  filteredCompanies: (Indicator)[] = [];
  allCompanies: string[] = [];
  selectedCompanies: string[] = [];
  selectedSector: string[] = [];
  displayedColumns: string[] = ['company', 'year', 'sector'];
  indicatorGrid: number = 4;
  selectedYears: number[] = [];
  allYears: number[] = [];

  public selectedIndicatorCategory: keyof typeof this.indicatorCategories = 'emissions';
  public availableIndicators: { label: string; field: keyof Indicator }[] = [];
  public allData: Indicator[] = [];
  public displayedData: any[] = [];
  loading: boolean = true;
  dataSource = new MatTableDataSource<Indicator>();
  @ViewChild(MatPaginator) paginator: MatPaginator;

  ngAfterViewInit(): void {
    this.dataSource.paginator = this.paginator;
  }
  private categoryDisplayNames: Record<string, string> = {
    emissions: 'INDICATOR_TABLE.EMISSIONS_DISPLAY',
    waste: 'INDICATOR_TABLE.WASTE_DISPLAY',
    water: 'INDICATOR_TABLE.WATER_DISPLAY',
    energy: 'INDICATOR_TABLE.ENERGY_DISPLAY',
  };

  public get selectedCategoryDisplayName(): string {
    const key = this.categoryDisplayNames[this.selectedIndicatorCategory] || this.selectedIndicatorCategory;
    return this.translate.instant(key);
  }

  private indicatorCategories: Record<string, { label: string; field: keyof Indicator }[]> = {
    emissions: [
      { label: 'CHART.INDICATOR_SCOPE_1', field: 'greenhouse_gas_emission_scope1_tonnes' },
      { label: 'CHART.INDICATOR_SCOPE_2', field: 'greenhouse_gas_emission_scope2_tonnes' },
      { label: 'CHART.INDICATOR_SCOPE_3', field: 'greenhouse_gas_emission_scope3_tonnes' },
      { label: 'CHART.TOTAL_EMISSIONS', field: 'greenhouse_gas_emission_total_tonnes' },
    ],
    waste: [
      { label: 'CHART.TOTAL_WASTE', field: 'total_waste_tonnes' },
      { label: 'CHART.WASTE_RECYCLED', field: 'total_waste_recycled_tonnes' },
    ],
    water: [
      { label: 'CHART.INDICATOR_TOTAL_WASTE', field: 'total_water_consumption_m3' },
      { label: 'CHART.INDICATOR_TOTAL_WASTE_WATER', field: 'total_waste_water_m3' },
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

  public formatValue(value: any): string {
    return isNaN(value) || value === '-' ? '-' : Number(value).toLocaleString('de-DE');
  }

  constructor(private http: HttpClient, private cdr: ChangeDetectorRef, private translate: TranslateService) { }

  ngOnInit(): void {
    this.loadCompanies();
  }

  loadCompanies(): void {
    this.loading = true;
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
        this.filteredCompanies = [...this.allData];
        this.dataSource.data = [...this.allData];
        this.allYears = [...new Set(this.allData.map(d => d.report_year))].sort();
        this.availableIndicators = this.indicatorCategories[this.selectedIndicatorCategory];
        this.displayedColumns = ['company', 'year', 'sector', 'emissions'];
        this.calculatePercentageChange();
        this.loading = false
      },
      (error) => {
        console.error('Error fetching data:', error);
        alert('Failed to load data from the server.');
        this.loading = false
      }
    );
  }


  calculatePercentageChange() {
    const selectedFields = this.availableIndicators.map(indicator => indicator.field);

    // Group by company
    const groupedData = this.allData.reduce((acc, row) => {
      if (!acc[row.company_id]) acc[row.company_id] = [];
      acc[row.company_id].push(row);
      return acc;
    }, {} as { [key: number]: any[] });

    // Calculate percentage change
    this.displayedData = [];
    Object.keys(groupedData).forEach((companyIdStr) => {
      const companyId = Number(companyIdStr);
      const sortedData = groupedData[companyId].sort((a, b) => a.report_year - b.report_year);
      sortedData.forEach((row, index) => {
        if (index > 0) {
          selectedFields.forEach(field => {
            const prevValue = sortedData[index - 1][field];
            const currValue = row[field];
            if (prevValue === null || prevValue === 0) {
              row[`${field}_change`] = null;
            } else if (currValue !== null) {
              row[`${field}_change`] = ((currValue - prevValue) / prevValue) * 100;
            } else {
              row[`${field}_change`] = null;
            }
          });
        }
        this.displayedData.push(row);
      });
    });
  }



  onIndicatorCategoryChange(selected: string): void {
    this.selectedIndicatorCategory = selected;
    this.availableIndicators = this.indicatorCategories[selected];
    this.indicatorGrid = this.indicatorCategories[selected].length;
    this.displayedColumns = ['company', 'year', 'sector', selected];
    this.calculatePercentageChange();
  }

  updateTableForCompany() {
       this.filteredCompanies = this.allData.filter(company => {
      const matchCompany = this.selectedCompanies.length === 0 || this.selectedCompanies.includes(company.company_alias);
      const matchSector = this.selectedSector.length === 0 || this.selectedSector.includes(company.nace_lev1_desc);
      const matchYear = this.selectedYears.length === 0 || this.selectedYears.includes(company.report_year);
      return matchCompany && matchYear && matchSector;
    });
    if(this.selectedSector.length == 0 && this.selectedYears.length == 0){
      this.allCompanies =  [...new Set(this.allData.map(c => c.company_alias))].sort();  
    }
    if (this.selectedCompanies.length == 0){
      this.allCompanies =  [...new Set(this.filteredCompanies.map(c => c.company_alias))].sort();
    }
    this.sectors = [...new Set(this.filteredCompanies.map(c => c.nace_lev1_desc))].sort();
    this.allYears = [...new Set(this.filteredCompanies.map(d =>  d.report_year))].sort();
    this.dataSource.data = this.filteredCompanies; 
    // this.filteredCompanies = this.selectedCompanies.length
    //   ? this.allData.filter(c => this.selectedCompanies.includes(c.company_alias))
    //   : [...this.allData];
  }

  onSectorChange() {
        this.filteredCompanies = this.allData.filter(company => {
      const matchCompany = this.selectedCompanies.length === 0 || this.selectedCompanies.includes(company.company_alias);
      const matchSector = this.selectedSector.length === 0 || this.selectedSector.includes(company.nace_lev1_desc);
      const matchYear = this.selectedYears.length === 0 || this.selectedYears.includes(company.report_year);
      return matchCompany && matchYear && matchSector;
    });
    if(this.allCompanies.length == 0 && this.selectedYears.length == 0){
      this.selectedSector =  [...new Set(this.allData.map(c => c.nace_lev1_desc))].sort();  
    }
    this.allCompanies = [...new Set(this.filteredCompanies.map(c => c.company_alias))].sort();
    this.allYears = [...new Set(this.filteredCompanies.map(d =>  d.report_year))].sort();
    this.dataSource.data = this.filteredCompanies;
  }

  updateTable() {
    this.filteredCompanies = this.allData.filter(company => {
      const matchCompany = this.selectedCompanies.length === 0 || this.selectedCompanies.includes(company.company_alias);
      const matchSector = this.selectedSector.length === 0 || this.selectedSector.includes(company.nace_lev1_desc);
      const matchYear = this.selectedYears.length === 0 || this.selectedYears.includes(company.report_year);
      return matchCompany && matchYear && matchSector;
    });
    if(this.allCompanies.length == 0 && this.selectedSector.length == 0){
      this.selectedYears =  [...new Set(this.allData.map(c => c.report_year))].sort();  
    }
    this.allCompanies = [...new Set(this.filteredCompanies.map(c => c.company_alias))].sort();
    this.sectors = [...new Set(this.filteredCompanies.map(c => c.nace_lev1_desc))].sort();
    // this.allYears = [...new Set(this.filteredCompanies.map(d =>  d.report_year))].sort();
    this.dataSource.data = this.filteredCompanies; 
    
  }

  clearAllFilters(): void {
    this.selectedCompanies = [];
    this.selectedYears = [];
    this.selectedSector = [];
    // Optional: Reset data table
    this.filteredCompanies = [...this.allData]; // if allData contains your original data
    this.sectors = [...new Set(this.filteredCompanies.map(c => c.nace_lev1_desc))].sort();
    this.allYears = [...new Set(this.filteredCompanies.map(d =>  d.report_year))].sort();
    this.allCompanies = [...new Set(this.filteredCompanies.map(c => c.company_alias))].sort();

    // Optional: Reset indicator display if required
    this.updateTable();
  }

}