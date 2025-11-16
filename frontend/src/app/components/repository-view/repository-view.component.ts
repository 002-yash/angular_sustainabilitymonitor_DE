import { Component, OnInit } from "@angular/core";
import { HttpClient } from "@angular/common/http";
import { environment } from "src/environments/environment";
import {
  faThList,
  faThLarge,
  faFolder,
  faFile,
} from "@fortawesome/free-solid-svg-icons";

import { TranslateService } from "@ngx-translate/core";

interface Report {
  report_id: number;
  company_id: number;
  company_alias: string;
  report_filename: string;
  s3_url_production: string;
  report_year: number;
}

@Component({
  selector: "app-repository-view",
  templateUrl: "./repository-view.component.html",
  styleUrls: ["./repository-view.component.css"],
})
export class RepositoryViewComponent implements OnInit {
  apiUrl: string = window.location.hostname === "localhost" ? environment.localUrl : environment.liveUrl;
  companies: { name: string; reports: Report[]; isOpen: boolean }[] = [];
  filteredCompanies: { name: string; reports: Report[]; isOpen: boolean }[] = [];
  displayedCompanies: { name: string; reports: Report[]; isOpen: boolean }[] = [];
  searchQuery: string = ""; // For folder filtering
  currentPage: number = 1; // Current page for pagination
  itemsPerPage: number = 15; // Number of items per page
  totalPages: number = 0; // Total pages for pagination
  faThList = faThList;
  faThLarge = faThLarge;
  faFolder = faFolder;
  faFile = faFile;
  isLoading: boolean = true;

  constructor(private http: HttpClient,private translate: TranslateService) {}

  ngOnInit(): void {
    this.fetchReports();
  }

  fetchReports(): void {
    this.http.get<{ data: Report[] }>(`${this.apiUrl}/firms/reports`).subscribe(
        (response) => {
          if (response.data && Array.isArray(response.data)) {
            // Deduplicate reports by `report_id`
            const uniqueReports = response.data.filter(
                (report, index, self) =>
                    index === self.findIndex((r) => r.report_id === report.report_id)
            );

            this.companies = this.groupReportsByCompany(uniqueReports);
            this.filteredCompanies = [...this.companies]; // Initialize filtered list
            this.setupPagination();
          } else {
            console.error("Unexpected response format:", response);
          }
          this.isLoading = false;
        },
        (error) => {
          console.error("Error fetching reports:", error);
          this.isLoading = false;
        }
    );
  }

  groupReportsByCompany(reports: Report[]): { name: string; reports: Report[]; isOpen: boolean }[] {
    const grouped: Record<number, { name: string; reports: Report[] }> = reports.reduce((acc, report) => {
      if (!acc[report.company_id]) {
        acc[report.company_id] = { name: report.company_alias, reports: [] };
      }
      acc[report.company_id].reports.push(report);
      return acc;
    }, {} as Record<number, { name: string; reports: Report[] }>);

    // Add `isOpen` property and sort alphabetically
    return Object.values(grouped)
        .map((group) => ({
          ...group,
          isOpen: false, // Initially closed
        }))
        .sort((a, b) => a.name.localeCompare(b.name));
  }

  toggleFolder(company: { name: string; reports: Report[]; isOpen: boolean }): void {
    company.isOpen = !company.isOpen;
  }

  openPDF(url: string): void {
    window.open(url, "_blank");
  }

  filterCompanies(): void {
    const query = this.searchQuery.toLowerCase().trim();
    this.filteredCompanies = this.companies.filter((company) =>
        company.name.toLowerCase().startsWith(query) // Match only names starting with the query
    );
    this.setupPagination(); // Recalculate pagination for filtered list
  }

  setupPagination(): void {
    this.totalPages = Math.ceil(this.filteredCompanies.length / this.itemsPerPage);
    this.currentPage = 1; // Reset to the first page
    this.updateDisplayedCompanies();
  }

  updateDisplayedCompanies(): void {
    const startIndex = (this.currentPage - 1) * this.itemsPerPage;
    const endIndex = startIndex + this.itemsPerPage;
    this.displayedCompanies = this.filteredCompanies.slice(startIndex, endIndex);
  }

  goToPage(page: number): void {
    if (page >= 1 && page <= this.totalPages) {
      this.currentPage = page;
      this.updateDisplayedCompanies();
    }
  }
}
